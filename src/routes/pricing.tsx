import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, Section } from "@/components/site/Section";
import { useLang } from "@/i18n/LanguageProvider";
import { useAuth } from "@/hooks/use-auth";
import { listPlans } from "@/lib/entitlements.functions";
import { startCheckout } from "@/lib/checkout.functions";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "الأسعار — BMK Career Simulation" },
      { name: "description", content: "خطط اشتراك BMK للأفراد والمؤسسات: مجاني، احترافي، ومؤسسي." },
      { property: "og:title", content: "BMK — الأسعار" },
      { property: "og:description", content: "خطط اشتراك واضحة تدعم رحلتك من التعلم إلى الخبرة المهنية." },
    ],
    links: [{ rel: "canonical", href: "/pricing" }],
  }),
  component: PricingPage,
});

type Plan = {
  id: string;
  code: string;
  name_ar: string;
  name_en: string;
  description_ar: string | null;
  description_en: string | null;
  price_month_cents: number;
  price_year_cents: number;
  currency: string;
  features: string[];
};

const FEATURE_LABELS: Record<string, { ar: string; en: string }> = {
  stage_1_training: { ar: "المرحلة الأولى من التدريب", en: "Stage 1 training" },
  basic_ai_assistant: { ar: "مساعد ذكي أساسي", en: "Basic AI assistant" },
  community_access: { ar: "وصول للمجتمع", en: "Community access" },
  all_stages: { ar: "جميع مراحل التدريب", en: "All training stages" },
  all_erp_sims: { ar: "8 محاكيات ERP", en: "8 ERP simulators" },
  unlimited_ai: { ar: "مساعد ذكي بدون حدود", en: "Unlimited AI assistant" },
  nft_certificates: { ar: "شهادات NFT قابلة للتحقق", en: "Verifiable NFT certificates" },
  priority_support: { ar: "دعم فني ذو أولوية", en: "Priority support" },
  everything_in_pro: { ar: "كل مزايا الاحترافي", en: "Everything in Pro" },
  admin_dashboard: { ar: "لوحة إدارة المشرفين", en: "Admin dashboard" },
  team_analytics: { ar: "تحليلات الفريق", en: "Team analytics" },
  sso: { ar: "تسجيل الدخول الموحّد (SSO)", en: "SSO / SAML" },
  dedicated_csm: { ar: "مدير نجاح مخصص", en: "Dedicated success manager" },
};

function PricingPage() {
  const { lang } = useLang();
  const { user } = useAuth();
  const ar = lang === "ar";
  const [plans, setPlans] = useState<Plan[]>([]);
  const [billing, setBilling] = useState<"month" | "year">("month");
  const [busy, setBusy] = useState<string | null>(null);
  const list = useServerFn(listPlans);
  const checkout = useServerFn(startCheckout);

  useEffect(() => {
    void list({}).then((d) => setPlans(d as Plan[]));
  }, [list]);

  async function handle(planCode: string) {
    if (!user) {
      window.location.href = `/auth?plan=${planCode}`;
      return;
    }
    setBusy(planCode);
    try {
      const r = await checkout({ data: { planCode, billing, origin: window.location.origin } });
      if (r.gateway === "unavailable") {
        toast.info(
          ar
            ? "الدفع الإلكتروني غير مفعّل بعد. أرسل لنا طلبك وسنتواصل معك لتفعيل الخطة."
            : "Online payment isn't enabled yet. Send us a request and we'll activate the plan for you.",
        );
      }
      if (r.url) window.location.href = r.url;
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  const priceLabel = (p: Plan) => {
    const cents = billing === "year" ? p.price_year_cents : p.price_month_cents;
    if (cents === 0) return ar ? "مجانًا" : "Free";
    const amount = (cents / 100).toFixed(0);
    const per = ar ? (billing === "year" ? "/سنة" : "/شهر") : billing === "year" ? "/yr" : "/mo";
    return `${p.currency === "USD" ? "$" : ""}${amount}${p.currency !== "USD" ? " " + p.currency : ""} ${per}`;
  };

  return (
    <>
      <PageHeader
        title={ar ? "خطط اشتراك واضحة" : "Straightforward pricing"}
        subtitle={ar ? "ادفع مقابل ما تحتاجه فقط. غيّر أو الغِ في أي وقت." : "Pay only for what you need. Change or cancel any time."}
      />
      <Section>
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg border border-border/50 bg-card/40 p-1">
            <button onClick={() => setBilling("month")} className={`px-4 py-1.5 text-sm rounded-md transition ${billing === "month" ? "bg-gold text-navy-deep font-semibold" : "text-cream/70"}`}>
              {ar ? "شهري" : "Monthly"}
            </button>
            <button onClick={() => setBilling("year")} className={`px-4 py-1.5 text-sm rounded-md transition ${billing === "year" ? "bg-gold text-navy-deep font-semibold" : "text-cream/70"}`}>
              {ar ? "سنوي (وفر ~20%)" : "Yearly (save ~20%)"}
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((p) => {
            const featured = p.code === "pro";
            return (
              <div key={p.id} className={`card-elevated p-8 flex flex-col relative ${featured ? "border-gold/60 shadow-[0_0_0_1px_rgba(212,175,55,0.4)]" : ""}`}>
                {featured && (
                  <div className="absolute -top-3 end-4 flex items-center gap-1 rounded-full bg-gold text-navy-deep px-3 py-1 text-xs font-bold">
                    <Sparkles className="h-3 w-3" />
                    {ar ? "الأكثر اختيارًا" : "Most popular"}
                  </div>
                )}
                <h3 className="font-display text-2xl font-bold text-cream mb-1">{ar ? p.name_ar : p.name_en}</h3>
                <p className="text-sm text-cream/70 mb-4">{ar ? p.description_ar : p.description_en}</p>
                <p className="font-display text-3xl text-gold mb-6">{priceLabel(p)}</p>
                <ul className="space-y-2 mb-8 flex-1">
                  {(p.features ?? []).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-cream/85">
                      <Check className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                      <span>{FEATURE_LABELS[f] ? (ar ? FEATURE_LABELS[f].ar : FEATURE_LABELS[f].en) : f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handle(p.code)}
                  disabled={busy === p.code}
                  className={`text-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                    featured ? "bg-gold text-navy-deep hover:bg-gold/90" : "bg-cream/[0.06] text-cream hover:bg-cream/[0.1]"
                  } disabled:opacity-50`}
                >
                  {busy === p.code ? (
                    <Loader2 className="h-4 w-4 animate-spin inline" />
                  ) : p.code === "free" ? (
                    ar ? "ابدأ مجانًا" : "Start free"
                  ) : p.code === "enterprise" ? (
                    ar ? "تواصل مع المبيعات" : "Contact sales"
                  ) : ar ? (
                    "اشترك الآن"
                  ) : (
                    "Subscribe"
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {plans.length === 0 && (
          <div className="text-center text-cream/60 py-16">
            <Loader2 className="h-6 w-6 animate-spin inline" />
          </div>
        )}
      </Section>
    </>
  );
}
