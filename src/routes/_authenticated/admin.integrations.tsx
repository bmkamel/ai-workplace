import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, KeyRound, Save } from "lucide-react";
import { listIntegrations, upsertIntegration } from "@/lib/integrations.functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/admin/integrations")({
  head: () => ({ meta: [{ title: "مفاتيح التكاملات — BMK Admin" }, { name: "description", content: "إدارة تكاملات BMK وإعدادات الخدمات والاشتراكات." }, { property: "og:title", content: "BMK — Integration Administration" }, { property: "og:description", content: "Manage BMK service integrations and subscription setup." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: AdminIntegrations,
});

type Row = {
  id: string;
  provider: string;
  label: string | null;
  api_key_masked: string | null;
  config: Record<string, unknown>;
  enabled: boolean;
  updated_at: string;
};

const HELP: Record<string, { ar: string; en: string; url?: string }> = {
  openai_realtime: {
    ar: "احصل على مفتاح OpenAI بصلاحية Realtime API ثم فعّل الميزة.",
    en: "Create an OpenAI key with Realtime API access, then enable.",
    url: "https://platform.openai.com/api-keys",
  },
  elevenlabs: {
    ar: "أضف مفتاح ElevenLabs كسر في Cloudflare. يمكن ترك default_voice_ar_id وdefault_voice_en_id فارغين ليختار النظام أصواتاً موثقة تلقائياً. لأصوات لجنة المقابلة، اضبط panel_voice_ids لكل لغة بثلاثة معرّفات مختلفة (hr وtechnical وfinance). الخطة المجانية محدودة الرصيد وغير تجارية؛ يتوقف الصوت عند نفاد الرصيد ولا يوجد تجاوز مدفوع.",
    en: "Store the ElevenLabs key as a Cloudflare secret. Leave default_voice_ar_id/default_voice_en_id empty for verified automatic discovery, or set panel_voice_ids per locale to three distinct voice IDs (hr, technical, finance). The free tier has a limited non-commercial allowance; speech stops when credits run out and no paid fallback is used.",
    url: "https://elevenlabs.io/app/settings/api-keys",
  },
  polygon: {
    ar: "ضع المفتاح الخاص لمحفظة Polygon (Amoy للاختبار) وعنوان عقد ERC-721. لا تستخدم مفتاح المحفظة الرئيسية.",
    en: "Polygon wallet private key (Amoy testnet recommended) + ERC-721 contract address. Use a dedicated wallet.",
    url: "https://faucet.polygon.technology/",
  },
  ipfs_pinata: {
    ar: "أنشئ JWT من Pinata › API Keys لرفع البيانات الوصفية لشهادات NFT على IPFS.",
    en: "Create a Pinata JWT to pin NFT metadata to IPFS.",
    url: "https://app.pinata.cloud/developers/api-keys",
  },
  apple_developer: {
    ar: "Team ID وBundle ID لإصدار تطبيق iOS عبر Capacitor. لا يُحفظ هنا أي شهادات توقيع.",
    en: "Team ID + Bundle ID for Capacitor iOS build. Signing cert stays in Xcode.",
    url: "https://developer.apple.com/account",
  },
  google_play: {
    ar: "Package Name لتطبيق Android عبر Capacitor. مفاتيح التوقيع تبقى في Android Studio.",
    en: "Android package name for Capacitor build.",
    url: "https://play.google.com/console",
  },
  okta_saml: {
    ar: "رابط Metadata من Okta/Azure ونطاقات البريد المسموح لها بالدخول الموحّد.",
    en: "Metadata URL from your IdP + email domains allowed to SSO.",
    url: "https://help.okta.com/oie/en-us/content/topics/apps/aiw-saml.htm",
  },
};

function AdminIntegrations() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const callList = useServerFn(listIntegrations);
  const callUpsert = useServerFn(upsertIntegration);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const r = (await callList()) as Row[];
      setRows(r);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function save(r: Row, patch: Partial<{ api_key: string; config: Record<string, unknown>; enabled: boolean; label: string }>) {
    setSaving(r.provider);
    try {
      await callUpsert({ data: { provider: r.provider, ...patch } });
      toast.success(ar ? "تم الحفظ" : "Saved");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <header className="mb-6 flex items-center gap-3">
        <KeyRound className="h-6 w-6 text-gold" />
        <div>
          <h1 className="font-display text-2xl text-cream">{ar ? "مفاتيح التكاملات" : "Integration Keys"}</h1>
          <p className="text-cream/60 text-sm">
            {ar
              ? "يُدير الأدمن مفاتيح الخدمات المتقدمة. تُخزَّن في قاعدة بيانات الخادم ولا تصل إلى المتصفح أبداً."
              : "Admin-managed credentials. Stored server-side; never sent to the browser."}
          </p>
        </div>
      </header>

      <Button asChild variant="outline" className="mb-6"><Link to="/admin/paypal">{ar ? "أسعار الاشتراك وإعداد PayPal" : "Subscription prices & PayPal"}</Link></Button>

      {loading ? (
        <div className="text-cream/60 text-sm">…</div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => {
            const help = HELP[r.provider];
            return (
              <details key={r.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <summary className="flex items-center justify-between cursor-pointer list-none">
                  <div>
                    <div className="font-display text-cream">{r.label ?? r.provider}</div>
                    <div className="text-xs text-cream/50 mt-0.5 font-mono">{r.provider}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] uppercase rounded-full px-2 py-0.5 border ${r.enabled && r.api_key_masked ? "border-emerald-400/40 text-emerald-400 bg-emerald-400/10" : "border-border/40 text-cream/50"}`}>
                      {r.api_key_masked ? (r.enabled ? (ar ? "مفعل" : "active") : (ar ? "متوقف" : "disabled")) : (ar ? "غير معد" : "not set")}
                    </span>
                    {r.api_key_masked && <code className="text-xs text-cream/60">{r.api_key_masked}</code>}
                  </div>
                </summary>

                <div className="mt-4 grid gap-3">
                  {help && (
                    <p className="text-xs text-cream/60 leading-relaxed">
                      {ar ? help.ar : help.en}{" "}
                      {help.url && (
                        <a href={help.url} target="_blank" rel="noopener noreferrer" className="text-gold underline">
                          {ar ? "افتح الموقع" : "Open provider"}
                        </a>
                      )}
                    </p>
                  )}

                  <ProviderEditor row={r} onSave={(p) => save(r, p)} saving={saving === r.provider} ar={ar} />
                </div>
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProviderEditor({
  row,
  onSave,
  saving,
  ar,
}: {
  row: Row;
  onSave: (p: { api_key?: string; config?: Record<string, unknown>; enabled?: boolean }) => void;
  saving: boolean;
  ar: boolean;
}) {
  const [apiKey, setApiKey] = useState("");
  const [enabled, setEnabled] = useState(row.enabled);
  const [configText, setConfigText] = useState(JSON.stringify(row.config ?? {}, null, 2));

  function submit() {
    let config: Record<string, unknown> | undefined;
    try {
      config = configText.trim() ? JSON.parse(configText) : {};
    } catch {
      toast.error(ar ? "JSON غير صالح في الإعدادات" : "Invalid JSON in config");
      return;
    }
    onSave({ api_key: apiKey || undefined, config, enabled });
    setApiKey("");
  }

  return (
    <div className="grid gap-3 text-sm">
      <div>
        <label className="block text-xs text-cream/60 mb-1">API Key {row.api_key_masked && <span>({ar ? "اتركه فارغاً للإبقاء على القديم" : "leave empty to keep existing"})</span>}</label>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={row.api_key_masked ?? ""}
          className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream font-mono"
        />
      </div>

      <div>
        <label className="block text-xs text-cream/60 mb-1">Config (JSON)</label>
        <textarea
          value={configText}
          onChange={(e) => setConfigText(e.target.value)}
          rows={5}
          className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream font-mono text-xs"
        />
      </div>

      <label className="flex items-center gap-2 text-cream/80">
        <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
        {ar ? "تفعيل التكامل" : "Enable integration"}
      </label>

      <button
        onClick={submit}
        disabled={saving}
        className="inline-flex items-center gap-2 self-start rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {ar ? "حفظ" : "Save"}
      </button>
    </div>
  );
}
