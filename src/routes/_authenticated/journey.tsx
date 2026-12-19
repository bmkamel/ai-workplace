import { createFileRoute, useNavigate, Link, Outlet, useMatch } from "@tanstack/react-router";
import { useState } from "react";
import {
  Sparkles,
  Trophy,
  Briefcase,
  GraduationCap,
  MessageSquare,
  FileSignature,
  Building2,
  Award,
  ChevronRight,
  ChevronLeft,
  PlayCircle,
  Target,
  Zap,
  Star,
  CheckCircle2,
  CheckCheck,
} from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { JourneyInterviewAction } from "@/components/JourneyInterviewAction";
import { useJourneyProgress } from "@/hooks/use-journey-progress";

export const Route = createFileRoute("/_authenticated/journey")({
  head: () => ({ meta: [
    { title: "BMK Career Journey | رحلتك المهنية" },
    { name: "description", content: "Your verified milestones from assessment to training, work tasks and certificates." },
    { property: "og:title", content: "BMK Career Journey" },
    { property: "og:description", content: "Follow your accounting career training milestones." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: JourneyRoute,
});

type Stage = {
  key: string;
  icon: typeof Sparkles;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  goalEn: string;
  whyAr: string;
  whyEn: string;
  rewardPts: number;
  cta: { to: string; ar: string; en: string };
  color: string;
};

const STAGES: Stage[] = [
  {
    key: "discover",
    icon: Sparkles,
    titleAr: "١. اكتشف نفسك",
    titleEn: "1. Discover Yourself",
    goalAr: "حلّل سيرتك الذاتية وحدّد نقاط قوتك ومستواك المهني",
    goalEn: "Analyze your CV and pinpoint your strengths and career level",
    whyAr: "نبني لك مسارًا مخصصًا بدلاً من محتوى عام لا يناسبك",
    whyEn: "We build a personalized path instead of generic content",
    rewardPts: 100,
    cta: { to: "/onboarding", ar: "ابدأ التحليل", en: "Start analysis" },
    color: "from-amber-400 to-yellow-500",
  },
  {
    key: "jobs",
    icon: Briefcase,
    titleAr: "٢. اختر وظيفتك الافتراضية",
    titleEn: "2. Pick a Virtual Job",
    goalAr: "تصفّح وظائف افتراضية حقيقية بمتطلبات وخبرات محدّدة",
    goalEn: "Browse realistic virtual jobs with clear requirements",
    whyAr: "لتعيش تجربة سوق العمل قبل دخوله فعلًا",
    whyEn: "Live the job market before entering it for real",
    rewardPts: 50,
    cta: { to: "/virtual-jobs", ar: "استعرض الوظائف", en: "Browse jobs" },
    color: "from-sky-400 to-blue-600",
  },
  {
    key: "interview",
    icon: MessageSquare,
    titleAr: "٣. مقابلات الذكاء الاصطناعي",
    titleEn: "3. AI Interviews",
    goalAr: "مقابلة مع مديري توظيف افتراضيين بالنص أو الصوت أو الكاميرا",
    goalEn: "Interview with virtual hiring managers via text, voice, or camera",
    whyAr: "تتدرب على أسئلة حقيقية مطابقة لمستوى الوظيفة",
    whyEn: "Practice with real questions calibrated to the role level",
    rewardPts: 150,
    cta: { to: "/virtual-jobs", ar: "اختر وظيفة افتراضية", en: "Choose a virtual job" },
    color: "from-emerald-400 to-teal-600",
  },
  {
    key: "training",
    icon: GraduationCap,
    titleAr: "٤. خطة تدريب ذكية",
    titleEn: "4. Smart Training Plan",
    goalAr: "AI يبني لك مسار تدريب مخصص بناءً على نتيجة المقابلة",
    goalEn: "AI builds a custom training path from your interview score",
    whyAr: "تسد فجواتك المهنية بسرعة وبخطوات واضحة",
    whyEn: "Close your skill gaps fast with clear, measurable steps",
    rewardPts: 200,
    cta: { to: "/academies", ar: "تصفّح الأكاديميات", en: "Browse academies" },
    color: "from-fuchsia-400 to-purple-600",
  },
  {
    key: "contract",
    icon: FileSignature,
    titleAr: "٥. عقد العمل الافتراضي",
    titleEn: "5. Virtual Employment Contract",
    goalAr: "وقّع عقد عمل بشروط وراتب وساعات وخطة تدريب إلزامية",
    goalEn: "Sign a contract with salary, hours, and a required training plan",
    whyAr: "تختبر الالتزامات المهنية كما لو كنت في وظيفة حقيقية",
    whyEn: "Experience real professional commitments end-to-end",
    rewardPts: 100,
    cta: { to: "/virtual-offers", ar: "عروض العمل", en: "Job offers" },
    color: "from-rose-400 to-red-600",
  },
  {
    key: "workspace",
    icon: Building2,
    titleAr: "٦. سطح المكتب الافتراضي",
    titleEn: "6. Virtual Workspace",
    goalAr: "ابدأ يومك: مهام يومية تلقائية، بريد داخلي، ٢٤ تطبيق عمل (ERP/ضرائب/خزينة…)",
    goalEn: "Daily auto-tasks, internal email, 24 work apps (ERP/Tax/Treasury…)",
    whyAr: "تكسب خبرة عملية يومية موثّقة بدليل إنجاز",
    whyEn: "Earn evidence-backed daily work experience",
    rewardPts: 500,
    cta: { to: "/workspace", ar: "افتح المكتب الافتراضي", en: "Open workspace" },
    color: "from-indigo-400 to-violet-600",
  },
  {
    key: "certificate",
    icon: Award,
    titleAr: "٧. الشهادة الموثّقة",
    titleEn: "7. Verified Certificate",
    goalAr: "احصل على شهادة PDF برقم تحقق عام يمكن لأي صاحب عمل التأكد منه",
    goalEn: "Earn a PDF certificate with a public verifiable reference",
    whyAr: "دليلك أمام أصحاب العمل أنك مارست العمل فعلًا",
    whyEn: "Proof for employers that you actually did the work",
    rewardPts: 1000,
    cta: { to: "/certificates", ar: "شهاداتي", en: "My certificates" },
    color: "from-amber-300 to-orange-500",
  },
];

function JourneyRoute() {
  const stageMatch = useMatch({ from: "/_authenticated/journey/$stage", shouldThrow: false });
  return stageMatch ? <Outlet /> : <JourneyPage />;
}

function JourneyPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [active, setActive] = useState(0);

  const { data: liveProgress, isPending, isError, refetch } = useJourneyProgress();

  // Only persisted milestones count; viewing the tour does not earn progress or XP.
  const completed = liveProgress ?? {};
  const doneCount = STAGES.filter((s) => completed[s.key as keyof typeof completed]).length;
  const progress = Math.round((doneCount / STAGES.length) * 100);

  const stage = STAGES[active];
  const Icon = stage.icon;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <header className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-medium mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          {ar ? "رحلتك المهنية في BMK" : "Your BMK Career Journey"}
        </div>
        <h1 className="font-display text-3xl md:text-4xl text-cream">
          {ar ? "من التعلم… إلى الخبرة المهنية" : "From Learning… to Professional Experience"}
        </h1>
        <p className="mt-2 text-cream/70 max-w-2xl mx-auto text-sm md:text-base">
          {ar
            ? "٧ مراحل، تجربة كأنها لعبة، نتيجة مهنية حقيقية. اضغط على كل مرحلة لتفهم هدفها قبل أن تبدأها."
            : "7 stages, a game-like experience, a real professional outcome. Click each stage to see its purpose."}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/challenges"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {ar ? "تحديات مصغرة فورية (IFRS · قيود · مقابلات)" : "Instant Mini Challenges (IFRS · JE · Interviews)"}
          </Link>
          <Link
            to="/task-first"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {ar ? "المهمة أولاً: وحدة تعلم كاملة (ERP + Excel + FSRS)" : "Task-first: complete learning unit (ERP + Excel + FSRS)"}
          </Link>
          <Link
            to="/interactive-lab"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {ar ? "مختبر التعلم التفاعلي الذكي" : "Smart Interactive Learning Lab"}
          </Link>
          <Link
            to="/policies"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition text-sm"
          >
            <Sparkles className="w-4 h-4" />
            {ar ? "سياسات وإجراءات الشركة (SoD · DoA · صرف الفواتير)" : "Company Policies (SoD · DoA · Invoice Payment)"}
          </Link>
        </div>
      </header>

      {isPending && <p role="status" className="mb-4 text-sm text-muted-foreground">{ar ? "جارٍ تحميل تقدمك…" : "Loading your progress…"}</p>}
      {isError && <div role="alert" className="mb-4 text-sm text-destructive">{ar ? "تعذر تحميل تقدمك." : "Could not load progress."} <Button variant="outline" onClick={() => refetch()}>{ar ? "إعادة المحاولة" : "Retry"}</Button></div>}
      {/* Persisted milestones */}
      <div className="rounded-2xl border border-gold/20 bg-navy/60 p-4 mb-6 backdrop-blur">
        <div className="flex items-center justify-between mb-2 text-sm">
          <div className="flex items-center gap-2 text-cream">
            <Zap className="w-4 h-4 text-gold" />
            <span className="font-medium">{ar ? "سجلات مهنية موجودة" : "Career activity records"}</span>
          </div>
          <div className="flex items-center gap-3 text-cream/80">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-gold" /> {doneCount} / {STAGES.length}
            </span>
            <span className="text-gold font-semibold">{progress}%</span>
          </div>
        </div>
        <div className="h-2 bg-cream/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-gold via-amber-300 to-gold transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground">
        {ar
          ? "تعكس هذه المراحل سجلات مهنية موجودة، مثل المقابلات والشهادات، وتُحتسب منها مهام قائمة لوحة المعلومات نفسها."
          : "These stages reflect existing career records such as interviews and certificates, and the dashboard checklist counts tasks from the same evidence."}
      </p>
      <div className="grid lg:grid-cols-[280px_1fr] gap-6">
        {/* Stage list */}
        <aside className="space-y-2">
          {STAGES.map((s, i) => {
            const SIcon = s.icon;
            const isActive = i === active;
            const isSeen = !!completed[s.key as keyof typeof completed];
            const isDone = !!liveProgress?.[s.key as keyof typeof liveProgress];
            return (
              <button
                key={s.key}
                onClick={() => setActive(i)}
                className={`w-full text-start rounded-xl border p-3 transition-all flex items-center gap-3 ${
                  isActive
                    ? "border-gold bg-gold/10 shadow-[0_0_0_1px_rgba(201,168,76,0.4)]"
                    : "border-cream/10 bg-navy/40 hover:border-gold/40 hover:bg-navy/60"
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center shrink-0`}
                >
                  <SIcon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-cream truncate">
                    {ar ? s.titleAr : s.titleEn}
                  </div>
                  <div className="text-[11px] text-cream/60 flex items-center gap-1">
                    <Star className="w-3 h-3 text-gold" /> +{s.rewardPts} XP
                    {isDone && (
                      <span className="ms-1 inline-flex items-center gap-0.5 text-emerald-400">
                        · <CheckCheck className="w-3 h-3" />
                        {ar ? "يوجد سجل مهني" : "Career record found"}
                      </span>
                    )}
                  </div>
                </div>
                {isSeen && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </aside>

        {/* Stage detail */}
        <section className="rounded-2xl border border-gold/20 bg-navy/60 p-6 md:p-8 backdrop-blur">
          <div className="flex items-start gap-4 mb-5">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stage.color} flex items-center justify-center shrink-0 shadow-lg`}
            >
              <Icon className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-2xl text-cream">{ar ? stage.titleAr : stage.titleEn}</h2>
              <div className="mt-1 inline-flex items-center gap-1.5 text-xs text-gold">
                <Trophy className="w-3.5 h-3.5" /> +{stage.rewardPts} XP
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-cream/10 bg-navy/40 p-4">
              <div className="flex items-center gap-2 text-cream/70 text-xs uppercase tracking-wider mb-1">
                <Target className="w-3.5 h-3.5" /> {ar ? "الهدف من المرحلة" : "Stage goal"}
              </div>
              <p className="text-cream text-sm md:text-base leading-relaxed">
                {ar ? stage.goalAr : stage.goalEn}
              </p>
            </div>

            <div className="rounded-xl border border-cream/10 bg-navy/40 p-4">
              <div className="flex items-center gap-2 text-cream/70 text-xs uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" /> {ar ? "لماذا هذه المرحلة؟" : "Why this stage?"}
              </div>
              <p className="text-cream/90 text-sm md:text-base leading-relaxed">
                {ar ? stage.whyAr : stage.whyEn}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActive(Math.max(0, active - 1))}
                disabled={active === 0}
              >
                {ar ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                {ar ? "السابق" : "Back"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActive(Math.min(STAGES.length - 1, active + 1))}
                disabled={active === STAGES.length - 1}
              >
                {ar ? "التالي" : "Next"}
                {ar ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </Button>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button asChild size="sm" variant="outline" className="border-gold/40 text-gold hover:bg-gold/10">
                <Link to="/journey/$stage" params={{ stage: stage.key }}>
                  <Target className="w-4 h-4" />
                  {ar ? "مهام المرحلة" : "Stage quests"}
                </Link>
              </Button>
              {stage.key === "interview" ? <JourneyInterviewAction /> : (
              <Button asChild size="sm" className="bg-gold text-navy hover:bg-gold/90">
                <Link to={(stage.key === "discover" && liveProgress?.discover ? "/assessment" : stage.cta.to) as never}>
                  <PlayCircle className="w-4 h-4" />
                  {stage.key === "discover" && liveProgress?.discover
                    ? ar ? "قيّم مهاراتك" : "Assess your skills"
                    : ar ? stage.cta.ar : stage.cta.en}
                </Link>
              </Button>
              )}
            </div>
          </div>

          {active === STAGES.length - 1 && (
            <div className="mt-6 rounded-xl border border-gold/40 bg-gradient-to-br from-gold/20 to-amber-500/10 p-5 text-center">
              <Trophy className="w-8 h-8 text-gold mx-auto mb-2" />
              <h3 className="font-display text-lg text-cream mb-1">
                {ar ? "أنت جاهز للبدء!" : "You're ready to start!"}
              </h3>
              <p className="text-cream/80 text-sm mb-4">
                {ar
                  ? "كل مرحلة تكسبك خبرة موثّقة. ابدأ الآن واجمع XP وترقّى في السلم المهني."
                  : "Every stage earns you verifiable experience. Start now, collect XP, climb the career ladder."}
              </p>
              <Button onClick={() => navigate({ to: "/virtual-jobs" })} className="bg-gold text-navy hover:bg-gold/90">
                {ar ? "ابدأ رحلتي الآن" : "Start my journey"}
              </Button>
            </div>
          )}
        </section>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => navigate({ to: "/virtual-jobs" })}
          className="text-xs text-cream/50 hover:text-cream/80 underline underline-offset-4"
        >
          {ar ? "تخطّي الجولة والذهاب مباشرة للوظائف" : "Skip the tour and go to jobs"}
        </button>
      </div>
    </div>
  );
}
