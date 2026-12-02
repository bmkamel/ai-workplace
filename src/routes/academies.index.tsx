import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen, Landmark, ArrowRight, Calculator, RefreshCw, FileText,
  Factory, BarChart3, Shield, Receipt, Trophy,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { academies } from "@/data/academies";
import { VideoHero } from "@/components/VideoHero";
import explainer from "@/assets/academy-explainer.mp4.asset.json";
import { useSiteContent } from "@/hooks/use-site-content";

export const Route = createFileRoute("/academies/")({
  head: () => ({
    meta: [
      { title: "أكاديميتا IFRS و IPSAS — BMK" },
      {
        name: "description",
        content: "شرح تفاعلي وتطبيقي لمعايير IFRS و IPSAS مع أمثلة واقعية واختبارات.",
      },
      { property: "og:title", content: "أكاديمية المعايير الدولية" },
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
  "basic-accounting": <Calculator className="h-5 w-5" />,
  "accounting-cycle": <RefreshCw className="h-5 w-5" />,
  "financial-accounting": <FileText className="h-5 w-5" />,
  "cost-accounting": <Factory className="h-5 w-5" />,
  "management-accounting": <BarChart3 className="h-5 w-5" />,
  auditing: <Shield className="h-5 w-5" />,
  taxation: <Receipt className="h-5 w-5" />,
  "financial-leadership": <Trophy className="h-5 w-5" />,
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
                    ? "دروس، محاكاة، اختبارات، ثم شهادة موثّقة — كل خطوة موثّقة بدليل إنجاز."
                    : "Lessons, simulations, quizzes, then a verified certificate — every step backed by evidence."}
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
      </Section>
    </>
  );
}
