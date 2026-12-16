import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { searchExternalJobs, type ExternalJob } from "@/lib/external-jobs.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { Globe, MapPin, ExternalLink, Search } from "lucide-react";

const COUNTRIES = [
  { code: "ae", ar: "الإمارات", en: "UAE" },
  { code: "sa", ar: "السعودية", en: "Saudi Arabia" },
  { code: "eg", ar: "مصر", en: "Egypt" },
  { code: "qa", ar: "قطر", en: "Qatar" },
  { code: "kw", ar: "الكويت", en: "Kuwait" },
  { code: "us", ar: "الولايات المتحدة", en: "United States" },
  { code: "gb", ar: "المملكة المتحدة", en: "United Kingdom" },
];

export function ExternalJobsFeed() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const search = useServerFn(searchExternalJobs);

  const [signInRequired, setSignInRequired] = useState(false);
  const [query, setQuery] = useState("accountant");
  const [country, setCountry] = useState("ae");
  const [jobs, setJobs] = useState<ExternalJob[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  async function run(q: string, c: string) {
    setLoading(true);
    setError(false);
    try {
      const res = await search({ data: { query: q, country: c } });
      setJobs(res.jobs);
      setConfigured(res.configured);
      setSignInRequired(Boolean(res.signInRequired));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void run(query, country);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (signInRequired) {
    return (
      <div className="card-elevated p-6 text-sm text-cream/70">
        {ar ? "سجّل الدخول لعرض نتائج البحث في الوظائف الخارجية." : "Sign in to see external job search results."}
      </div>
    );
  }

  if (!configured) {
    // Live search is unavailable: say so plainly, with no internal or technical detail.
    return (
      <div className="card-elevated p-6 text-center" data-testid="live-jobs-unavailable">
        <p className="text-sm text-cream/80">
          {ar
            ? "البحث في الوظائف الخارجية غير متاح حاليًا. يمكنك الآن التدرّب على وظيفة افتراضية داخل شركة محاكاة."
            : "Live job search is not available right now. You can practise in a virtual job inside a simulated company instead."}
        </p>
        <Link
          to="/virtual-jobs"
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
        >
          {ar ? "استكشف الوظائف الافتراضية" : "Explore virtual jobs"}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-cream/80 text-sm">
        <Globe className="h-4 w-4 text-gold" />
        <span className="font-semibold">
          {ar ? "بحث في وظائف خارجية (روابط لمواقع التوظيف)" : "External job search (links to job sites)"}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(query, country);
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={ar ? "المسمى الوظيفي، مثال: محاسب" : "Job title, e.g. accountant"}
          className="flex-1 rounded-md border border-cream/15 bg-navy/40 px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
        />
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="rounded-md border border-cream/15 bg-navy/40 px-3 py-2 text-sm text-cream focus:border-gold focus:outline-none"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {ar ? c.ar : c.en}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
        >
          <Search className="h-4 w-4" />
          {ar ? "بحث" : "Search"}
        </button>
      </form>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label={ar ? "جارٍ التحميل" : "Loading"}>
          {[0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-xl bg-cream/10" />)}
        </div>
      ) : error ? (
        <p className="text-center text-sm text-cream/60 py-6">
          {ar ? "تعذر جلب الوظائف الآن، حاول مرة أخرى." : "Couldn't load jobs right now, please try again."}
        </p>
      ) : jobs.length === 0 ? (
        <p className="text-center text-sm text-cream/60 py-6">
          {ar ? "لا توجد نتائج مطابقة" : "No matching results"}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((j) => (
            <Link
              key={j.id}
              to="/jobs/$jobId"
              params={{ jobId: j.id }}
              className="card-elevated p-5 flex flex-col group hover:border-gold/40 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                {j.logo ? (
                  <img src={j.logo} alt={j.company} loading="lazy" className="h-6 w-6 rounded bg-cream/10 object-contain" />
                ) : null}
                <span className="text-xs text-gold/90 line-clamp-1">{j.company}</span>
              </div>
              <h4 className="font-display text-base font-semibold text-cream mb-2 group-hover:text-gold transition-colors line-clamp-2">
                {j.title}
              </h4>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-cream/60 mb-3">
                {j.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {j.location}
                  </span>
                )}
                {j.isRemote && (
                  <span className="rounded-full border border-gold/30 bg-gold/5 px-2 py-0.5 text-gold">
                    {ar ? "عن بُعد" : "Remote"}
                  </span>
                )}
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] text-cream/60">
                  {ar ? `التفاصيل · ${j.source}` : `Details · ${j.source}`}
                </span>
                {j.applyUrl && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.open(j.applyUrl, "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-gold px-3 py-1.5 text-[11px] font-semibold text-navy-deep hover:bg-gold-soft"
                  >
                    {ar ? "قدّم الآن" : "Apply now"} <ExternalLink className="h-3 w-3" />
                  </button>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
