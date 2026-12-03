import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { AiDiagnosticsPanel } from "@/components/AiDiagnosticsPanel";
import { Cpu, ExternalLink, Check, KeyRound, Gift, Activity, ChevronUp, ChevronDown, Loader2, CheckCircle2, XCircle } from "lucide-react";
import {
  getProviderKeyStatus,
  updateProviderPriority, updateProviderStatus, runProviderHealthCheck,
  type ProviderKeyStatus,
} from "@/lib/ai-providers.functions";

export const Route = createFileRoute("/_authenticated/admin/ai-providers")({
  head: () => ({ meta: [{ title: "مزوّدو AI — BMK" }] }),
  component: AdminProviders,
});

type Provider = {
  id: string; code: string; name: string; base_url: string | null;
  default_model: string | null; status: string; priority: number;
  last_health_check: string | null; last_health_status: string | null; last_health_latency_ms: number | null;
};

function AdminProviders() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Provider[]>([]);
  const [keys, setKeys] = useState<Record<string, ProviderKeyStatus>>({});
  const fetchKeys = useServerFn(getProviderKeyStatus);
  const updatePriority = useServerFn(updateProviderPriority);
  const updateStatus = useServerFn(updateProviderStatus);
  const runHealth = useServerFn(runProviderHealthCheck);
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

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-3">
          <Cpu className="h-6 w-6 text-gold" />
          <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مزوّدو الذكاء الاصطناعي" : "AI Providers"}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => void reloadKeys()} className="inline-flex items-center gap-2 rounded-md border border-border/50 text-cream/70 px-3 py-1.5 text-sm hover:bg-white/5">
            <KeyRound className="h-4 w-4" /> {ar ? "تحديث حالة المفاتيح" : "Refresh key status"}
          </button>
          <button onClick={runHealthCheck} disabled={healthBusy} className="inline-flex items-center gap-2 rounded-md border border-gold/40 text-gold px-3 py-1.5 text-sm hover:bg-gold/10 disabled:opacity-50">
            {healthBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Activity className="h-4 w-4" />}
            {ar ? "فحص المزوّدين المؤهلين للتوجيه" : "Check routing-eligible providers"}
          </button>
        </div>
      </div>
      <AiDiagnosticsPanel ar={ar} />
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "ترتيب الأولوية يحدّد ترتيب المزوّدين المؤهلين للتوجيه فقط (الأقل رقماً = أولى). حالة available ومفتاح صالح لا يكفيان وحدهما؛ يجب أن يسمح نموذج المزوّد وسياسة التكلفة على الخادم بالتوجيه. عند الفشل ينتقل الجيتواي للمزوّد المؤهل التالي."
          : "Priority order applies only to routing-eligible providers (lower number = tried first). An available status and a key are not sufficient by themselves; the server-side model cost policy must also allow routing. On failure the gateway tries the next eligible provider."}
      </p>

      <div className="rounded-xl border border-border/40 bg-card/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="text-center p-3 w-20">#</th>
              <th className="text-start p-3">Code</th>
              <th className="text-start p-3">Name</th>
              <th className="text-start p-3">{ar ? "النموذج الافتراضي" : "Default Model"}</th>
              <th className="text-start p-3 min-w-[320px]">{ar ? "مفتاح API" : "API Key"}</th>
              <th className="text-start p-3">{ar ? "الحالة الصحية" : "Health"}</th>
              <th className="text-start p-3">{ar ? "حالة قاعدة البيانات" : "DB status"}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const k = keys[r.code];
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
                    {k?.envKey ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {k.configured ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-xs">
                              <Check className="h-3 w-3" /> {ar ? "مُهيّأ" : "Configured"}
                              <span className="text-emerald-200/70">· Cloudflare Worker</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 text-amber-300 px-2 py-0.5 text-xs">
                              <KeyRound className="h-3 w-3" /> {ar ? "غير مُهيّأ" : "Not set"}
                            </span>
                          )}
                          <code className="text-[11px] text-cream/60">{k.envKey}</code>
                          {k.signupUrl && (
                            <a href={k.signupUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-cream/70 hover:text-cream">
                              <ExternalLink className="h-3 w-3" /> {ar ? "صفحة المزوّد" : "Provider"}
                            </a>
                          )}
                        </div>
                        <div className="text-[11px] text-cream/50">{ar ? "قيمة المفتاح سرّية ولا تُعرض هنا." : "Secret value is never shown here."}</div>
                      </div>
                    ) : (
                      <span className="text-xs text-cream/50">{ar ? "لا يحتاج مفتاح خادم" : "No server key required"}</span>
                    )}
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
          <li>{ar ? "أضف المفتاح في Cloudflare Workers للمورد career-simulation-preview ضمن Settings ثم Variables and Secrets، واختر Secret." : "Add keys under Cloudflare Workers → career-simulation-preview → Settings → Variables and Secrets, using Secret type."}</li>
          <li>{ar ? "استخدم اسم الربط المعروض؛ وللمفاتيح الاحتياطية أضف اللاحقة 1 ثم 2 بالتتابع، مثل GROQ_API_KEY1." : "Use the binding name shown; name backup keys with sequential suffixes such as GROQ_API_KEY1 and GROQ_API_KEY2."}</li>
          <li>{ar ? "لا تلصق المفاتيح في هذه الصفحة أو قاعدة البيانات. اضغط «تحديث حالة المفاتيح» بعد حفظها في Cloudflare." : "Never paste keys into this page or the database. Refresh key status after saving them in Cloudflare."}</li>
          <li>{ar ? "فحص الصحة يرسل طلباً قصيراً للمزوّدين المفعّلين وقد يستهلك حصتهم؛ ولا يفعّل أي مزوّد." : "Health checks send a short request to enabled providers and may use their quota; they do not enable providers."}</li>
        </ol>
      </div>
    </div>
  );
}
