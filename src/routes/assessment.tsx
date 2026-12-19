import { createFileRoute, Link } from "@tanstack/react-router";
import { Gauge, Database, Award, Sparkles, ArrowLeft, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "التقييم الذكي والشهادات — BMK" },
      {
        name: "description",
        content: "قيّم مهاراتك بالذكاء الاصطناعي، احصل على خطة تدريب، واكسب شهادات رقمية قابلة للتحقق على المنصة (ليست اعتماداً مهنياً خارجياً).",
      },
      { property: "og:title", content: "التقييم الذكي والشهادات في BMK" },
      {
        property: "og:description",
        content: "نظام تقييم AI يبني سجلاً مهنياً رقمياً وشهادات BMK قابلة للتحقق على المنصة، وليست اعتماداً خارجياً.",
      },
      { property: "og:url", content: "/assessment" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/assessment" }],
  }),
  component: AssessmentPage,
});

function AssessmentPage() {
  const { t, lang } = useLang();
  const { user, loading } = useAuth();
  const isAr = lang === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  const steps = isAr
    ? [
        { n: "1", title: "تحليل سيرتك بالذكاء الاصطناعي", desc: "ارفع CV أو أدخل خبرتك، ويحدد الـ AI فجوات المهارات." },
        { n: "2", title: "مقابلة افتراضية تفاعلية", desc: "أسئلة مخصصة لمستواك مع تقييم فوري لكل إجابة." },
        { n: "3", title: "خطة تدريب مخصصة", desc: "مسار تعلّم يُبنى تلقائياً حسب فجواتك ووظيفتك المستهدفة." },
        { n: "4", title: "شهادة رقمية", desc: "بعد اجتياز التدريب والمهام، تصدر شهادة BMK قابلة للتحقق على المنصة — ليست اعتماداً مهنياً خارجياً." },
      ]
    : [
        { n: "1", title: "AI CV analysis", desc: "Upload your CV or describe experience; AI maps your skill gaps." },
        { n: "2", title: "Interactive virtual interview", desc: "Personalized questions with instant per-answer scoring." },
        { n: "3", title: "Tailored training plan", desc: "A learning path built automatically from your gaps and target role." },
        { n: "4", title: "Digital certificate", desc: "Complete training and tasks to earn a BMK certificate verifiable on the platform — not external professional accreditation." },
      ];

  return (
    <>
      <PageHeader title={t.assessment.title} subtitle={t.assessment.subtitle} />
      <Section>
        <div className="mx-auto max-w-5xl">
          <div className="card-elevated p-8 md:p-10 mb-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs text-gold mb-4">
              <Sparkles className="h-3.5 w-3.5" />
              {isAr ? "مدعوم بالذكاء الاصطناعي" : "AI-powered"}
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-cream mb-3">
              {isAr ? "كيف يعمل التقييم؟" : "How the assessment works"}
            </h2>
            <p className="text-cream/70 max-w-2xl mx-auto mb-6">
              {isAr
                ? "أربع خطوات ذكية تحوّل خبرتك إلى مسار مهني موثّق."
                : "Four smart steps that turn your experience into a verifiable career path."}
            </p>
            {loading ? (
              <span aria-busy="true" className="inline-flex items-center gap-2 rounded-md bg-gold/50 px-6 py-3 text-sm font-semibold text-navy-deep">
                <Gauge className="h-4 w-4" />
                {isAr ? "جارٍ التحقق من جلستك…" : "Checking your session…"}
              </span>
            ) : user ? (
              <Link to="/practice/$slug" params={{ slug: "general-accountant" }} className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors">
              <Gauge className="h-4 w-4" />
              {isAr ? "قيّم مهاراتي الآن" : "Assess my skills now"}
              <Arrow className="h-4 w-4" />
                          </Link>
            ) : (
              <Link to="/auth" search={{ redirect: "/practice/general-accountant" }} className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors">
              <Gauge className="h-4 w-4" />
              {isAr ? "قيّم مهاراتي الآن" : "Assess my skills now"}
              <Arrow className="h-4 w-4" />
                          </Link>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            {steps.map((s) => (
              <div key={s.n} className="card-elevated p-5">
                <div className="grid h-10 w-10 place-items-center rounded-md bg-gold/15 text-gold font-display font-bold mb-3">
                  {s.n}
                </div>
                <h4 className="font-display text-base font-semibold text-cream mb-1.5">
                  {s.title}
                </h4>
                <p className="text-xs text-cream/70 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="card-elevated p-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                  <Gauge className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-cream">
                  {t.assessment.assessmentTitle}
                </h3>
              </div>
              <p className="text-cream/75 leading-relaxed">{t.assessment.assessmentText}</p>
            </div>
            <div className="card-elevated p-8">
              <div className="flex items-center gap-3 mb-3">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                  <Database className="h-5 w-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-cream">
                  {t.assessment.experienceTitle}
                </h3>
              </div>
              <p className="text-cream/75 leading-relaxed">{t.assessment.experienceText}</p>
            </div>
          </div>

          <div className="card-elevated p-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-cream">
                {t.assessment.certsTitle}
              </h3>
            </div>
            <BulletList items={t.assessment.certs} />
          </div>
        </div>
      </Section>
    </>
  );
}
