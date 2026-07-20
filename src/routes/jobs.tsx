import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { useAuth } from "@/hooks/use-auth";
import { Briefcase, Building2, Users, ArrowLeft, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "سوق الوظائف الافتراضية — BMK" },
      {
        name: "description",
        content: "استعرض وظائف افتراضية حقيقية في شركات محاكاة، وابدأ رحلتك المهنية.",
      },
      { property: "og:title", content: "سوق الوظائف الافتراضية في BMK" },
      {
        property: "og:description",
        content: "منصة توظيف افتراضية تربطك بفرص عمل حقيقية بناءً على أدائك.",
      },
      { property: "og:url", content: "/jobs" },
    ],
    links: [{ rel: "canonical", href: "/jobs" }],
  }),
  component: JobsPage,
});

type SampleJob = {
  title: { ar: string; en: string };
  company: string;
  seniority: { ar: string; en: string };
  tags: { ar: string[]; en: string[] };
};

const SAMPLE_JOBS: SampleJob[] = [
  {
    title: { ar: "محاسب مبتدئ (AP)", en: "Junior Accountant (AP)" },
    company: "Almarai Virtual Co.",
    seniority: { ar: "خبرة 0-2 سنة", en: "0-2 yrs experience" },
    tags: {
      ar: ["فواتير موردين", "SAP FI", "تسويات"],
      en: ["Vendor invoices", "SAP FI", "Reconciliation"],
    },
  },
  {
    title: { ar: "محاسب ذمم مدينة", en: "Accounts Receivable Clerk" },
    company: "Emaar Virtual Group",
    seniority: { ar: "خبرة 1-3 سنوات", en: "1-3 yrs experience" },
    tags: {
      ar: ["تحصيل", "أعمار الديون", "Oracle Fusion"],
      en: ["Collections", "Aging", "Oracle Fusion"],
    },
  },
  {
    title: { ar: "محلل مالي", en: "Financial Analyst" },
    company: "Aramco Virtual Finance",
    seniority: { ar: "خبرة 2-4 سنوات", en: "2-4 yrs experience" },
    tags: {
      ar: ["نمذجة مالية", "IFRS", "Power BI"],
      en: ["Financial modeling", "IFRS", "Power BI"],
    },
  },
];

function JobsPage() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const isAr = lang === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;

  return (
    <>
      <PageHeader title={t.jobs.title} subtitle={t.jobs.subtitle} />
      <Section>
        <div className="mx-auto max-w-4xl">
          <div className="card-elevated p-8 md:p-10 mb-8">
            <h3 className="font-display text-xl font-semibold text-gold mb-4">
              {t.jobs.employerSees}
            </h3>
            <BulletList items={t.jobs.list} />
            <div className="gold-divider my-6" />
            <p className="text-center font-display text-lg text-cream italic mb-6">
              “{t.jobs.tagline}”
            </p>
            <div className="flex justify-center">
              <Link
                to={user ? "/virtual-jobs" : "/auth"}
                search={user ? undefined : { redirect: "/virtual-jobs" }}
                className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors"
              >
                <Briefcase className="h-4 w-4" />
                {isAr ? "ابدأ التقديم على وظيفة افتراضية" : "Start applying for a virtual job"}
                <Arrow className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mb-4 flex items-center gap-2 text-cream/70 text-sm">
            <Users className="h-4 w-4 text-gold" />
            <span>
              {isAr
                ? "نماذج من وظائف افتراضية متاحة الآن (معاينة)"
                : "Sample virtual jobs available now (preview)"}
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {SAMPLE_JOBS.map((job) => (
              <div key={job.company} className="card-elevated p-5 flex flex-col">
                <div className="flex items-center gap-2 text-xs text-gold/90 mb-2">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{job.company}</span>
                </div>
                <h4 className="font-display text-base font-semibold text-cream mb-1">
                  {isAr ? job.title.ar : job.title.en}
                </h4>
                <p className="text-xs text-cream/60 mb-3">
                  {isAr ? job.seniority.ar : job.seniority.en}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(isAr ? job.tags.ar : job.tags.en).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-gold/30 bg-gold/5 px-2 py-0.5 text-[10px] text-gold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="mt-auto inline-flex w-fit items-center rounded-full bg-cream/10 px-2 py-0.5 text-[10px] uppercase tracking-wider text-cream/60">
                  {isAr ? "معاينة" : "Preview"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
