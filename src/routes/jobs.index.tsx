import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import { PageHeader, Section, BulletList } from "@/components/site/Section";
import { useAuth } from "@/hooks/use-auth";
import { getCachedVacancies, type CachedVacancy } from "@/lib/vacancies-cache";
import { ExternalJobsFeed } from "@/components/jobs/ExternalJobsFeed";
import { Briefcase, Building2, Users, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

export const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Accounting Jobs — Virtual Training Vacancies & External Search | BMK" },
      {
        name: "description",
        content: "Practice vacancies in simulated companies plus external job-search links. Employer matching is being built; no employment guarantee. — شواغر افتراضية تدريبية وروابط بحث خارجية.",
      },
      { property: "og:title", content: "Accounting Jobs Marketplace | BMK" },
      {
        property: "og:description",
        content: "Build documented virtual experience; real-employer matching is a future goal, with no guarantee of employment.",
      },
      { property: "og:url", content: "/jobs" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/jobs" }],
  }),
  component: JobsPage,
});

type Vacancy = CachedVacancy;

function JobsPage() {
  const { t, lang } = useLang();
  const { user } = useAuth();
  const isAr = lang === "ar";
  const Arrow = isAr ? ArrowLeft : ArrowRight;
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const { cached, fresh, refresh } = getCachedVacancies();
    if (cached) {
      setVacancies(cached);
      setLoading(false);
    }
    if (!fresh) {
      refresh()
        .then((rows) => {
          if (!alive) return;
          setVacancies(rows);
        })
        .catch(() => undefined)
        .finally(() => {
          if (alive) setLoading(false);
        });
    }
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <PageHeader title={t.jobs.title} subtitle={t.jobs.subtitle} />
      <Section>
        <div className="mx-auto max-w-5xl">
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
                to={user ? "/vacancies" : "/auth"}
                search={user ? undefined : { redirect: "/vacancies" }}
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
              {vacancies.length > 0
                ? (isAr ? `الشواغر المتاحة الآن (${vacancies.length})` : `Open vacancies right now (${vacancies.length})`)
                : (isAr ? "شواغر الشركات الافتراضية (تدريبية)" : "Virtual-company vacancies (training)")}
            </span>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-gold" />
            </div>
          ) : vacancies.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-cream/70 text-sm max-w-xl mx-auto">
                {isAr
                  ? "لا توجد شواغر افتراضية مفتوحة حالياً. ابدأ وظيفتك الافتراضية الآن وابنِ خبرتك وشهادتك الرقمية. ربط الشركات الحقيقية هدف مستقبلي يجري بناؤه، ولا يوجد ضمان توظيف؛ روابط البحث في الوظائف الخارجية بالأسفل."
                  : "No virtual vacancies are open right now. Start your virtual job now and build experience and your digital certificate. Real-employer matching is a future goal being built, with no guarantee of employment; external job-search links are below."}
              </p>
              <Link
                to="/virtual-offers"
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
              >
                {isAr ? "ابدأ الوظيفة الافتراضية" : "Start the virtual job"}
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vacancies.map((v) => {
                const company = isAr ? v.virtual_companies?.name_ar : v.virtual_companies?.name_en;
                return (
                  <Link
                    key={v.id}
                    to="/jobs/$jobId"
                    params={{ jobId: v.id }}
                    className="card-elevated p-5 flex flex-col group hover:border-gold/40 transition-colors"
                  >
                    <div className="flex items-center gap-2 text-xs text-gold/90 mb-2">
                      <Building2 className="h-3.5 w-3.5" />
                      <span>{company}</span>
                    </div>
                    <h4 className="font-display text-base font-semibold text-cream mb-2 group-hover:text-gold transition-colors">
                      {isAr ? v.title_ar : v.title_en}
                    </h4>
                    {v.description && (
                      <p className="text-xs text-cream/60 mb-3 line-clamp-2">{v.description}</p>
                    )}
                    {v.requirements && v.requirements.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {v.requirements.slice(0, 3).map((r) => (
                          <span
                            key={r}
                            className="rounded-full border border-gold/30 bg-gold/5 px-2 py-0.5 text-[10px] text-gold"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    )}
                    <span className="mt-auto inline-flex w-fit items-center gap-1 text-[11px] text-gold">
                      {isAr ? "عرض التفاصيل" : "View details"} <Arrow className="h-3 w-3" />
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </Section>
      <Section>
        <div className="mx-auto max-w-5xl">
          <ExternalJobsFeed />
        </div>
      </Section>
    </>
  );
}
