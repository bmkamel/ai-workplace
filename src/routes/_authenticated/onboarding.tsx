import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Check, ChevronRight, ChevronLeft, Upload, Sparkles, Globe2, Building2, Briefcase, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { analyzeCv, saveOnboarding } from "@/lib/onboarding.functions";
import { awardQuestXP } from "@/lib/quests.functions";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveOnboardingStep, type OnboardingSelection } from "@/lib/onboarding-navigation";
import { getCountryPackMeta, sortByCountryPackOrder } from "@/data/country-pack-meta";
import { CountryPackPanel } from "@/components/CountryPackPanel";
import { entitlementFromPrimary } from "@/lib/country-entitlement";
import { loadPreferredAddress, savePreferredAddress, syncPreferredAddressFromMetadata, type AddressTitle } from "@/lib/preferred-name";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [
    { title: "ابدأ رحلتك — BMK" },
    { name: "description", content: "اختر سياق تدريبك المحاسبي وتابع رحلتك الافتراضية في BMK." },
    { property: "og:title", content: "ابدأ رحلتك — BMK" },
    { property: "og:description", content: "Set up your BMK accounting training journey." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: OnboardingPage,
});

type Country = { id: string; code: string; name_en: string; name_ar: string; currency_symbol: string };
type Industry = { id: string; slug: string; name_en: string; name_ar: string; description_en: string | null; description_ar: string | null };
type JobLevel = { id: string; slug: string; name_en: string; name_ar: string; description_en: string | null; description_ar: string | null; rank: number; category: string | null };
type CvAnalysis = {
  id: string;
  summary: string | null;
  skills: unknown;
  years_experience: number | null;
  recommended_level: string | null;
  ai_score: number | null;
  ai_feedback: string | null;
};

const steps = ["country", "cv", "industry", "level", "done"] as const;

