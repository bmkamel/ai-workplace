import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Cpu, ExternalLink, Check, KeyRound, Gift, Save, Trash2, Eye, EyeOff, Activity, ChevronUp, ChevronDown, Loader2, CheckCircle2, XCircle } from "lucide-react";
import {
  getProviderKeyStatus, setProviderKey, deleteProviderKey,
  updateProviderPriority, updateProviderStatus, runProviderHealthCheck,
  testProviderConnection,
  type ProviderKeyStatus, type ProviderConnectionTestResult,
} from "@/lib/ai-providers.functions";

const title = "مزوّدو الذكاء الاصطناعي — BMK";
const description = "إدارة آمنة لمزوّدي الذكاء الاصطناعي ومفاتيحهم واختبار الاتصال لمسؤولي منصة BMK.";

export const Route = createFileRoute("/_authenticated/admin/ai-providers")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminProviders,
});

type Provider = {
  id: string; code: string; name: string; base_url: string | null;
  default_model: string | null; status: string; priority: number;
  last_health_check: string | null; last_health_status: string | null; last_health_latency_ms: number | null;
};

function connectionError(result: ProviderConnectionTestResult, ar: boolean): string {
  if (result.error === "missing_key") return ar ? "لا يوجد مفتاح محفوظ أو في البيئة" : "No saved or environment key";
  if (result.error === "timeout") return ar ? "انتهت مهلة الاتصال (8 ثوانٍ)" : "Connection timed out (8 seconds)";
  if (result.error === "network_error") return ar ? "تعذّر الوصول إلى نقطة الاتصال" : "The endpoint could not be reached";
  if (result.error === "invalid_response") return ar ? "استجابة غير صالحة من المزوّد" : "Invalid provider response";
  if (result.error === "unknown_provider") return ar ? "مزوّد غير معروف" : "Unknown provider";
  if (result.status) return ar ? `رفض المزوّد الطلب (HTTP ${result.status})` : `Provider rejected the request (HTTP ${result.status})`;
  return ar ? "فشل الاتصال" : "Connection failed";
}

