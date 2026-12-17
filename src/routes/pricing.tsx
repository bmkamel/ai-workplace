import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";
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
import { Button } from "@/components/ui/button";
import { PaypalSubscriptions } from "@/components/PaypalSubscriptions";
import { getPaypalStatus, startPaypalSubscription } from "@/lib/paypal.functions";
import { PAYPAL_TERMS_VERSION, PAYPAL_CURRENCIES } from "@/lib/paypal";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: PAID_SUBSCRIPTIONS_ENABLED ? [
      { title: "الأسعار — BMK Career Simulation" },
      { name: "description", content: "خطط اشتراك BMK للأفراد والمؤسسات: مجاني، احترافي، ومؤسسي." },
      { property: "og:title", content: "BMK — الأسعار" },
      { property: "og:description", content: "خطط اشتراك واضحة تدعم رحلتك من التعلم إلى الخبرة المهنية." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ] : [
      { title: "الاستخدام المجاني | BMK Career Simulation" },
      { name: "description", content: "جرّب منصة المحاكاة المهنية مجانًا خلال الإطلاق الحالي." },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/pricing" }],
  }),
  component: PAID_SUBSCRIPTIONS_ENABLED ? PricingPage : FreeLaunchPage,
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
  // Legacy plan-feature keys kept for DB compatibility; labels must stay honest (AI has daily limits, certificates are digital/on-platform until on-chain minting is proven).
  unlimited_ai: { ar: "مساعد ذكي بحدود استخدام يومية سخية حسب الخطة", en: "AI assistant with generous daily usage limits by plan" },
  nft_certificates: { ar: "شهادات رقمية قابلة للتحقق عبر المنصة", en: "Digital certificates verifiable on the platform" },
  priority_support: { ar: "دعم فني ذو أولوية", en: "Priority support" },
  everything_in_pro: { ar: "كل مزايا الاحترافي", en: "Everything in Pro" },
  admin_dashboard: { ar: "لوحة إدارة المشرفين", en: "Admin dashboard" },
  team_analytics: { ar: "تحليلات الفريق", en: "Team analytics" },
  sso: { ar: "تسجيل الدخول الموحّد (SSO)", en: "SSO / SAML" },
  dedicated_csm: { ar: "مدير نجاح مخصص", en: "Dedicated success manager" },
};