function OnboardingPage() {
  const { lang } = useLang();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const callAnalyze = useServerFn(analyzeCv);
  const callSaveOnboarding = useServerFn(saveOnboarding);

  const [step, setStep] = useState(0);
  const [countries, setCountries] = useState<Country[]>([]);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [levels, setLevels] = useState<JobLevel[]>([]);

  const [countryId, setCountryId] = useState<string | null>(null);
  const [industryId, setIndustryId] = useState<string | null>(null);
  const [levelId, setLevelId] = useState<string | null>(null);

  const [cvText, setCvText] = useState("");
  const [cvFileName, setCvFileName] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CvAnalysis | null>(null);
  const [saving, setSaving] = useState(false);
  const [preferredName, setPreferredName] = useState(() => loadPreferredAddress().preferredName);
  const [addressTitle, setAddressTitle] = useState<AddressTitle>(() => loadPreferredAddress().title);
  const [saveError, setSaveError] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const t = ar
    ? {
        title: "ابدأ رحلتك المهنية",
        subtitle: "أكمل الإعداد الأولي للحصول على بيئة عمل افتراضية مخصصة لك",
        stepLabels: ["الدولة", "السيرة الذاتية", "مجال الشركة", "المستوى الوظيفي", "اكتمل"],
        chooseCountry: "اختر الدولة التي تريد اكتساب خبرة العمل فيها",
        chooseCountryHint: "تختلف الضرائب والزكاة والتأمينات وقوانين العمل باختلاف الدولة. هذه دولتك الأساسية، والدول الإضافية بإضافة لاحقاً — مجاناً خلال الإطلاق.",
        next: "التالي",
        back: "السابق",
        skip: "تخطّي",
        cvTitle: "حلّل سيرتك الذاتية بالذكاء الاصطناعي",
        cvHint: "الصق نص السيرة الذاتية أو ارفع ملفًا نصيًا (TXT/PDF نصي). يمكنك أيضاً التخطي.",
        pasteHere: "الصق نص السيرة الذاتية هنا (حد أدنى 20 حرفًا)…",
        analyze: "تحليل بالذكاء الاصطناعي",
        analyzing: "جارٍ التحليل…",
        analysisDone: "تم التحليل",
        skillsLabel: "المهارات المستخرجة",
        yearsLabel: "سنوات الخبرة",
        scoreLabel: "تقييم الجاهزية",
        recommendedLabel: "المستوى المقترح",
        feedbackLabel: "ملاحظات",
        industryTitle: "اختر مجال الشركة الافتراضية",
        industryHint: "السياسات والإجراءات تختلف حسب مجال الشركة",
        levelTitle: "اختر المستوى الوظيفي المستهدف",
        levelHint: "سنفتح لك التدريب المناسب وعروض العمل الافتراضية لهذا المستوى",
        doneTitle: "تم! بيئة العمل الافتراضية جاهزة",
        doneText: "يمكنك الآن استعراض الوظائف الافتراضية المرشحة لك وبدء مقابلة العمل الافتراضية.",
        goJobs: "استعرض الوظائف الافتراضية",
        save: "حفظ ومتابعة",
        finishing: "جارٍ الحفظ…",
        uploadFile: "ارفع ملف نصي",
        analysisError: "تعذّر تحليل السيرة. يمكنك المتابعة بدون تحليل.",
      }
    : {
        title: "Start your professional journey",
        subtitle: "Complete onboarding to get a customized virtual workplace",
        stepLabels: ["Country", "CV", "Industry", "Job level", "Done"],
        chooseCountry: "Choose the country where you want to gain experience",
        chooseCountryHint: "Labor, tax, zakat and social-insurance rules differ by country. This is your primary country; extra countries are add-ons later — free during launch.",
        next: "Next",
        back: "Back",
        skip: "Skip",
        cvTitle: "Analyze your CV with AI",
        cvHint: "Paste your CV text or upload a text file (TXT). You can skip this step.",
        pasteHere: "Paste your CV text here (min 20 chars)…",
        analyze: "Analyze with AI",
        analyzing: "Analyzing…",
        analysisDone: "Analyzed",
        skillsLabel: "Extracted skills",
        yearsLabel: "Years of experience",
        scoreLabel: "Readiness score",
        recommendedLabel: "Recommended level",
        feedbackLabel: "Feedback",
        industryTitle: "Choose the virtual company industry",
        industryHint: "Policies and procedures differ by industry",
        levelTitle: "Choose your target job level",
        levelHint: "We will unlock the right training and virtual job offers for this level",
        doneTitle: "Done! Your virtual workplace is ready",
        doneText: "You can now browse virtual jobs and start the AI interview.",
        goJobs: "Browse virtual jobs",
        save: "Save & continue",
        finishing: "Saving…",
        uploadFile: "Upload text file",
        analysisError: "Could not analyze CV. You can continue without it.",
      };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingOptions(true);
      setLoadError(false);
      try {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) throw new Error("Session unavailable");
        const uid = authData.user.id;
        const synced = syncPreferredAddressFromMetadata(
          authData.user.user_metadata as Record<string, unknown>,
          typeof authData.user.user_metadata?.full_name === "string"
            ? authData.user.user_metadata.full_name
            : null,
        );
        if (!cancelled && synced.preferredName) {
          setPreferredName(synced.preferredName);
          setAddressTitle(synced.title);
        }
        const [countriesResult, industriesResult, levelsResult, onboardingResult] = await Promise.all([
          supabase.from("countries").select("id,code,name_en,name_ar,currency_symbol").eq("is_active", true).order("name_en"),
          supabase.from("industries").select("id,slug,name_en,name_ar,description_en,description_ar").eq("is_active", true).order("name_en"),
          supabase.from("job_levels").select("id,slug,name_en,name_ar,description_en,description_ar,rank,category").eq("is_active", true).order("rank"),
          supabase
            .from("user_onboarding")
            .select("country_id,industry_id,job_level_id,current_step,completed")
            .eq("user_id", uid)
            .maybeSingle(),
        ]);
        const failed = [countriesResult, industriesResult, levelsResult, onboardingResult].find((r) => r.error);
        if (failed?.error) throw failed.error;
        if (cancelled) return;
        const c = countriesResult.data;
        const i = industriesResult.data;
        const l = levelsResult.data;
        const u = onboardingResult.data;
        if (!c?.length || !i?.length || !l?.length) throw new Error("Onboarding options unavailable");
        setCountries(sortByCountryPackOrder(c as Country[]));
        setIndustries(i as Industry[]);
        setLevels(l as JobLevel[]);
        if (u) {
          setCountryId(u.country_id);
          setIndustryId(u.industry_id);
          setLevelId(u.job_level_id);
          if (u.completed && u.country_id && u.industry_id && u.job_level_id && !new URLSearchParams(window.location.search).has("edit")) {
            navigate({ to: "/journey", replace: true });
            return;
          }
          setStep(Math.min(Math.max((u.current_step ?? 1) - 1, 0), steps.length - 1));
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoadingOptions(false);
      }
    })();
    return () => { cancelled = true; };
  }, [navigate, reloadKey]);

  async function persistStep(stepIndex: number, selection: OnboardingSelection) {
    return saveOnboardingStep(selection, stepIndex, async (selected, nextStep) => {
      try {
        await callSaveOnboarding({
          data: {
            countryId: selected.countryId,
            industryId: selected.industryId,
            levelId: selected.levelId,
            currentStep: nextStep + 1,
            complete: false,
            preferredName,
            addressTitle,
          },
        });
        return { error: null };
      } catch (error) {
        return { error };
      }
    });
  }

  async function advanceTo(next: number, overrides: Partial<OnboardingSelection> = {}) {
    if (saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      const selected = { countryId, industryId, levelId, ...overrides };
      await persistStep(next, selected);
      setCountryId(selected.countryId);
      setIndustryId(selected.industryId);
      setLevelId(selected.levelId);
      setStep(next);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  async function runAnalysis() {
    if (cvText.trim().length < 20) {
      toast.error(ar ? "النص قصير جداً" : "Text too short");
      return;
    }
    setAnalyzing(true);
    try {
      const result = await callAnalyze({ data: { rawText: cvText, fileName: cvFileName, language: lang } });
      setAnalysis(result as unknown as CvAnalysis);
      const matched = levels.find((l) => l.slug === (result as { recommended_level?: string }).recommended_level);
      if (matched) setLevelId(matched.id);
      toast.success(t.analysisDone);
    } catch (e) {
      console.error(e);
      toast.error(t.analysisError);
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleFile(file: File) {
    setCvFileName(file.name);
    try {
      const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
      if (isPdf) {
        const pdfjs: any = await import(/* @vite-ignore */ "pdfjs-dist/build/pdf.mjs" as any);
        const workerUrl = (await import(/* @vite-ignore */ "pdfjs-dist/build/pdf.worker.mjs?url" as any)).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
        const buf = await file.arrayBuffer();
        const doc = await pdfjs.getDocument({ data: buf }).promise;
        let out = "";
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          out += content.items.map((it: any) => it.str).join(" ") + "\n";
          if (out.length > 50000) break;
        }
        const cleaned = out.replace(/\s+/g, " ").trim();
        if (cleaned.length < 20) {
          toast.error(ar ? "تعذّر استخراج نص من هذا الـ PDF (قد يكون صورة ممسوحة)." : "Could not extract text from this PDF (it may be scanned).");
          return;
        }
        setCvText(cleaned.slice(0, 50000));
      } else {
        const text = await file.text();
        setCvText(text.slice(0, 50000));
      }
    } catch (e) {
      console.error("file read error", e);
      toast.error(ar ? "تعذّر قراءة الملف" : "Failed to read file");
    }
  }

  async function finish() {
    if (saving) return;
    if (!countryId || !industryId || !levelId) {
      setSaveError(true);
      setStep(!countryId ? 0 : !industryId ? 2 : 3);
      return;
    }
    setSaving(true);
    setSaveError(false);
    try {
      await callSaveOnboarding({
        data: {
          countryId,
          industryId,
          levelId,
          currentStep: steps.length,
          complete: true,
          preferredName,
          addressTitle,
        },
      });
      try {
        await awardQuestXP({ data: { kind: "onboarding_complete" } });
      } catch (err) {
        console.warn("points award skipped", (err as Error).message);
      }
      savePreferredAddress({ preferredName, title: addressTitle });
      toast.success(ar ? "تم حفظ الإعداد" : "Setup saved");
      navigate({ to: "/journey" });
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  async function goNext() {
    const next = Math.min(step + 1, steps.length - 1);
    await advanceTo(next);
  }

  function goBack() {
    setSaveError(false);
    setStep(Math.max(step - 1, 0));
  }

  const canNext =
    (step === 0 && !!countryId) ||
    step === 1 ||
    (step === 2 && !!industryId) ||
    (step === 3 && !!levelId) ||
    step === 4;

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-12">
      <header className="text-center mb-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-3 py-1 text-xs text-gold uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5" />
          {ar ? "الإعداد الأولي" : "Onboarding"}
        </p>
        <h1 className="mt-4 font-display text-3xl md:text-4xl font-bold text-cream">{t.title}</h1>
        <p className="mt-2 text-cream/70">{t.subtitle}</p>
      </header>

      {/* Stepper */}
      <ol className="flex items-center justify-between mb-10 gap-2">
        {steps.map((_, i) => {
          const active = i === step;
          const done = i < step;
          return (
            <li key={i} className="flex-1 flex items-center gap-2">
              <span
                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                  done ? "bg-gold text-navy-deep" : active ? "border-2 border-gold text-gold" : "border border-border/50 text-cream/50"
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`hidden sm:inline text-xs ${active ? "text-gold" : "text-cream/60"}`}>{t.stepLabels[i]}</span>
              {i < steps.length - 1 && <span className="flex-1 h-px bg-border/40" />}
            </li>
          );
        })}
      </ol>

      {loadingOptions && <p role="status" className="mb-4 text-sm text-cream/70">{ar ? "جارٍ تحميل خيارات الإعداد…" : "Loading onboarding options…"}</p>}
      {loadError && (
        <div role="alert" className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-100">
          <p>{ar ? "تعذّر تحميل خيارات الإعداد الأولي. لم تُفقد اختياراتك؛ تحقق من الاتصال ثم حاول مرة أخرى." : "Onboarding options could not be loaded. Your choices are not lost; check your connection and try again."}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setReloadKey((key) => key + 1)}>
            {ar ? "إعادة المحاولة" : "Retry"}
          </Button>
        </div>
      )}
      {saveError && <p role="alert" className="mb-4 text-sm text-destructive">{ar ? "تعذّر حفظ هذه الخطوة. بقيت اختياراتك؛ حاول مرة أخرى." : "This step could not be saved. Your choices remain; please try again."}</p>}
      <fieldset disabled={saving || loadingOptions || loadError} aria-busy={saving || loadingOptions} className="min-w-0 rounded-2xl border border-border/40 bg-card/40 p-6 md:p-8">
        {step === 0 && (
          <div>
            <div className="flex items-center gap-2 text-gold mb-2"><Globe2 className="h-5 w-5" /><h2 className="font-display text-xl">{t.chooseCountry}</h2></div>
            <p className="text-cream/65 text-sm mb-6">{t.chooseCountryHint}</p>
            <div className="mb-6 grid gap-3 sm:grid-cols-2">
              <label className="text-sm text-cream">{ar ? "الاسم المفضل للمخاطبة (الاسم الأول فقط)" : "Preferred name for address (first name only)"}
                <input value={preferredName} onChange={(e) => setPreferredName(e.target.value)} placeholder={ar ? "مثال: أحمد" : "e.g. Ahmed"} className="mt-1 w-full rounded-lg border border-border/40 bg-background/40 p-3 text-cream focus:border-gold focus:outline-none" />
              </label>
              <label className="text-sm text-cream">{ar ? "لقب المخاطبة" : "Form of address"}
                <select value={addressTitle} onChange={(e) => setAddressTitle(e.target.value as AddressTitle)} className="mt-1 w-full rounded-lg border border-border/40 bg-background/40 p-3 text-cream focus:border-gold focus:outline-none">
                  <option value="ustadh">{ar ? "أستاذ" : "Mr. (أستاذ)"}</option>
                  <option value="ustadha">{ar ? "أستاذة" : "Ms. (أستاذة)"}</option>
                  <option value="none">{ar ? "الاسم الأول فقط" : "First name only"}</option>
                </select>
              </label>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {countries.map((c) => (
                <Button variant="outline"
                  key={c.id}
                  onClick={() => { setCountryId(c.id); void advanceTo(1, { countryId: c.id }); }}
                  className={`h-auto block whitespace-normal text-start rounded-xl border p-4 transition-all ${
                    countryId === c.id ? "border-gold bg-gold/10" : "border-border/40 hover:border-gold/60"
                  }`}
                >
                  <div className="text-cream font-semibold">{ar ? c.name_ar : c.name_en}</div>
                  <div className="text-cream/60 text-xs mt-1">{c.code} · {c.currency_symbol}{getCountryPackMeta(c.code) ? (ar ? " · حزمة دولة عميقة متاحة" : " · deep country pack available") : ""}</div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            {(() => { const pack = getCountryPackMeta(countries.find((c) => c.id === countryId)?.code); return pack ? <div className="mb-6"><CountryPackPanel code={pack.code} entitlement={entitlementFromPrimary(pack.code)} /></div> : null; })()}
            <div className="flex items-center gap-2 text-gold mb-2"><Upload className="h-5 w-5" /><h2 className="font-display text-xl">{t.cvTitle}</h2></div>
            <p className="text-cream/65 text-sm mb-4">{t.cvHint}</p>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <label className="inline-flex items-center gap-2 rounded-md border border-border/60 px-3 py-2 text-sm text-cream hover:border-gold cursor-pointer">
                <Upload className="h-4 w-4" /> {t.uploadFile}
                <input type="file" accept=".txt,.md,.pdf,text/plain,application/pdf" hidden onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              </label>
              {cvFileName && <span className="text-xs text-cream/60">{cvFileName}</span>}
            </div>
            <textarea
              value={cvText}
              onChange={(e) => setCvText(e.target.value)}
              placeholder={t.pasteHere}
              rows={8}
              className="w-full rounded-lg border border-border/40 bg-background/40 p-3 text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                onClick={runAnalysis}
                disabled={analyzing || cvText.trim().length < 20}
                className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50"
              >
                {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {analyzing ? t.analyzing : t.analyze}
              </button>
            </div>

            {analysis && (
              <div className="mt-6 rounded-xl border border-gold/40 bg-gold/5 p-5">
                <div className="flex items-center gap-2 text-gold mb-3"><Check className="h-4 w-4" /><span className="font-semibold">{t.analysisDone}</span></div>
                <p className="text-cream/85 text-sm mb-4">{analysis.summary}</p>
                <div className="grid sm:grid-cols-3 gap-3 text-sm">
                  <Field label={t.yearsLabel} value={String(analysis.years_experience ?? "—")} />
                  <Field label={t.scoreLabel} value={`${analysis.ai_score ?? "—"}/100`} />
                  <Field label={t.recommendedLabel} value={analysis.recommended_level ?? "—"} />
                </div>
                {Array.isArray(analysis.skills) && analysis.skills.length > 0 && (
                  <div className="mt-3">
                    <div className="text-xs text-cream/60 mb-1">{t.skillsLabel}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(analysis.skills as string[]).slice(0, 20).map((s) => (
                        <span key={s} className="rounded-full bg-navy-deep/60 border border-border/50 px-2.5 py-0.5 text-xs text-cream">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
                {analysis.ai_feedback && (
                  <div className="mt-3 text-xs text-cream/70">
                    <span className="text-gold font-semibold">{t.feedbackLabel}: </span>{analysis.ai_feedback}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div>
            <div className="flex items-center gap-2 text-gold mb-2"><Building2 className="h-5 w-5" /><h2 className="font-display text-xl">{t.industryTitle}</h2></div>
            <p className="text-cream/65 text-sm mb-6">{t.industryHint}</p>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
              {industries.map((i) => (
                <Button variant="outline"
                  key={i.id}
                  onClick={() => { setIndustryId(i.id); void advanceTo(3, { industryId: i.id }); }}
                  className={`h-auto block whitespace-normal text-start rounded-xl border p-4 transition-all ${
                    industryId === i.id ? "border-gold bg-gold/10" : "border-border/40 hover:border-gold/60"
                  }`}
                >
                  <div className="text-cream font-semibold">{ar ? i.name_ar : i.name_en}</div>
                  <div className="text-cream/60 text-xs mt-1">{ar ? i.description_ar : i.description_en}</div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <div className="flex items-center gap-2 text-gold mb-2"><Briefcase className="h-5 w-5" /><h2 className="font-display text-xl">{t.levelTitle}</h2></div>
            <p className="text-cream/65 text-sm mb-6">{t.levelHint}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {levels.map((l) => (
                <Button variant="outline"
                  key={l.id}
                  onClick={() => { setLevelId(l.id); void advanceTo(4, { levelId: l.id }); }}
                  className={`h-auto block whitespace-normal text-start rounded-xl border p-4 transition-all ${
                    levelId === l.id ? "border-gold bg-gold/10" : "border-border/40 hover:border-gold/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-cream font-semibold">{ar ? l.name_ar : l.name_en}</div>
                    {l.category && (
                      <span className="text-[10px] uppercase tracking-wider text-gold/80 border border-gold/30 rounded px-1.5 py-0.5">{l.category}</span>
                    )}
                  </div>
                  <div className="text-cream/60 text-xs mt-1">{ar ? l.description_ar : l.description_en}</div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="text-center py-6">
            <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-gold text-navy-deep"><Check className="h-7 w-7" /></div>
            <h2 className="font-display text-2xl text-cream">{ar ? "راجع اختياراتك" : "Review your choices"}</h2>
            <Button
              onClick={finish}
              disabled={saving}
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold px-6 py-3 text-sm font-semibold text-navy-deep disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {saving ? t.finishing : (ar ? "حفظ ومتابعة الرحلة" : "Save and continue journey")}
            </Button>
          </div>
        )}

        {/* nav */}
        {step < 4 && (
          <div className="mt-8 flex items-center justify-between border-t border-border/30 pt-5">
            <Button variant="ghost"
              onClick={goBack}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 text-sm text-cream/70 hover:text-gold disabled:opacity-30"
            >
              {ar ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              {t.back}
            </Button>
            <Button
              onClick={goNext}
              disabled={!canNext || saving}
              className="inline-flex items-center gap-1.5 rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep disabled:opacity-40"
            >
              {saving ? t.finishing : step === 1 && !analysis ? t.skip : t.next}
              {ar ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        )}
      </fieldset>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/30 p-3">
      <div className="text-[11px] uppercase tracking-wider text-cream/55">{label}</div>
      <div className="text-cream font-semibold mt-0.5">{value}</div>
    </div>
  );
}
