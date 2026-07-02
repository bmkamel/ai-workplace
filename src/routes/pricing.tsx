import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Sparkles } from "lucide-react";
import { PageHeader, Section } from "@/components/site/Section";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "الأسعار — BMK Career Simulation" },
      { name: "description", content: "خطط اشتراك BMK للأفراد والمؤسسات: مجاني، احترافي، ومؤسسي. اختر ما يناسب رحلتك المهنية." },
      { property: "og:title", content: "BMK — الأسعار" },
      { property: "og:description", content: "خطط اشتراك واضحة تدعم رحلتك من التعلم إلى الخبرة المهنية." },
      { property: "og:url", content: "/pricing" },
    ],
    links: [{ rel: "canonical", href: "/pricing" }],
  }),
  component: PricingPage,
});

type Plan = {
  id: string;
  name: { ar: string; en: string };
  price: { ar: string; en: string };
  tagline: { ar: string; en: string };
  features: { ar: string; en: string }[];
  cta: { ar: string; en: string };
  href: string;
  featured?: boolean;
};

const plans: Plan[] = [
  {
    id: "free",
    name: { ar: "المستكشف", en: "Explorer" },
    price: { ar: "مجانًا", en: "Free" },
    tagline: {
      ar: "ابدأ رحلتك دون أي تكلفة.",
      en: "Kick off your journey at no cost.",
    },
    features: [
      { ar: "الوصول لمقدمات جميع المسارات المهنية", en: "Intro access to every career path" },
      { ar: "أول 3 معايير IFRS/IPSAS كاملة", en: "First 3 full IFRS/IPSAS standards" },
      { ar: "مقابلة افتراضية واحدة شهريًا", en: "1 virtual interview per month" },
      { ar: "أداة صانع السيرة الذاتية مجانًا", en: "Free CV Builder" },
      { ar: "أفاتار AI عند التسجيل", en: "AI-generated profile avatar" },
    ],
    cta: { ar: "ابدأ مجانًا", en: "Start free" },
    href: "/auth",
  },
  {
    id: "pro",
    name: { ar: "المحترف", en: "Professional" },
    price: { ar: "49 ر.س / شهر", en: "$12 / month" },
    tagline: {
      ar: "المسار الكامل للمحاسب والمالي الطموح.",
      en: "The full path for the ambitious accountant.",
    },
    featured: true,
    features: [
      { ar: "كل ما في المستكشف +", en: "Everything in Explorer, plus:" },
      { ar: "جميع الأكاديميات والمعايير (80+)", en: "All academies and standards (80+)" },
      { ar: "مقابلات غير محدودة (نص/صوت/فيديو)", en: "Unlimited interviews (text / voice / video)" },
      { ar: "بيئة عمل افتراضية كاملة + مهام يومية", en: "Full virtual workspace with daily tasks" },
      { ar: "8 محاكيات ERP وترقيات مهنية", en: "8 ERP simulators + career progression" },
      { ar: "شهادات PDF قابلة للتحقق", en: "Verifiable PDF certificates" },
      { ar: "دعم فني خلال 24 ساعة", en: "24-hour support" },
    ],
    cta: { ar: "اشترك الآن", en: "Subscribe now" },
    href: "/auth?plan=pro",
  },
  {
    id: "enterprise",
    name: { ar: "المؤسسي", en: "Enterprise" },
    price: { ar: "حسب الطلب", en: "Custom" },
    tagline: {
      ar: "للشركات والجامعات والجهات الحكومية.",
      en: "For companies, universities, and government agencies.",
    },
    features: [
      { ar: "مقاعد غير محدودة", en: "Unlimited seats" },
      { ar: "شركات افتراضية مخصصة بشعارك", en: "Custom virtual companies branded to you" },
      { ar: "SSO / SAML (Okta, Azure AD)", en: "SSO / SAML (Okta, Azure AD)" },
      { ar: "لوحة إدارة المشرفين والتقارير", en: "Admin dashboards and reporting" },
      { ar: "تكامل مع LMS المؤسسة", en: "LMS integration" },
      { ar: "مدير نجاح مخصص", en: "Dedicated success manager" },
      { ar: "بنود سرية + اتفاقيات مستوى خدمة", en: "NDA + SLA agreements" },
    ],
    cta: { ar: "تواصل مع المبيعات", en: "Contact sales" },
    href: "/contact",
  },
];

