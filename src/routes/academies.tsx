import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Landmark } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";

export const Route = createFileRoute("/academies")({
  head: () => ({
    meta: [
      { title: "أكاديميتا IFRS و IPSAS — ACCOUNTECH" },
      {
        name: "description",
        content: "شرح تفاعلي وتطبيقي لمعايير IFRS و IPSAS مع أمثلة واقعية واختبارات.",
      },
      { property: "og:title", content: "أكاديمية المعايير الدولية" },
      {
        property: "og:description",
        content: "IFRS و IPSAS بشرح مبسّط وتطبيقي داخل بيئة المحاكاة.",
      },
      { property: "og:url", content: "/academies" },
    ],
    links: [{ rel: "canonical", href: "/academies" }],
  }),
  component: AcademiesPage,
});

function AcademiesPage() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t.academies.title} subtitle={t.academies.subtitle} />
      <Section>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card-elevated p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-bold text-cream">
                {t.academies.ifrsTitle}
              </h3>
            </div>
            <p className="mt-4 text-cream/75 leading-relaxed">{t.academies.ifrsText}</p>
            <div className="gold-divider my-5" />
            <BulletList items={t.academies.ifrsFeatures} />
          </div>

          <div className="card-elevated p-8">
            <div className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-gold/15 text-gold">
                <Landmark className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-bold text-cream">
                {t.academies.ipsasTitle}
              </h3>
            </div>
            <p className="mt-4 text-cream/75 leading-relaxed">{t.academies.ipsasText}</p>
            <div className="gold-divider my-5" />
            <BulletList items={t.academies.ipsasFeatures} />
          </div>
        </div>
      </Section>
    </>
  );
}
