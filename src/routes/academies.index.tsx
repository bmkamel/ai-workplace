import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Landmark, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { academies } from "@/data/academies";
import { VideoHero } from "@/components/VideoHero";
import explainer from "@/assets/academy-explainer.mp4.asset.json";
import { useSiteContent } from "@/hooks/use-site-content";

export const Route = createFileRoute("/academies/")({
  head: () => ({
    meta: [
      { title: "أكاديمية IFRS وIPSAS بالعربي: شرح المعايير الدولية | BMK" },
      {
        name: "description",
        content: "تعلّم معايير IFRS وIPSAS بالعربية بشرح مبسّط وأمثلة قيود عملية واختبارات تفاعلية، تشمل IFRS 18 والمعايير الجديدة.",
      },
      { property: "og:title", content: "أكاديمية IFRS وIPSAS بالعربي: شرح المعايير الدولية | BMK" },
      {
        property: "og:description",
        content: "IFRS و IPSAS بشرح مبسّط وتطبيقي داخل بيئة المحاكاة.",
      },
      { property: "og:url", content: "https://careersimulation.org/academies" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/academies" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "أكاديميتا IFRS و IPSAS — BMK",
          url: "https://careersimulation.org/academies",
          inLanguage: ["ar", "en"],
          description:
            "شرح تفاعلي وتطبيقي لمعايير IFRS و IPSAS مع أمثلة واقعية واختبارات.",
          hasPart: [
            {
              "@type": "Course",
              name: "IFRS Academy — أكاديمية المعايير الدولية لإعداد التقارير المالية",
              description:
                "Interactive IFRS training with worked examples, quizzes and practice labs inside a simulated company.",
              url: "https://careersimulation.org/academies/ifrs",
              inLanguage: ["ar", "en"],
              provider: { "@type": "Organization", name: "BMK", url: "https://careersimulation.org" },
            },
            {
              "@type": "Course",
              name: "IPSAS Academy — أكاديمية معايير المحاسبة الحكومية",
              description:
                "IPSAS and public sector accounting training with government financial statement practice.",
              url: "https://careersimulation.org/academies/ipsas",
              inLanguage: ["ar", "en"],
              provider: { "@type": "Organization", name: "BMK", url: "https://careersimulation.org" },
            },
          ],
        }),
      },
    ],
  }),
  component: AcademiesPage,
});

const ICONS: Record<string, React.ReactNode> = {
  ifrs: <BookOpen className="h-5 w-5" />,
  ipsas: <Landmark className="h-5 w-5" />,
};

function AcademiesPage() {
  const { t, lang } = useLang();
  const isAr = lang === "ar";
  const { url } = useSiteContent();

  return (
    <>
      <PageHeader title={t.academies.title} subtitle={t.academies.subtitle} />
      <Section>
        <div className="mx-auto max-w-4xl mb-10">
          <VideoHero
            src={url("academies.explainer.video_url", explainer.url)}
            overlay={
              <div className="absolute bottom-4 start-4 max-w-md">
                <div className="text-xs uppercase tracking-wider text-gold/90 font-display mb-1">
                  {isAr ? "كيف يعمل المسار التعليمي؟" : "How the learning path works"}
                </div>
                <div className="text-cream text-sm leading-snug">
                  {isAr
                    ? "دروس، محاكاة، اختبارات، ثم شهادة رقمية قابلة للتحقق على المنصة (ليست اعتماداً خارجياً) — كل خطوة موثّقة بدليل إنجاز."
                    : "Lessons, simulations, quizzes, then a digital certificate verifiable on the platform (not external accreditation) — every step backed by evidence."}
                </div>
              </div>
            }
          />
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {academies.map((a) => {
            const features =
              a.slug === "ifrs" ? t.academies.ifrsFeatures : t.academies.ipsasFeatures;
            return (
              <div key={a.slug} className="card-elevated p-8 flex flex-col">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                    {ICONS[a.slug]}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-cream">
                    {isAr ? a.name.ar : a.name.en}
                  </h3>
                </div>
                <p className="mt-4 text-cream/75 leading-relaxed">
                  {isAr ? a.overview.ar : a.overview.en}
                </p>
                <div className="gold-divider my-5" />
                <BulletList items={features} />
                <div className="mt-auto pt-6">
                  <Link
                    to="/academies/$slug"
                    params={{ slug: a.slug }}
                    className="inline-flex items-center gap-2 bg-gold text-navy-deep px-5 py-2.5 rounded-md font-semibold text-sm hover:bg-gold/90 transition-colors"
                  >
                    {isAr ? "تفاصيل الأكاديمية" : "Academy details"}
                    <ArrowRight className={`h-4 w-4 ${isAr ? "rotate-180" : ""}`} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        <div className="card-elevated p-8 mt-6 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <h3 className="font-display text-2xl font-bold text-cream">
              {isAr ? "المحاسبة لغير المحاسبين وأساسيات CMA" : "Accounting for Non-Accountants & CMA Foundation"}
            </h3>
            <p className="mt-2 text-cream/75 leading-relaxed">
              {isAr
                ? "مساران بمحتوى أصلي وبنك أسئلة وامتحان تجريبي وبوابة جاهزية. BMK غير منتسبة إلى IMA ولا تضمن نتيجة أي امتحان خارجي."
                : "Two tracks with original content, a question bank, mock exams and a readiness gate. BMK is not affiliated with IMA and guarantees no external exam result."}
            </p>
          </div>
          <a href="/tracks" className="inline-flex items-center gap-2 bg-gold text-navy-deep px-5 py-2.5 rounded-md font-semibold text-sm hover:bg-gold/90 transition-colors">
            {isAr ? "افتح المسارات" : "Open tracks"}
            <ArrowRight className={`h-4 w-4 ${isAr ? "rotate-180" : ""}`} />
          </a>
        </div>
      </Section>
    </>
  );
}