function AdminProviders() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Provider[]>([]);
  const [keys, setKeys] = useState<Record<string, ProviderKeyStatus>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, ProviderConnectionTestResult>>({});
  const fetchKeys = useServerFn(getProviderKeyStatus);
  const saveKey = useServerFn(setProviderKey);
  const removeKey = useServerFn(deleteProviderKey);
  const updatePriority = useServerFn(updateProviderPriority);
  const updateStatus = useServerFn(updateProviderStatus);
  const runHealth = useServerFn(runProviderHealthCheck);
  const testConnection = useServerFn(testProviderConnection);
  const [healthBusy, setHealthBusy] = useState(false);

  async function reloadKeys() {
    const statuses = await fetchKeys().catch(() => [] as ProviderKeyStatus[]);
    const map: Record<string, ProviderKeyStatus> = {};
    for (const s of statuses) map[s.code] = s;
    setKeys(map);
  }

  async function reloadProviders() {
    const { data } = await supabase.from("ai_providers").select("*").order("priority", { ascending: true });
    setRows((data ?? []) as Provider[]);
  }

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { setIsAdmin(false); return; }
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const admin = (r ?? []).some((x: { role: string }) => x.role === "admin");
      setIsAdmin(admin);
      if (admin) {
        const [{ data }, statuses] = await Promise.all([
          supabase.from("ai_providers").select("*").order("priority", { ascending: true }),
          fetchKeys().catch(() => [] as ProviderKeyStatus[]),
        ]);
        setRows((data ?? []) as Provider[]);
        const map: Record<string, ProviderKeyStatus> = {};
        for (const s of statuses) map[s.code] = s;
        setKeys(map);
      }
    })();
  }, [fetchKeys]);

  if (isAdmin === null) return <div className="p-8 text-cream/60">…</div>;
  if (!isAdmin) return <Navigate to="/dashboard" />;

  async function setStatus(code: string, status: string) {
    try {
      await updateStatus({ data: { code, status: status as "available" | "planned" | "disabled" } });
      setRows((rs) => rs.map((r) => r.code === code ? { ...r, status } : r));
      toast.success(ar ? "تم التحديث" : "Updated");
    } catch (e) { toast.error((e as Error).message); }
  }

  async function movePriority(code: string, direction: -1 | 1) {
    const sorted = [...rows].sort((a, b) => a.priority - b.priority);
    const idx = sorted.findIndex((r) => r.code === code);
    if (idx < 0) return;
    const swap = sorted[idx + direction];
    if (!swap) return;
    const cur = sorted[idx];
    try {
      await Promise.all([
        updatePriority({ data: { code: cur.code, priority: swap.priority } }),
        updatePriority({ data: { code: swap.code, priority: cur.priority } }),
      ]);
      await reloadProviders();
    } catch (e) { toast.error((e as Error).message); }
  }

  async function runHealthCheck() {
    setHealthBusy(true);
    try {
      const { results } = await runHealth();
      const okCount = results.filter((r) => r.ok).length;
      toast.success(ar ? `فحص ${results.length} مزوّد — ${okCount} يعمل` : `Checked ${results.length} providers — ${okCount} healthy`);
      await reloadProviders();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setHealthBusy(false);
    }
  }

  async function save(code: string) {
    const value = (drafts[code] ?? "").trim();
    if (value.length < 8) { toast.error(ar ? "أدخل مفتاحاً صالحاً" : "Enter a valid key"); return; }
    setBusy((b) => ({ ...b, [code]: true }));
    try {
      await saveKey({ data: { code, apiKey: value } });
      toast.success(ar ? "تم حفظ المفتاح" : "Key saved");
      setDrafts((d) => ({ ...d, [code]: "" }));
      await reloadKeys();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy((b) => ({ ...b, [code]: false }));
    }
  }

  async function test(code: string) {
    setBusy((b) => ({ ...b, [code]: true }));
    setTestResults((results) => {
      const next = { ...results };
      delete next[code];
      return next;
    });
    try {
      const result = await testConnection({ data: { code, draftKey: drafts[code] ?? "" } });
      setTestResults((results) => ({ ...results, [code]: result }));
      if (result.ok) {
        toast.success(ar ? `نجح الاتصال خلال ${result.latency_ms}ms` : `Connection succeeded in ${result.latency_ms}ms`);
      } else {
        toast.error(ar ? "فشل اختبار الاتصال" : "Connection test failed");
      }
    } catch {
      toast.error(ar ? "تعذّر إجراء اختبار الاتصال" : "Could not run the connection test");
    } finally {
      setBusy((b) => ({ ...b, [code]: false }));
    }
  }

  async function remove(code: string) {
    const count = keys[code]?.keyCount ?? 0;
    if (!confirm(ar
      ? `سيتم حذف جميع المفاتيح المحفوظة لهذا المزوّد (${count}). مفتاح البيئة لا يتأثر. هل تريد المتابعة؟`
      : `This deletes all ${count} saved keys for this provider. Environment keys are unaffected. Continue?`)) return;
    setBusy((b) => ({ ...b, [code]: true }));
    try {
      await removeKey({ data: { code } });
      toast.success(ar ? "تم الحذف" : "Removed");
      await reloadKeys();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy((b) => ({ ...b, [code]: false }));
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Cpu className="h-6 w-6 text-gold" />
          <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مزوّدو الذكاء الاصطناعي" : "AI Providers"}</h1>
        </div>
        <button
          onClick={runHealthCheck}
          disabled={healthBusy}
          className="inline-flex items-center gap-2 rounded-md border border-gold/40 text-gold px-3 py-1.5 text-sm hover:bg-gold/10 disabled:opacity-50"
        >
          {healthBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
          {ar ? "فحص التوفر الآن" : "Run health check"}
        </button>
      </div>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "ترتيب الأولوية يحدّد أي مزوّد يُجرَّب أولاً عند الاستدعاء التلقائي (الأقل رقماً = أولى). إذا فشل، ينتقل الجيتواي تلقائياً للمزوّد التالي."
          : "Priority order defines the auto-fallback chain (lower number = tried first). On failure the gateway cascades to the next provider automatically."}
      </p>

      <div className="rounded-xl border border-border/40 bg-card/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="text-center p-3 w-20">#</th>
              <th className="text-start p-3">{ar ? "الرمز" : "Code"}</th>
              <th className="text-start p-3">{ar ? "الاسم" : "Name"}</th>
              <th className="text-start p-3">{ar ? "النموذج الافتراضي" : "Default Model"}</th>
              <th className="text-start p-3 min-w-[320px]">{ar ? "مفتاح API" : "API Key"}</th>
              <th className="text-start p-3">{ar ? "الحالة الصحية" : "Health"}</th>
              <th className="text-start p-3">{ar ? "الحالة" : "Status"}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const k = keys[r.code];
              const isBusy = busy[r.code];
              const show = reveal[r.code];
              const testResult = testResults[r.code];
              return (
                <tr key={r.id} className="border-t border-border/30 align-top">
                  <td className="p-3">
                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        onClick={() => movePriority(r.code, -1)}
                        className="p-0.5 text-cream/60 hover:text-gold disabled:opacity-30"
                        aria-label="Move up"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-xs text-cream/70">{r.priority}</span>
                      <button
                        onClick={() => movePriority(r.code, 1)}
                        className="p-0.5 text-cream/60 hover:text-gold disabled:opacity-30"
                        aria-label="Move down"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-gold whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {r.code}
                      {k?.free && <Gift className="h-3.5 w-3.5 text-emerald-400" aria-label="free tier" />}
                    </div>
                  </td>
                  <td className="p-3 text-cream">{r.name}</td>
                  <td className="p-3 text-cream/70 font-mono text-xs">{r.default_model}</td>
                  <td className="p-3">
                    <div className="space-y-2">
                      <p className="text-[11px] leading-5 text-cream/60">
                        {ar
                          ? "أدخل مفتاحاً جديداً لأي مزوّد. الحفظ يضيف مفتاحاً ولا يستبدل السابق؛ للمزوّد المحلي يمكنك تركه فارغاً واختبار الاتصال."
                          : "Add a key for any provider. Saving appends rather than replaces; local providers can be tested with this field empty."}
                      </p>
                      <div className="flex items-center gap-2 flex-wrap">
                        {k?.configured ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-xs">
                            <Check className="h-3 w-3" /> {ar ? "مُهيّأ" : "Configured"}
                            <span className="text-emerald-200/70">· {k.source}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 text-amber-300 px-2 py-0.5 text-xs">
                            <KeyRound className="h-3 w-3" /> {ar ? "غير مُهيّأ" : "Not set"}
                          </span>
                        )}
                        <span className="text-[11px] text-cream/60">
                          {ar ? `المفاتيح المحفوظة: ${k?.keyCount ?? 0}` : `Saved keys: ${k?.keyCount ?? 0}`}
                        </span>
                        {k?.envKey && <code className="text-[11px] text-cream/60">{k.envKey}</code>}
                        {k?.signupUrl && (
                          <a
                            href={k.signupUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-cream/70 hover:text-cream"
                          >
                            <ExternalLink className="h-3 w-3" /> {ar ? "احصل على مفتاح" : "Get key"}
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="relative min-w-[220px] flex-1">
                          <input
                            type={show ? "text" : "password"}
                            value={drafts[r.code] ?? ""}
                            onChange={(e) => setDrafts((d) => ({ ...d, [r.code]: e.target.value }))}
                            placeholder={ar ? "الصق مفتاح API جديداً…" : "Paste a new API key…"}
                            aria-label={ar ? `مفتاح جديد لـ ${r.name}` : `New key for ${r.name}`}
                            className="w-full rounded bg-card border border-border/40 ps-2 pe-8 py-1.5 text-cream text-xs font-mono placeholder:text-cream/40"
                            autoComplete="off"
                            spellCheck={false}
                          />
                          <button
                            type="button"
                            onClick={() => setReveal((s) => ({ ...s, [r.code]: !s[r.code] }))}
                            className="absolute end-1 top-1/2 -translate-y-1/2 p-1 text-cream/50 hover:text-cream"
                            aria-label={show ? (ar ? "إخفاء المفتاح" : "Hide key") : (ar ? "إظهار المفتاح" : "Show key")}
                          >
                            {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                        <button
                          onClick={() => save(r.code)}
                          disabled={isBusy || !(drafts[r.code]?.trim())}
                          className="inline-flex items-center gap-1 rounded border border-gold/40 text-gold px-2 py-1 text-xs hover:bg-gold/10 disabled:opacity-40"
                        >
                          <Save className="h-3 w-3" /> {ar ? "إضافة" : "Add"}
                        </button>
                        <button
                          onClick={() => test(r.code)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1 rounded border border-gold/40 text-gold px-2 py-1 text-xs hover:bg-gold/10 disabled:opacity-40"
                        >
                          {isBusy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Activity className="h-3 w-3" />}
                          {ar ? "اختبار الاتصال" : "Test connection"}
                        </button>
                        {(k?.keyCount ?? 0) > 0 && (
                          <button
                            onClick={() => remove(r.code)}
                            disabled={isBusy}
                            className="inline-flex items-center gap-1 rounded border border-red-500/40 text-red-300 px-2 py-1 text-xs hover:bg-red-500/10 disabled:opacity-40"
                            title={ar ? "حذف كل المفاتيح المحفوظة لهذا المزوّد" : "Delete all saved keys for this provider"}
                            aria-label={ar ? `حذف كل مفاتيح ${r.name}` : `Delete all keys for ${r.name}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      {testResult && (
                        <div
                          role="status"
                          className={`rounded px-2 py-1.5 text-[11px] ${testResult.ok ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}
                        >
                          {testResult.ok
                            ? (ar ? `نجح الاتصال · ${testResult.latency_ms}ms` : `Connected · ${testResult.latency_ms}ms`)
                            : connectionError(testResult, ar)}
                          <span className="block text-cream/50 mt-0.5">
                            {ar ? "المصدر" : "Source"}: {testResult.keySource}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-3">
                    {r.last_health_status === "ok" ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 text-emerald-300 px-2 py-0.5 text-xs">
                        <CheckCircle2 className="h-3 w-3" />
                        {r.last_health_latency_ms ? `${r.last_health_latency_ms}ms` : "ok"}
                      </span>
                    ) : r.last_health_status ? (
                      <span className="inline-flex items-center gap-1 rounded bg-red-500/15 text-red-300 px-2 py-0.5 text-xs" title={r.last_health_status}>
                        <XCircle className="h-3 w-3" /> {r.last_health_status.slice(0, 14)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-cream/40">—</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className={`rounded px-2 py-0.5 text-xs ${r.status === "available" ? "bg-emerald-500/20 text-emerald-300" : r.status === "planned" ? "bg-cream/10 text-cream/60" : "bg-amber-500/20 text-amber-300"}`}>{r.status}</span>
                  </td>
                  <td className="p-3 text-end">
                    <select value={r.status} onChange={(e) => setStatus(r.code, e.target.value)} className="rounded bg-card border border-border/40 px-2 py-1 text-cream text-xs">
                      <option value="available">available</option>
                      <option value="planned">planned</option>
                      <option value="disabled">disabled</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 rounded-xl border border-gold/20 bg-gold/5 p-4 text-sm text-cream/80">
        <div className="flex items-center gap-2 font-semibold text-gold mb-1">
          <KeyRound className="h-4 w-4" /> {ar ? "كيف تضيف مفتاح API" : "How to add an API key"}
        </div>
        <ol className="list-decimal ms-5 space-y-1 text-xs">
          <li>{ar ? "اضغط «احصل على مفتاح» بجانب المزوّد وأنشئ مفتاحاً مجانياً." : "Click \"Get key\" to create a free key with the provider."}</li>
          <li>{ar ? "الصق المفتاح ثم اضغط «إضافة» — يُحفظ كمفتاح جديد ولا تظهر قيمته بعد الحفظ." : "Paste the key and click \"Add\" — it is appended and its value is never shown after saving."}</li>
          <li>{ar ? "يستخدم BMK Gateway المفتاح فوراً. مفاتيح البيئة لها الأولوية." : "BMK Gateway uses the key immediately. Env keys take precedence over DB keys."}</li>
        </ol>
      </div>
    </div>
  );
}