function FreeLaunchPage() {
  const { lang } = useLang();
  const { user } = useAuth();
  const ar = lang === "ar";

  return (
    <>
      <PageHeader
        title={ar ? "المنصة مجانية خلال الإطلاق الحالي" : "Free access during launch"}
        subtitle={ar
          ? "تدرّب على المحاكاة المهنية دون اشتراك أو بطاقة دفع. سنعلن عن الاشتراكات المدفوعة عند اعتماد إطلاقها."
          : "Practise career simulations without a subscription or payment card. We will announce paid plans when their launch is approved."}
      />
      <Section>
        <div className="flex flex-wrap gap-3">
          <Button asChild><a href={user ? "/dashboard" : "/auth?mode=signup&redirect=/onboarding"}>
            {user ? (ar ? "افتح لوحة المتدرب" : "Open learner dashboard") : (ar ? "أنشئ حسابًا مجانيًا" : "Create a free account")}
          </a></Button>
          <Button asChild variant="outline"><a href="/practice/bank-reconciliation">
            {ar ? "جرّب تمرينًا مجانيًا" : "Try a free exercise"}
          </a></Button>
        </div>
        <p className="mt-6 text-sm text-cream/70">{ar ? "تختار دولة أساسية تتعلم بنظامها الضريبي والتأميني ولهجتها. خلال الإطلاق كل حزم الدول مجانية؛ وعند إطلاق الاشتراكات ستكون دولة واحدة ضمن الاشتراك والدول الإضافية بإضافة مدفوعة." : "Choose a primary country and learn under its tax, social-insurance and dialect rules. During launch every country pack is free; when subscriptions launch, one country will be included and additional countries will be paid add-ons."}</p>
        <div className="grid gap-6 md:grid-cols-2 mt-10">
          <section className="card-elevated p-6">
            <h2 className="text-xl font-bold mb-3">{ar ? "تجربة مؤسسية مدفوعة" : "Paid institutional pilot"}</h2>
            <p className="text-sm leading-relaxed text-cream/80">{ar ? "للجامعات ومراكز التدريب والجهات الحكومية: تجربة من 8 إلى 12 أسبوعاً لدفعة من 30 إلى 50 متعلماً، بسعر إرشادي من 7,500 إلى 15,000 دولار أمريكي يُحدد نهائياً في عرض مكتوب قبل البدء، ويُحتسب من أول عقد سنوي عند التحويل وفق شروط العرض. لا يُدفع أي مبلغ عبر هذه الصفحة." : "For universities, training centres and government entities: an 8–12 week pilot for a cohort of 30–50 learners, indicatively USD 7,500–15,000, finalised in a written offer before starting and credited toward the first annual contract on conversion under the offer terms. No payment is taken on this page."}</p>
            <Button asChild className="mt-4"><a href="/for-organizations">{ar ? "اطلب عرض التجربة المؤسسية" : "Request a pilot offer"}</a></Button>
          </section>
          <section className="card-elevated p-6">
            <h2 className="text-xl font-bold mb-3">{ar ? "دعم تطوير المنصة" : "Support platform development"}</h2>
            <p className="text-sm leading-relaxed text-cream/80">{ar ? "لا نقبل تبرعات أو مساهمات مالية حالياً، ولن نطلب تحويلاً إلى حساب شخصي. يمكنك تسجيل اهتمامك بدعم المنصة أو رعايتها، وسنتواصل معك عند فتح قناة دعم رسمية عبر كيان قانوني وحساب دفع معتمد، مع بيان الغرض والشروط قبل أي دفع." : "We do not currently accept donations or financial contributions, and we will not ask for transfers to a personal account. You may register interest in supporting or sponsoring the platform; we will contact you when an official support channel opens through a legal entity and an approved payment account, with purpose and terms stated before any payment."}</p>
            <Button asChild variant="outline" className="mt-4"><a href="/contact?plan=support-interest">{ar ? "سجّل اهتمامك بالدعم" : "Register support interest"}</a></Button>
          </section>
        </div>
        {user && <PaypalSubscriptions />}
      </Section>
    </>
  );
}

