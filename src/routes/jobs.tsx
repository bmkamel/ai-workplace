import { createFileRoute } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "سوق الوظائف — ACCOUNTECH" },
      {
        name: "description",
        content: "توظيف مبني على الأداء الحقيقي وليس على السيرة الذاتية فقط.",
      },
      { property: "og:title", content: "سوق الوظائف في ACCOUNTECH" },
      {
        property: "og:description",
        content: "منصة توظيف تربط الشركات بالمستخدمين بناءً على الأداء الفعلي.",
      },
      { property: "og:url", content: "/jobs" },
    ],
    links: [{ rel: "canonical", href: "/jobs" }],
  }),
  component: JobsPage,
});

function JobsPage() {
  const { t } = useLang();
  return (
    <>
      <PageHeader title={t.jobs.title} subtitle={t.jobs.subtitle} />
      <Section>
        <div className="card-elevated p-10 max-w-3xl mx-auto">
          <h3 className="font-display text-xl font-semibold text-gold mb-5">
            {t.jobs.employerSees}
          </h3>
          <BulletList items={t.jobs.list} />
          <div className="gold-divider my-8" />
          <p className="text-center font-display text-xl text-cream italic">
            “{t.jobs.tagline}”
          </p>
        </div>
      </Section>
    </>
  );
}
