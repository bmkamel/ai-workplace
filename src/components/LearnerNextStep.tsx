import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ArrowRight, Target } from "lucide-react";
import { getLearnerSummary } from "@/lib/learner-summary.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { JOURNEY_STAGES, journeyStageIndex, LEARNER_STEP_DESTINATION } from "@/lib/learning-rules";

export function LearnerNextStep() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchSummary = useServerFn(getLearnerSummary);
  const { data, isPending, isError, refetch } = useQuery({ queryKey: ["learner-summary"], queryFn: () => fetchSummary(), staleTime: 30000 });
  if (isPending) return <section aria-busy="true" className="mb-6 border-b border-border py-6"><span role="status" className="sr-only">{ar ? "جارٍ تحميل خطوتك التالية…" : "Loading your next step…"}</span><Skeleton className="h-9 w-full" /><Skeleton className="mt-4 h-5 w-2/3" /><Skeleton className="mt-3 h-9 w-32" /></section>;
  if (isError || !data) return <section role="alert" className="mb-6 border-b border-border py-6"><p className="text-destructive">{ar ? "تعذر تحميل بيانات رحلتك؛ لم يتم تغيير تقدمك." : "Could not load your journey; your progress has not changed."}</p><Button variant="outline" className="mt-3" onClick={() => refetch()}>{ar ? "إعادة المحاولة" : "Retry"}</Button></section>;
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const label = {
    onboarding: ar ? "اختر وظيفتك المستهدفة وأكمل الإعداد" : "Choose your career target and finish onboarding",
    assessment: ar ? "قيّم مهاراتك الحالية" : "Assess your current skills",
    task: data.task?.title ?? "",
    plan: ar ? "اختر عرضًا لبناء خطة تدريبك" : "Choose an offer to build your learning plan",
    practice: ar ? "تابع تدريب المحاسب العام" : "Continue general accountant practice",
    portfolio: ar ? "راجع إنجازاتك وشهاداتك" : "Review your achievements and certificates",
  }[data.step];
  const stage = journeyStageIndex(data.step);
  return <section className="mb-6 border-y border-border py-6" dir={ar ? "rtl" : "ltr"}>
    <ol data-testid="journey-strip" aria-label={ar ? "رحلة التوظيف الافتراضي" : "Virtual employment journey"} className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {JOURNEY_STAGES.map((s, i) => {
        const state = i < stage ? "done" : i === stage ? "current" : "next";
        return <li key={s.key} aria-current={state === "current" ? "step" : undefined} className={`flex min-w-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs ${state === "current" ? "border-primary bg-primary/10 font-semibold text-foreground" : state === "done" ? "border-border text-foreground" : "border-border text-muted-foreground"}`}>
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${state === "next" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"}`}>{state === "done" ? "✓" : i + 1}</span>
          <span className="min-w-0 break-words">{ar ? s.ar : s.en}{state === "current" && <span className="sr-only">{ar ? " (المرحلة الحالية)" : " (current stage)"}</span>}</span>
        </li>;
      })}
    </ol>
    <div className="flex items-center gap-2 text-primary"><Target className="h-5 w-5" /><h2 className="text-lg font-semibold">{ar ? "خطوتك التالية" : "Your next step"}</h2></div>
    <p className="mt-2 text-sm text-muted-foreground">{ar ? "الوظيفة المستهدفة: " : "Career target: "}{data.target || (ar ? "لم تحدد بعد" : "Not selected yet")}</p>
    <p className="mt-2 break-words font-semibold text-foreground">{label}</p>
    <div className="mt-3">
      {data.step === "task" && data.task?.session_id ? <Button asChild><Link to="/workspace/$id" params={{ id: data.task.session_id }}>{ar ? "افتح المهمة" : "Open task"}<Arrow /></Link></Button>
        : data.step === "practice" ? <Button asChild><Link to="/practice/$slug" params={{ slug: "general-accountant" }}>{ar ? "متابعة" : "Continue"}<Arrow /></Link></Button>
        : data.step !== "task" && <Button asChild><Link to={LEARNER_STEP_DESTINATION[data.step]}>{ar ? "متابعة" : "Continue"}<Arrow /></Link></Button>}
    </div>
    <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
      {[[ar ? "مهام منجزة" : "Completed tasks", data.tasksDone], [ar ? "دروس ناجحة" : "Passed lessons", data.lessonsPassed], [ar ? "شهادات" : "Certificates", data.certificates]].map(([name, count]) => <div key={name}><dt className="break-words text-muted-foreground">{name}</dt><dd className="mt-1 text-xl font-bold text-foreground">{count}</dd></div>)}
    </dl>
    <div className="mt-5">
      <h3 className="text-sm font-semibold text-foreground">{ar ? "المهارات المقاسة" : "Assessed skills"}</h3>
      {data.skills.length ? <ul className="mt-2 grid gap-2 sm:grid-cols-2">{data.skills.slice(0, 6).map((skill, i) => <li key={i} className="flex flex-wrap justify-between gap-2 border-b border-border py-2 text-sm"><span className="text-foreground">{(ar ? skill.competencies?.name_ar : skill.competencies?.name_en) || (ar ? "مهارة" : "Skill")}</span><span className="text-muted-foreground">{ar ? "المستوى" : "Level"} {skill.current_level} · {ar ? "أدلة" : "Evidence"} {skill.evidence_count}</span></li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">{ar ? "لا توجد مهارات مقاسة في حسابك بعد." : "No assessed skills recorded yet."}</p>}
    </div>
    <nav className="mt-4 flex flex-wrap gap-2" aria-label={ar ? "اختصارات الرحلة" : "Journey shortcuts"}>
      <Button asChild variant="outline" size="sm"><Link to="/journey">{ar ? "خطة الرحلة" : "Journey"}</Link></Button>
      <Button asChild variant="outline" size="sm"><Link to="/my-progress">{ar ? "تقدمي ومهاراتي" : "Progress & skills"}</Link></Button>
      <Button asChild variant="outline" size="sm"><Link to="/cv-builder">{ar ? "ملفي المهني" : "Career portfolio"}</Link></Button>
      <Button asChild variant="outline" size="sm"><Link to="/certificates">{ar ? "شهاداتي" : "Certificates"}</Link></Button>
      <Button asChild variant="outline" size="sm"><Link to="/transcript">{ar ? "شهادة الخبرة وسجل الكفاءات" : "Experience certificate & transcript"}</Link></Button>
    </nav>
    {data.hasPlan && <Button asChild variant="link" className="mt-2"><Link to="/workspace">{ar ? "خطة التدريب في مكتبي" : "Training plan in my workspace"}</Link></Button>}
  </section>;
}