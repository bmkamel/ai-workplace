import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Briefcase, Building2, MapPin, Sparkles, ArrowLeft, ArrowRight, Loader2, CheckCircle2, Clock, GraduationCap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { startInterview } from "@/lib/interview.functions";
import { deriveRequirements } from "@/lib/job-requirements";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/virtual-jobs")({
  head: () => ({ meta: [{ title: "الوظائف الافتراضية — BMK" }] }),
  component: VirtualJobsPage,
});

type Company = {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  size: string | null;
  description_en: string | null;
  description_ar: string | null;
  industries: { name_en: string; name_ar: string; slug: string } | null;
  countries: { name_en: string; name_ar: string; code: string } | null;
};
type Level = { id: string; name_en: string; name_ar: string; description_en: string | null; description_ar: string | null; rank: number | null; category: string | null };

function VirtualJobsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [level, setLevel] = useState<Level | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [starting, setStarting] = useState<string | null>(null);
  const callStart = useServerFn(startInterview);

  const Arrow = ar ? ArrowLeft : ArrowRight;

  const req = deriveRequirements(level);
  const tt = ar ? { ar: req.scope.ar, en: req.scope.en } : { ar: req.scope.ar, en: req.scope.en };
  void tt;

  const t = ar
    ? {
        title: "الوظائف الافتراضية المرشّحة لك",
        subtitle: "بناءً على الدولة ومجال الشركة والمستوى الوظيفي الذي اخترته",
        none: "لا توجد وظائف متاحة الآن — حدّث اختياراتك في الإعداد الأولي.",
        onboarding: "أكمل الإعداد الأولي أولاً",
        goOnboarding: "ابدأ الإعداد الأولي",
        targetLevel: "المستوى المستهدف",
        apply: "تقدّم للوظيفة الافتراضية",
        company: "الشركة",
        country: "الدولة",
        industry: "المجال",
        size: "الحجم",
        reqHeader: "شروط وخبرات الوظيفة",
        yearsLabel: "سنوات الخبرة المطلوبة",
        scopeLabel: "نطاق العمل",
        respLabel: "المسؤوليات الأساسية",
        skillsLabel: "المهارات الضرورية",
        years: (a: number, b: number) => `${a}–${b} سنة`,
      }
    : {
        title: "Virtual jobs picked for you",
        subtitle: "Based on the country, industry, and job level you chose",
        none: "No jobs available yet — update your selections in onboarding.",
        onboarding: "Complete onboarding first",
        goOnboarding: "Start onboarding",
        targetLevel: "Target level",
        apply: "Apply to virtual job",
        company: "Company",
        country: "Country",
        industry: "Industry",
        size: "Size",
        reqHeader: "Role requirements & experience",
        yearsLabel: "Required experience",
        scopeLabel: "Scope of work",
        respLabel: "Core responsibilities",
        skillsLabel: "Must-have skills",
        years: (a: number, b: number) => `${a}–${b} years`,
      };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(false);
      setNeedsOnboarding(false);
      try {
        const { data: u, error: authError } = await supabase.auth.getUser();
        if (authError || !u.user) throw new Error("Session unavailable");
        const { data: ob, error: onboardingError } = await supabase
          .from("user_onboarding")
          .select("country_id,industry_id,job_level_id,completed")
          .eq("user_id", u.user.id)
          .maybeSingle();
        if (onboardingError) throw onboardingError;

        if (!ob || !ob.completed || !ob.country_id || !ob.industry_id || !ob.job_level_id) {
          if (!cancelled) {
            setNeedsOnboarding(true);
            setLoading(false);
          }
          return;
        }

        const [levelResult, companiesResult] = await Promise.all([
          supabase.from("job_levels").select("id,name_en,name_ar,description_en,description_ar,rank,category").eq("id", ob.job_level_id).maybeSingle(),
          supabase
            .from("virtual_companies")
            .select("id,slug,name_en,name_ar,size,description_en,description_ar,industries(name_en,name_ar,slug),countries(name_en,name_ar,code)")
            .eq("is_active", true)
            .eq("industry_id", ob.industry_id)
            .eq("country_id", ob.country_id),
        ]);
        if (levelResult.error) throw levelResult.error;
        if (companiesResult.error) throw companiesResult.error;
        let list = (companiesResult.data ?? []) as unknown as Company[];
        if (list.length === 0) {
          const fallback = await supabase
            .from("virtual_companies")
            .select("id,slug,name_en,name_ar,size,description_en,description_ar,industries(name_en,name_ar,slug),countries(name_en,name_ar,code)")
            .eq("is_active", true)
            .eq("industry_id", ob.industry_id)
            .limit(6);
          if (fallback.error) throw fallback.error;
          list = (fallback.data ?? []) as unknown as Company[];
        }
        if (!cancelled) {
          setLevel(levelResult.data as Level | null);
          setCompanies(list);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [reloadKey]);

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-16 text-cream/60">…</div>;

  if (loadError) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center" role="alert">
        <h1 className="font-display text-2xl text-cream">{ar ? "تعذّر تحميل الوظائف الافتراضية" : "Virtual jobs could not be loaded"}</h1>
        <p className="mt-3 text-sm text-cream/70">{ar ? "هذه ليست نتيجة فارغة؛ حدث خطأ أثناء التحميل. حاول مرة أخرى." : "This is not an empty result; loading failed. Please try again."}</p>
        <button
          onClick={() => setReloadKey((key) => key + 1)}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep"
        >
          {ar ? "إعادة المحاولة" : "Retry"}
        </button>
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl text-cream">{t.onboarding}</h1>
        <button
          onClick={() => navigate({ to: "/onboarding" })}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep"
        >
          <Sparkles className="h-4 w-4" /> {t.goOnboarding}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-12">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-cream">{t.title}</h1>
        <p className="text-cream/70 mt-2">{t.subtitle}</p>
        {level && (
          <div className="mt-4 space-y-3">
            {(level.rank ?? 0) >= 6 && (
              <p role="alert" className="rounded-xl border border-amber-400/50 bg-amber-400/10 p-3 text-sm text-cream">
                {ar ? "تنبيه: المستوى المختار قيادي ويتطلب خبرة طويلة. إن كنت خريجاً حديثاً فغيّر المستوى قبل التقديم حتى تطابقك الوظائف والمقابلة." : "Note: the selected level is a leadership level requiring long experience. If you are a recent graduate, change the level before applying so jobs and the interview match you."}{" "}
                <a className="font-semibold text-gold underline" href="/onboarding?edit=1">{ar ? "تغيير المستوى" : "Change level"}</a>
              </p>
            )}
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 text-xs text-gold">
              <Briefcase className="h-3.5 w-3.5" /> {t.targetLevel}: {ar ? level.name_ar : level.name_en}
            </p>
            <div className="rounded-xl border border-gold/30 bg-gradient-to-br from-navy-deep/60 to-card/40 p-5">
              <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                <h2 className="font-display text-base text-gold flex items-center gap-2"><GraduationCap className="h-4 w-4" /> {t.reqHeader}</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 border border-gold/30 px-3 py-1 text-xs text-gold">
                  <Clock className="h-3 w-3" /> {t.yearsLabel}: {t.years(req.minYears, req.maxYears)}
                </span>
              </div>
              {(ar ? level.description_ar : level.description_en) && (
                <p className="text-xs text-cream/70 mb-3 leading-relaxed">{ar ? level.description_ar : level.description_en}</p>
              )}
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-cream/60 mb-1 uppercase tracking-wider text-[10px]">{t.scopeLabel}</p>
                  <p className="text-cream/85 leading-relaxed">{ar ? req.scope.ar : req.scope.en}</p>
                </div>
                <div>
                  <p className="text-cream/60 mb-1 uppercase tracking-wider text-[10px]">{t.skillsLabel}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(ar ? req.mustHaveSkills.ar : req.mustHaveSkills.en).map((s) => (
                      <span key={s} className="rounded-full bg-white/5 border border-border/40 px-2 py-0.5 text-cream/80">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-cream/60 mb-1 uppercase tracking-wider text-[10px]">{t.respLabel}</p>
                  <ul className="grid sm:grid-cols-2 gap-x-4 gap-y-1 text-cream/85">
                    {(ar ? req.responsibilities.ar : req.responsibilities.en).map((r) => (
                      <li key={r} className="flex items-start gap-1.5"><CheckCircle2 className="h-3 w-3 text-gold mt-0.5 shrink-0" /><span>{r}</span></li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {companies.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/70">
          {t.none}
          <div className="mt-4">
            <Link to="/onboarding" className="text-gold hover:underline">{t.goOnboarding}</Link>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {companies.map((c) => (
            <div key={c.id} className="rounded-xl border border-border/40 bg-card/40 p-6 hover:border-gold/60 transition-all">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg text-cream">{ar ? c.name_ar : c.name_en}</h3>
                  <div className="flex flex-wrap gap-3 mt-1 text-xs text-cream/60">
                    {c.industries && (
                      <span className="inline-flex items-center gap-1"><Building2 className="h-3 w-3 text-gold" />{ar ? c.industries.name_ar : c.industries.name_en}</span>
                    )}
                    {c.countries && (
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-gold" />{ar ? c.countries.name_ar : c.countries.name_en}</span>
                    )}
                    {c.size && <span className="uppercase">{c.size}</span>}
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm text-cream/75 leading-relaxed">{ar ? c.description_ar : c.description_en}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-[11px] text-gold/70 italic">{ar ? "مقابلة بالذكاء الاصطناعي" : "AI-powered interview"}</span>
                <button
                  disabled={!level || starting === c.id}
                  onClick={async () => {
                    if (!level) return;
                    setStarting(c.id);
                    try {
                      const res = await callStart({ data: { virtualCompanyId: c.id, jobLevelId: level.id, language: ar ? "ar" : "en" } });
                      navigate({ to: "/interview/$id", params: { id: res.interviewId } });
                    } catch (e) {
                      toast.error((e as Error).message);
                      setStarting(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"
                >
                  {starting === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {t.apply} <Arrow className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