function PricingPage() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  return (
    <>
      <PageHeader
        title={isAr ? "خطط اشتراك واضحة" : "Straightforward pricing"}
        subtitle={
          isAr
            ? "ادفع مقابل ما تحتاجه فقط. غيّر الخطة أو الغِها في أي وقت."
            : "Pay only for what you need. Upgrade, downgrade, or cancel any time."
        }
      />
      <Section>
        <div className="grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`card-elevated p-8 flex flex-col ${
                p.featured
                  ? "border-gold/60 relative overflow-hidden shadow-[0_0_0_1px_rgba(212,175,55,0.4)]"
                  : ""
              }`}
            >
              {p.featured && (
                <div className="absolute -top-3 end-4 flex items-center gap-1 rounded-full bg-gold text-navy-deep px-3 py-1 text-xs font-bold">
                  <Sparkles className="h-3 w-3" />
                  {isAr ? "الأكثر اختيارًا" : "Most popular"}
                </div>
              )}
              <h3 className="font-display text-2xl font-bold text-cream mb-1">
                {isAr ? p.name.ar : p.name.en}
              </h3>
              <p className="text-sm text-cream/70 mb-4">{isAr ? p.tagline.ar : p.tagline.en}</p>
              <p className="font-display text-3xl text-gold mb-6">
                {isAr ? p.price.ar : p.price.en}
              </p>
              <ul className="space-y-2 mb-8 flex-1">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-cream/85">
                    <Check className="h-4 w-4 text-gold mt-0.5 shrink-0" />
                    <span>{isAr ? f.ar : f.en}</span>
                  </li>
                ))}
              </ul>
              <Link
                to={p.href}
                className={`text-center rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                  p.featured
                    ? "bg-gold text-navy-deep hover:bg-gold/90"
                    : "bg-cream/[0.06] text-cream hover:bg-cream/[0.1]"
                }`}
              >
                {isAr ? p.cta.ar : p.cta.en}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 card-elevated p-8">
          <h3 className="font-display text-xl font-semibold text-cream mb-3">
            {isAr ? "أسئلة شائعة" : "Frequently asked"}
          </h3>
          <dl className="grid gap-6 md:grid-cols-2 text-sm">
            <div>
              <dt className="text-gold font-semibold mb-1">
                {isAr ? "هل يمكنني التبديل بين الخطط؟" : "Can I switch plans?"}
              </dt>
              <dd className="text-cream/75">
                {isAr
                  ? "نعم، في أي وقت. الفارق يُحتسب بالتناسب."
                  : "Yes, any time. Prorated instantly."}
              </dd>
            </div>
            <div>
              <dt className="text-gold font-semibold mb-1">
                {isAr ? "هل توجد فترة تجريبية؟" : "Is there a trial?"}
              </dt>
              <dd className="text-cream/75">
                {isAr
                  ? "الخطة المجانية دائمة، وتفتح لك جوهر التجربة قبل الترقية."
                  : "The free plan is permanent — try the core experience before upgrading."}
              </dd>
            </div>
            <div>
              <dt className="text-gold font-semibold mb-1">
                {isAr ? "ماذا عن الطلاب؟" : "Student pricing?"}
              </dt>
              <dd className="text-cream/75">
                {isAr
                  ? "خصم 50% للطلاب بإثبات جامعي عبر البريد."
                  : "50% student discount with a valid .edu email."}
              </dd>
            </div>
            <div>
              <dt className="text-gold font-semibold mb-1">
                {isAr ? "طرق الدفع؟" : "Payment methods?"}
              </dt>
              <dd className="text-cream/75">
                {isAr
                  ? "Mada، Visa، Mastercard، Apple Pay، تحويل بنكي للمؤسسات."
                  : "Mada, Visa, Mastercard, Apple Pay, and bank transfer for enterprise."}
              </dd>
            </div>
          </dl>
        </div>
      </Section>
    </>
  );
}
