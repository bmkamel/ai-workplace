import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { Section } from "@/components/site/Section";
import { useAuth } from "@/hooks/use-auth";
import { getJobDetails, type JobDetails } from "@/lib/job-details.functions";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
} from "lucide-react";

export const Route = createFileRoute("/jobs/$jobId")({
  validateSearch: (search: Record<string, unknown>): { t?: string } => ({
    t: typeof search.t === "string" ? search.t : undefined,
  }),
  head: () => ({
    meta: [
      { title: "تفاصيل الوظيفة — BMK" },
      {
        name: "description",
        content: "وصف الوظيفة والمتطلبات ورابط التقديم ومصدر الإعلان وتاريخ النشر.",
      },
      { property: "og:title", content: "تفاصيل الوظيفة — BMK" },
      {
        property: "og:description",
        content: "اطلع على تفاصيل الوظيفة ومتطلباتها وقدّم مباشرة من منصة BMK.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JobDetailsPage,
});

function JobDetailsPage() {
  const { jobId } = Route.useParams();
  const { t: detailToken } = Route.useSearch();
  const { lang } = useLang();
  const { user } = useAuth();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const fetchDetails = useServerFn(getJobDetails);

  const [job, setJob] = useState<JobDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetchDetails({ data: { id: jobId, token: detailToken } })
      .then((res) => {
        if (!alive) return;
        setJob(res.job);
        if (!res.job) setFailed(true);
      })
      .catch(() => {
        if (alive) setFailed(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [jobId, detailToken, fetchDetails]);

  const fmtDate = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(ar ? "ar-EG" : "en-GB", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : ar
        ? "غير محدد"
        : "Not specified";

  return (
    <Section>
      <div className="mx-auto max-w-3xl" dir={ar ? "rtl" : "ltr"}>
        <Link
          to="/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm text-cream/70 hover:text-gold"
        >
          <Arrow className={`h-4 w-4 ${ar ? "" : "rotate-180"}`} />
          {ar ? "العودة إلى سوق الوظائف" : "Back to job market"}
        </Link>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          </div>
        ) : failed || !job ? (
          <div className="card-elevated p-8 text-center text-sm text-cream/70">
            {ar ? "تعذر العثور على هذه الوظيفة." : "This job could not be found."}
          </div>
        ) : (
          <article className="card-elevated p-6 md:p-8">
            <div className="flex items-start gap-3 mb-4">
              {job.logo ? (
                <img
                  src={job.logo}
                  alt={job.company}
                  loading="lazy"
                  className="h-12 w-12 rounded bg-cream/10 object-contain"
                />
              ) : null}
              <div>
                <h1 className="font-display text-2xl font-semibold text-cream">
                  {ar ? job.titleAr : job.titleEn}
                </h1>
                <p className="mt-1 inline-flex items-center gap-2 text-sm text-gold/90">
                  <Building2 className="h-4 w-4" />
                  {job.company}
                </p>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-2 text-[11px] text-cream/70">
              {job.location && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cream/15 px-2.5 py-1">
                  <MapPin className="h-3 w-3" /> {job.location}
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-cream/15 px-2.5 py-1">
                <Globe className="h-3 w-3" />
                {ar ? "المصدر:" : "Source:"} {job.source}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-cream/15 px-2.5 py-1">
                <CalendarDays className="h-3 w-3" />
                {ar ? "تاريخ الإضافة:" : "Posted:"} {fmtDate(job.postedAt)}
              </span>
              {job.isRemote && (
                <span className="rounded-full border border-gold/30 bg-gold/5 px-2.5 py-1 text-gold">
                  {ar ? "عن بُعد" : "Remote"}
                </span>
              )}
            </div>

            <div className="gold-divider mb-6" />

            <h2 className="font-display text-lg font-semibold text-gold mb-2">
              {ar ? "وصف الوظيفة" : "Job description"}
            </h2>
            <p className="whitespace-pre-line text-sm leading-7 text-cream/80">
              {job.description ?? (ar ? "لا يوجد وصف متاح." : "No description available.")}
            </p>

            {job.responsibilities.length > 0 && (
              <>
                <h2 className="font-display text-lg font-semibold text-gold mt-6 mb-2">
                  {ar ? "المهام والمسؤوليات" : "Responsibilities"}
                </h2>
                <ul className="list-disc space-y-1.5 ps-5 text-sm text-cream/80">
                  {job.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </>
            )}

            {job.requirements.length > 0 && (
              <>
                <h2 className="font-display text-lg font-semibold text-gold mt-6 mb-2">
                  {ar ? "المتطلبات" : "Requirements"}
                </h2>
                <ul className="list-disc space-y-1.5 ps-5 text-sm text-cream/80">
                  {job.requirements.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {job.kind === "external" ? (
                <a
                  href={
                    job.applyUrl ??
                    `https://www.google.com/search?q=${encodeURIComponent(
                      `${job.titleEn} ${job.company} apply`,
                    )}&ibp=htl;jobs`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
                >
                  <ExternalLink className="h-4 w-4" />
                  {ar ? `قدّم الآن عبر ${job.source}` : `Apply now via ${job.source}`}
                </a>
              ) : (
                <Link
                  to={user ? "/vacancies" : "/auth"}
                  search={user ? undefined : { redirect: "/vacancies" }}
                  className="inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
                >
                  {ar ? "قدّم الآن" : "Apply now"}
                  <Arrow className="h-4 w-4" />
                </Link>
              )}
            </div>
          </article>
        )}
      </div>
    </Section>
  );
}