function PricingPage() {
  const { lang } = useLang();
  const { user } = useAuth();
  const ar = lang === "ar";
  const [plans, setPlans] = useState<Plan[]>([]);
  const [billing, setBilling] = useState<"month" | "year">("month");
  const [busy, setBusy] = useState<string | null>(null);
  const list = useServerFn(listPlans);
  const checkout = useServerFn(startCheckout);
  const status = useServerFn(getPaypalStatus);
  const paypalCheckout = useServerFn(startPaypalSubscription);
  const [paypal, setPaypal] = useState<Awaited<ReturnType<typeof getPaypalStatus>> | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [loadState, setLoadState] = useState<"loading" | "loaded" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setLoadState("loading");
    void Promise.all([list({}), status()])
      .then(([nextPlans, nextStatus]) => {
        if (!current) return;
        setPlans(nextPlans as Plan[]);
        setPaypal(nextStatus);
        setLoadState("loaded");
      })
      .catch(() => {
        if (current) setLoadState("error");
      });
    return () => { current = false; };
  }, [attempt, list, status]);

  useEffect(() => { setAccepted(false); }, [billing]);

  async function handle(planCode: string) {
    if (!user) {
      window.location.href = `/auth?plan=${planCode}`;
      return;
    }
    setBusy(planCode);
    try {
      if (planCode === "pro") {
        const plan = plans.find((p) => p.code === planCode);
        if (!accepted || !paypal?.ready || !plan || !PAYPAL_CURRENCIES.includes(plan.currency as typeof PAYPAL_CURRENCIES[number])) throw new Error(ar ? "الدفع غير مفعّل أو يلزم الموافقة." : "Payment disabled or consent required.");
        const r = await paypalCheckout({ data: { billing, acceptedTerms: true, termsVersion: PAYPAL_TERMS_VERSION, origin: window.location.origin, expectedPriceCents: billing === "year" ? plan.price_year_cents : plan.price_month_cents, expectedCurrency: plan.currency as typeof PAYPAL_CURRENCIES[number] } });
        window.location.href = r.url;
        return;
      }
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
    if (p.code === "pro" && !paypal?.configured) return ar ? "السعر لم يُحدّد بعد" : "Price not configured yet";
    const amount = (cents / 100).toFixed(2);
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
            <Button variant={billing === "month" ? "default" : "ghost"} onClick={() => setBilling("month")} aria-pressed={billing === "month"}>
              {ar ? "شهري" : "Monthly"}
            </Button>
            <Button variant={billing === "year" ? "default" : "ghost"} onClick={() => setBilling("year")} aria-pressed={billing === "year"}>
              {ar ? "سنوي" : "Yearly"}
            </Button>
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
                <Button
                  onClick={() => handle(p.code)}
                  disabled={busy !== null || (p.code === "pro" && (!paypal?.ready || !accepted))}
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
                </Button>
              </div>
            );
          })}
        </div>

        {loadState === "error" && (
          <div className="py-6 text-center">
            <p role="alert">{ar ? "تعذر تحميل الأسعار." : "Prices could not load."}</p>
            <Button className="mt-3" variant="outline" onClick={() => setAttempt((value) => value + 1)}>
              {ar ? "إعادة المحاولة" : "Retry"}
            </Button>
          </div>
        )}
        {loadState === "loading" && (
          <div role="status" className="text-center text-cream/60 py-16">
            <Loader2 className="h-6 w-6 animate-spin inline" aria-hidden="true" />
            <p className="mt-2">{ar ? "جارٍ تحميل خطط الاشتراك…" : "Loading subscription plans…"}</p>
          </div>
        )}
        {loadState === "loaded" && plans.length === 0 && (
          <p role="status" className="py-6 text-center">
            {ar ? "لا توجد خطط اشتراك معروضة حاليًا." : "No subscription plans are listed right now."}
          </p>
        )}
        <section aria-labelledby="free-vs-paid" className="mt-10 card-elevated p-6 text-foreground">
          <h2 id="free-vs-paid" className="text-xl font-bold mb-3">{ar ? "ماذا تحصل مجانًا؟ ومتى تحتاج الترقية؟" : "What is free, and when should you upgrade?"}</h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed">
            <li>{ar ? "المجاني: المرحلة الأولى من التدريب، تمارين عملية عامة (تسوية بنكية، إقفال شهري، شراء إلى سداد)، المكتبة وأدوات المحاسب، وحد يومي من طلبات المساعد الذكي." : "Free: stage 1 training, public practice drills (bank reconciliation, month-end close, procure-to-pay), the library and accountant tools, plus a daily AI assistant limit."}</li>
            <li>{ar ? "الاحترافي: يضيف ما يظهر في بطاقة الخطة أعلاه فقط. التمارين محاكاة تدريبية وليست شهادة مهنية معتمدة أو قيودًا في دفاتر حقيقية." : "Pro adds only what its plan card lists above. Drills are training simulations, not accredited professional certificates or real ledger postings."}</li>
            <li>{ar ? "ابدأ مجانًا وجرّب تمرينًا كاملًا قبل أن تقرر؛ لا يلزم بطاقة دفع للخطة المجانية." : "Start free and finish a full drill before deciding; no card is needed for the free plan."}</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild><a href="/practice/bank-reconciliation">{ar ? "جرّب تمرينًا مجانيًا الآن" : "Try a free drill now"}</a></Button>
            <Button asChild variant="outline"><a href="/auth?mode=signup&redirect=/onboarding">{ar ? "أنشئ حسابًا مجانيًا" : "Create a free account"}</a></Button>
          </div>
        </section>
        <section className="mt-8 space-y-4 border-t border-border pt-6 text-foreground">
          <h2 className="text-xl font-bold">{ar ? "شروط اشتراك PayPal" : "PayPal subscription terms"}</h2>
          <p role="status">{loadState === "loading"
            ? (ar ? "جارٍ التحقق من حالة الدفع…" : "Checking payment availability…")
            : loadState === "error"
              ? (ar ? "تعذر التحقق من حالة الدفع." : "Could not verify payment availability.")
              : !paypal?.ready ? (ar ? "الدفع عبر PayPal غير مفعّل حاليًا. الخطة المجانية والتواصل مع المؤسسات متاحان." : "PayPal payment is currently disabled. Free access and enterprise enquiries remain available.") : paypal.environment === "sandbox" ? (ar ? "بيئة تجريبية: لا تُمنح صلاحيات مدفوعة." : "Sandbox: no paid entitlements are granted.") : (ar ? "التفعيل بعد تحقق الخادم من دفع PayPal، وليس بمجرد الرجوع لهذه الصفحة." : "Activation follows server verification of PayPal payment, not merely returning to this page.")}</p>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed">
            <li>{ar ? "يُفعّل الاشتراك فقط بعد تأكيد PayPal والتحقق من الدفع؛ العودة من PayPal لا تعني نجاح التفعيل." : "Subscription activates only after PayPal confirms and payment is verified; returning from PayPal does not prove activation."}</li>
            <li>{ar ? "تتجدد الخطة الشهرية تلقائيًا كل شهر والسنوية كل سنة بالسعر الموافق عليه، حتى إلغاء التجديد." : "Monthly plans renew automatically each month and annual plans each year at the agreed price until renewal is cancelled."}</li>
            <li>{ar ? "يمكن إلغاء التجديد من قسم اشتراكات PayPal الخاصة بي في هذه الصفحة، أو من PayPal ← الإعدادات ← المدفوعات ← المدفوعات التلقائية. يستمر الوصول حتى نهاية الفترة المدفوعة." : "Cancel renewal in My PayPal subscriptions below, or in PayPal → Settings → Payments → Automatic payments. Access remains until the paid period ends."}</li>
            <li>{ar ? "لا يُسترد المبلغ بعد تفعيل الاشتراك، مع استثناء الحقوق الإلزامية التي يقررها القانون وسياسات PayPal المعمول بها؛ هذا التنويه لا ينتقص من تلك الحقوق." : "No refunds after activation, except mandatory legal rights and applicable PayPal policies; this notice does not limit those rights."}</li>
          </ul>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={accepted} disabled={loadState !== "loaded" || !paypal?.ready} onChange={(e) => setAccepted(e.target.checked)} /><span>{ar ? "أوافق على التفعيل بعد التأكيد والتجديد التلقائي وطريقة الإلغاء وسياسة عدم الاسترداد باستثناء الحقوق الإلزامية." : "I agree to activation after confirmation, automatic renewal, cancellation terms and the no-refund policy except mandatory rights."}</span></label>
          <Button asChild variant="outline"><a href="/contact?plan=pro">{ar ? "الاستفسار عن الاشتراك" : "Enquire about subscriptions"}</a></Button>
          <p className="mt-6 text-sm text-cream/70">{ar ? "تختار دولة أساسية تتعلم بنظامها الضريبي والتأميني ولهجتها. خلال الإطلاق كل حزم الدول مجانية؛ وعند إطلاق الاشتراكات ستكون دولة واحدة ضمن الاشتراك والدول الإضافية بإضافة مدفوعة." : "Choose a primary country and learn under its tax, social-insurance and dialect rules. During launch every country pack is free; when subscriptions launch, one country will be included and additional countries will be paid add-ons."}</p>
        {user && <PaypalSubscriptions />}
        </section>
      </Section>
    </>
  );
}
