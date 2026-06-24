import { createFileRoute } from "@tanstack/react-router";
import { Gauge, Database, Award } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";

export const Route = createFileRoute("/assessment")({
  head: () => ({
    meta: [
      { title: "التقييم والشهادات والخبرة الافتراضية — ACCOUNTECH" },
      {
        name: "description",
        content:
          "نظام تقييم مهني مستمر، خبرة افتراضية قابلة للقياس، وشهادات احترافية موثّقة.",
      },
      { property: "og:title", content: "التقييم والشهادات في ACCOUNTECH" },
      {
        property: "og:description",
        content: "سجل مهني رقمي يعكس مستواك الفعلي ويصدر مع الشهادات.",
      },
      { property: "og:url", content: "/assessment" },
    ],
    links: [{ rel: "canonical", href: "/assessment" }],
  }),
  component: AssessmentPage,
});

function AssessmentPage() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t.assessment.title} subtitle={t.assessment.subtitle} />
      <Section>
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
      </Section>
    </>
  );
}
