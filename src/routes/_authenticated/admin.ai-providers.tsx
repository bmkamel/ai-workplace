import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Cpu, ExternalLink, Check, KeyRound, Copy, Gift } from "lucide-react";
import { getProviderKeyStatus, type ProviderKeyStatus } from "@/lib/ai-providers.functions";

export const Route = createFileRoute("/_authenticated/admin/ai-providers")({
  head: () => ({ meta: [{ title: "مزوّدو AI — BMK" }] }),
  component: AdminProviders,
});

type Provider = { id: string; code: string; name: string; base_url: string | null; default_model: string | null; status: string };

function AdminProviders() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [rows, setRows] = useState<Provider[]>([]);
  const [keys, setKeys] = useState<Record<string, ProviderKeyStatus>>({});
  const fetchKeys = useServerFn(getProviderKeyStatus);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) { setIsAdmin(false); return; }
      const { data: r } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const admin = (r ?? []).some((x: { role: string }) => x.role === "admin");
      setIsAdmin(admin);
      if (admin) {
        const [{ data }, statuses] = await Promise.all([
          supabase.from("ai_providers").select("*").order("code"),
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

  async function setStatus(id: string, status: string) {
    const { error } = await supabase.from("ai_providers").update({ status }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    setRows((rs) => rs.map((r) => r.id === id ? { ...r, status } : r));
    toast.success(ar ? "تم التحديث" : "Updated");
  }

  function copyMsg(envKey: string, name: string) {
    const msg = ar
      ? `أضف مفتاح API للمزوّد ${name} باسم ${envKey}`
      : `Add API key for provider ${name} as ${envKey}`;
    navigator.clipboard.writeText(msg);
    toast.success(ar ? "تم نسخ الطلب — الصقه في المحادثة" : "Request copied — paste it in chat");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Cpu className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "مزوّدو الذكاء الاصطناعي" : "AI Providers"}</h1>
      </div>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "كل استدعاءات AI تمر عبر BMK Gateway. يمكنك ربط مزوّدات مجانية مثل Groq, OpenRouter, Together, Cerebras, Mistral و غيرها بإضافة مفتاح API الخاص بها كسرّ على الخادم."
          : "All AI calls route through the BMK Gateway. Plug in free providers like Groq, OpenRouter, Together, Cerebras, Mistral and more by adding their API key as a server secret."}
      </p>

      <div className="rounded-xl border border-border/40 bg-card/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="text-start p-3">Code</th>
              <th className="text-start p-3">Name</th>
              <th className="text-start p-3">{ar ? "النموذج الافتراضي" : "Default Model"}</th>
              <th className="text-start p-3">{ar ? "مفتاح API" : "API Key"}</th>
              <th className="text-start p-3">Status</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const k = keys[r.code];
              return (
                <tr key={r.id} className="border-t border-border/30 align-top">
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
                        <div className="flex items-center gap-2">
                          {k.configured ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-xs">
                              <Check className="h-3 w-3" /> {ar ? "مُهيّأ" : "Configured"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 text-amber-300 px-2 py-0.5 text-xs">
                              <KeyRound className="h-3 w-3" /> {ar ? "غير مُهيّأ" : "Not set"}
                            </span>
                          )}
                          <code className="text-[11px] text-cream/60">{k.envKey}</code>
                        </div>
                        {!k.configured && (
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <button
                              onClick={() => copyMsg(k.envKey!, r.name)}
                              className="inline-flex items-center gap-1 rounded border border-gold/40 text-gold px-2 py-0.5 hover:bg-gold/10"
                            >
                              <Copy className="h-3 w-3" /> {ar ? "اطلب الإضافة" : "Request add"}
                            </button>
                            {k.signupUrl && (
                              <a
                                href={k.signupUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-cream/70 hover:text-cream"
                              >
                                <ExternalLink className="h-3 w-3" /> {ar ? "احصل على مفتاح" : "Get key"}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-cream/50">{ar ? "محلي/بدون مفتاح" : "Local / no key"}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className={`rounded px-2 py-0.5 text-xs ${r.status === "available" ? "bg-emerald-500/20 text-emerald-300" : r.status === "planned" ? "bg-cream/10 text-cream/60" : "bg-amber-500/20 text-amber-300"}`}>{r.status}</span>
                  </td>
                  <td className="p-3 text-end">
                    <select value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} className="rounded bg-card border border-border/40 px-2 py-1 text-cream text-xs">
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
          <li>{ar ? "اضغط «احصل على مفتاح» بجانب المزوّد وأنشئ مفتاحاً مجانياً." : "Click \"Get key\" next to the provider and create a free key."}</li>
          <li>{ar ? "اضغط «اطلب الإضافة» لنسخ رسالة جاهزة، ثم الصقها في محادثة Lovable." : "Click \"Request add\" to copy a ready message, then paste it in Lovable chat."}</li>
          <li>{ar ? "بعد حفظ المفتاح سيظهر «مُهيّأ» ويصبح المزوّد قابلاً للاستخدام." : "Once saved, the row shows \"Configured\" and the provider is usable."}</li>
        </ol>
      </div>
    </div>
  );
}
