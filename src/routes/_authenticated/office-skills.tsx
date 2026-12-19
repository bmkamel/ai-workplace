import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { submitOfficeExercise } from "@/lib/intelligence.functions";
import { toast } from "sonner";
import {
  Loader2, Sparkles, Table as TableIcon, FileText, Presentation,
  GraduationCap, Dumbbell, Keyboard, CheckCircle2, XCircle, ArrowLeft, Clock,
} from "lucide-react";
import { getOfficeCatalogue, gradeOfficeQuizAnswer, submitOfficeLessonQuiz, type OfficeApp, type OfficeCatalogue, type SafeLesson } from "@/lib/office-lessons.functions";
import { EmailTrainingPanel, ExcelTasksPanel } from "@/components/PracticePanels";
import { MicrosoftSuitePanel } from "@/components/MicrosoftSuitePanel";
import { PowerBiPowerQueryLab } from "@/components/PowerBiPowerQueryLab";
import { ExcelCoursePanel } from "@/components/ExcelCoursePanel";
import { ExcelSheetPracticePanel } from "@/components/ExcelSheetPracticePanel";

export const Route = createFileRoute("/_authenticated/office-skills")({
  head: () => ({ meta: [{ title: "مهارات Office — BMK" }] }),
  component: OfficeSkillsPage,
});

type Ex = { id: string; slug: string; app: string; title_en: string; title_ar: string; brief_en: string; brief_ar: string; difficulty: string; estimated_minutes: number };
type Sub = { id: string; exercise_id: string; ai_score: number | null; ai_feedback: string | null; created_at: string };

const ICONS: Record<string, typeof TableIcon> = { excel: TableIcon, word: FileText, powerpoint: Presentation };
const APP_LABEL: Record<OfficeApp, string> = { excel: "Excel", word: "Word", powerpoint: "PowerPoint" };

type Tab = "learn" | "drills" | "cheats" | "practice";
type AppFilter = "all" | OfficeApp;

function OfficeSkillsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [tab, setTab] = useState<Tab>("learn");
  const [activeApp, setActiveApp] = useState<AppFilter>("all");
  const fetchCatalogue = useServerFn(getOfficeCatalogue);
  const [catalogue, setCatalogue] = useState<OfficeCatalogue | null>(null);
  useEffect(() => { fetchCatalogue().then(setCatalogue).catch(() => toast.error(ar ? "تعذر تحميل الدروس" : "Could not load lessons")); }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <h1 className="font-display text-2xl font-bold text-cream mb-1">
        {ar ? "أكاديمية Microsoft 365 العملية" : "Microsoft 365 Practical Academy"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "دروس منظّمة، اختصارات احترافية، وتدريبات مُقيَّمة. محاكاة تدريبية أصلية من BMK — غير تابعة لـ Microsoft وليست شهادة منها."
          : "Structured lessons, pro shortcuts and graded practice. An original BMK training simulation — not affiliated with Microsoft and not a Microsoft certification."}
      </p>

      {/* Main tabs */}
      <div className="mb-4 flex gap-1 border-b border-border/40">
        {[
          { k: "learn", l: ar ? "تعلّم" : "Learn", I: GraduationCap },
          { k: "drills", l: ar ? "تدريبات" : "Drills", I: Dumbbell },
          { k: "cheats", l: ar ? "اختصارات" : "Cheatsheets", I: Keyboard },
          { k: "practice", l: ar ? "تدريب عملي وMicrosoft" : "Practice & Microsoft suite", I: Dumbbell },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k as Tab)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm border-b-2 ${
              tab === t.k ? "border-gold text-gold" : "border-transparent text-cream/60 hover:text-cream"
            }`}
          >
            <t.I className="h-4 w-4" /> {t.l}
          </button>
        ))}
      </div>

      {/* App filter */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(["all", "excel", "word", "powerpoint"] as AppFilter[]).map((a) => (
          <button
            key={a}
            onClick={() => setActiveApp(a)}
            className={`text-xs rounded-full px-3 py-1 border transition ${
              activeApp === a
                ? "bg-gold/15 border-gold/50 text-gold"
                : "border-border/40 text-cream/60 hover:text-cream"
            }`}
          >
            {a === "all" ? (ar ? "الكل" : "All") : APP_LABEL[a as OfficeApp]}
          </button>
        ))}
      </div>

      {tab === "learn" && <LearnTab ar={ar} appFilter={activeApp} catalogue={catalogue} />}
      {tab === "drills" && <DrillsTab ar={ar} appFilter={activeApp} />}
      {tab === "cheats" && <CheatsTab ar={ar} appFilter={activeApp} catalogue={catalogue} />}
      {tab === "practice" && (<><ExcelSheetPracticePanel ar={ar} /><EmailTrainingPanel ar={ar} /><ExcelTasksPanel ar={ar} /><ExcelCoursePanel ar={ar} /><PowerBiPowerQueryLab ar={ar} /><MicrosoftSuitePanel ar={ar} /></>)}
    </div>
  );
}

/* =========================== LEARN =========================== */

function LearnTab({ ar, appFilter, catalogue }: { ar: boolean; appFilter: AppFilter; catalogue: OfficeCatalogue | null }) {
  const [open, setOpen] = useState<SafeLesson | null>(null);
  const lessons = useMemo(
    () => (catalogue?.lessons ?? []).filter((l) => appFilter === "all" || l.app === appFilter),
    [appFilter, catalogue]
  );

  return (
    <>
      <div className="grid md:grid-cols-2 gap-3">
        {lessons.map((l) => {
          const Icon = ICONS[l.app] ?? FileText;
          return (
            <button
              key={l.id}
              onClick={() => setOpen(l)}
              className="text-start rounded-xl border border-border/40 bg-card/40 p-4 hover:border-gold/50 transition"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-gold/10 p-2"><Icon className="h-5 w-5 text-gold" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-cream truncate">{ar ? l.title_ar : l.title_en}</div>
                    <span className="text-[10px] uppercase tracking-wide rounded bg-card/70 px-2 py-0.5 text-cream/60">
                      {l.level}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-cream/60">
                    <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {l.minutes} {ar ? "دقيقة" : "min"}</span>
                    <span>{APP_LABEL[l.app]}</span>
                    {catalogue?.progress?.[l.id] && (
                      <span className="text-gold font-semibold">{ar ? "أفضل نتيجة" : "Best"} {catalogue.progress[l.id].bestScore}%{catalogue.progress[l.id].passed ? (ar ? " · ناجح" : " · passed") : ""}</span>
                    )}
                  </div>
                  <ul className="mt-2 text-xs text-cream/70 list-disc pr-4 ps-4 space-y-0.5">
                    {(ar ? l.objectives_ar : (catalogue?.english[l.id]?.objectives ?? l.objectives_ar)).slice(0, 2).map((o, i) => <li key={i}>{o}</li>)}
                  </ul>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {open && <LessonModal lesson={open} ar={ar} english={catalogue?.english[open.id]} onClose={() => setOpen(null)} />}
    </>
  );
}

function LessonModal({ lesson, ar, english, onClose }: { lesson: SafeLesson; ar: boolean; english?: OfficeCatalogue["english"][string]; onClose: () => void }) {
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);

  const q = lesson.quiz[quizIdx];
  const grade = useServerFn(gradeOfficeQuizAnswer);
  const [answers, setAnswers] = useState<number[]>([]);
  const submitQuiz = useServerFn(submitOfficeLessonQuiz);
  const [review, setReview] = useState<{ correctIndex: number; explain_ar: string; explain_en: string | null } | null>(null);

  async function answer(i: number) {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => { const next = [...a]; next[quizIdx] = i; return next; });
    try {
      const r = await grade({ data: { lessonId: lesson.id, index: quizIdx, picked: i } });
      setReview(r);
      if (r.correct) setScore((s) => s + 1);
    } catch { toast.error(ar ? "تعذر تصحيح الإجابة" : "Could not grade the answer"); }
  }
  function next() {
    if (quizIdx + 1 < lesson.quiz.length) {
      setQuizIdx((n) => n + 1);
      setPicked(null);
      setReview(null);
    } else {
      setDone(true);
      submitQuiz({ data: { lessonId: lesson.id, answers } })
        .then(() => toast.success(ar ? "حُفظ تقدمك في سجل الأدلة" : "Progress saved to your evidence record"))
        .catch(() => toast.error(ar ? "تعذر حفظ التقدم" : "Could not save progress"));
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-card rounded-xl border border-border/40 p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="text-xs text-cream/50 mb-1">{APP_LABEL[lesson.app]} · {lesson.level} · {lesson.minutes} {ar ? "دقيقة" : "min"}</div>
            <h2 className="font-display text-xl text-cream">{ar ? lesson.title_ar : lesson.title_en}</h2>
          </div>
          <button onClick={onClose} className="text-cream/60 hover:text-cream text-sm">✕</button>
        </div>

        {!showQuiz ? (
          <>
            <div className="rounded-lg bg-navy-deep/40 border border-border/30 p-3 mb-4">
              <div className="text-xs text-gold font-semibold mb-1">{ar ? "أهداف الدرس" : "Objectives"}</div>
              <ul className="text-sm text-cream/80 list-disc pr-5 ps-5 space-y-1">
                {(ar ? lesson.objectives_ar : (english?.objectives ?? lesson.objectives_ar)).map((o, i) => <li key={i}>{o}</li>)}
              </ul>
            </div>

            <div className="prose prose-invert prose-sm max-w-none prose-headings:text-gold prose-strong:text-cream prose-code:text-gold prose-table:text-cream prose-th:text-gold">
              <ReactMarkdown>{ar ? lesson.body_ar : (english?.body ?? lesson.body_ar)}</ReactMarkdown>
            </div>

            {(ar ? lesson.example_ar : english?.example) && (
              <div className="mt-4 rounded-lg border border-gold/30 bg-gold/5 p-3">
                <div className="text-xs text-gold font-semibold mb-1">{ar ? "مثال عملي" : "Example"}</div>
                <div className="prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown>{ar ? lesson.example_ar : english?.example}</ReactMarkdown>
                </div>
              </div>
            )}

            {(ar ? lesson.pitfalls_ar : english?.pitfalls)?.length ? (
              <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/5 p-3">
                <div className="text-xs text-red-300 font-semibold mb-1">{ar ? "أخطاء شائعة" : "Common pitfalls"}</div>
                <ul className="text-sm text-cream/80 list-disc pr-5 ps-5 space-y-1">
                  {(ar ? lesson.pitfalls_ar : english?.pitfalls)?.map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              </div>
            ) : null}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowQuiz(true)}
                className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep"
              >
                {ar ? "ابدأ الاختبار القصير" : "Start quick quiz"} <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          </>
        ) : done ? (
          <div className="text-center py-8">
            <div className="text-5xl font-display text-gold mb-2">{score}/{lesson.quiz.length}</div>
            <p className="text-cream/70 mb-6">
              {score === lesson.quiz.length
                ? (ar ? "ممتاز! إجابات كاملة." : "Perfect!")
                : (ar ? "جيد — راجع النقاط التي أخطأت بها." : "Good — review missed points.")}
            </p>
            <button onClick={onClose} className="rounded border border-border/40 px-4 py-2 text-sm text-cream">
              {ar ? "إغلاق" : "Close"}
            </button>
          </div>
        ) : (
          <div>
            <div className="text-xs text-cream/50 mb-2">
              {ar ? `سؤال ${quizIdx + 1} من ${lesson.quiz.length}` : `Question ${quizIdx + 1} of ${lesson.quiz.length}`}
            </div>
            <div className="text-cream font-semibold mb-4">{ar ? q.q_ar : q.q_en}</div>
            <div className="space-y-2">
              {(ar ? q.options_ar : q.options_en).map((opt, i) => {
                const isCorrect = picked !== null && review !== null && i === review.correctIndex;
                const isWrong = picked === i && review !== null && i !== review.correctIndex;
                return (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    disabled={picked !== null}
                    className={`w-full text-start rounded-lg border px-3 py-2 text-sm transition flex items-center justify-between ${
                      isCorrect
                        ? "border-green-500/60 bg-green-500/10 text-green-200"
                        : isWrong
                        ? "border-red-500/60 bg-red-500/10 text-red-200"
                        : "border-border/40 bg-navy-deep/40 text-cream hover:border-gold/40"
                    }`}
                  >
                    <span>{opt}</span>
                    {isCorrect && <CheckCircle2 className="h-4 w-4" />}
                    {isWrong && <XCircle className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
            {picked !== null && review && (
              <div className="mt-3 text-xs text-cream/70 rounded bg-card/60 p-2">{ar ? review.explain_ar : (review.explain_en ?? `Correct answer: ${q.options_en[review.correctIndex]}`)}</div>
            )}
            <div className="mt-4 flex justify-end">
              <button
                disabled={picked === null}
                onClick={next}
                className="rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50"
              >
                {quizIdx + 1 < lesson.quiz.length ? (ar ? "التالي" : "Next") : (ar ? "إنهاء" : "Finish")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================== CHEATS =========================== */

function CheatsTab({ ar, appFilter, catalogue }: { ar: boolean; appFilter: AppFilter; catalogue: OfficeCatalogue | null }) {
  const sheets = (catalogue?.cheats ?? []).filter((c) => appFilter === "all" || c.app === appFilter);
  return (
    <div className="grid md:grid-cols-3 gap-3">
      {sheets.map((s) => {
        const Icon = ICONS[s.app] ?? FileText;
        return (
          <div key={s.app} className="rounded-xl border border-border/40 bg-card/40 p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="rounded-lg bg-gold/10 p-2"><Icon className="h-5 w-5 text-gold" /></div>
              <div className="font-semibold text-cream">{APP_LABEL[s.app]}</div>
            </div>
            <ul className="space-y-2">
              {s.items.map((it, i) => (
                <li key={i} className="flex items-start justify-between gap-2 text-xs">
                  <kbd className="rounded bg-navy-deep border border-border/40 px-2 py-0.5 text-gold font-mono whitespace-nowrap">{it.keys}</kbd>
                  <span className="text-cream/80 text-end flex-1">{ar ? it.ar : it.en}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/* =========================== DRILLS (original) =========================== */

function DrillsTab({ ar, appFilter }: { ar: boolean; appFilter: AppFilter }) {
  const [exs, setExs] = useState<Ex[]>([]);
  const [subs, setSubs] = useState<Sub[]>([]);
  const [current, setCurrent] = useState<Ex | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = useServerFn(submitOfficeExercise);

  async function load() {
    const { data } = await supabase.from("office_exercises").select("*").order("sort_order");
    setExs((data ?? []) as Ex[]);
    const { data: s } = await supabase
      .from("office_submissions")
      .select("id, exercise_id, ai_score, ai_feedback, created_at")
      .order("created_at", { ascending: false });
    setSubs((s ?? []) as Sub[]);
  }
  useEffect(() => { load(); }, []);

  async function send() {
    if (!current || text.length < 20) { toast.error(ar ? "اكتب التسليم بتفصيل أكثر" : "Write your submission"); return; }
    setBusy(true);
    try {
      await submit({ data: { exerciseId: current.id, submission: text } });
      toast.success(ar ? "تم التقييم" : "Evaluated");
      setText(""); setCurrent(null); load();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  }

  const filtered = appFilter === "all" ? exs : exs.filter((e) => e.app === appFilter);

  return (
    <>
      <p className="text-xs text-cream/50 mb-3">
        {ar
          ? "بعد إتقان الدروس، طبّق ما تعلّمته في تدريب عملي وسيقيّمك المدير AI."
          : "After mastering lessons, apply skills in a hands-on drill graded by the AI manager."}
      </p>
      {filtered.length === 0 && (
        <div className="rounded-lg border border-border/30 bg-card/30 p-6 text-center text-cream/60 text-sm">
          {ar ? "لا توجد تدريبات حاليًا لهذا التطبيق." : "No drills yet for this app."}
        </div>
      )}
      <div className="grid lg:grid-cols-2 gap-3">
        {filtered.map((e) => {
          const Icon = ICONS[e.app] ?? FileText;
          const mySub = subs.find((s) => s.exercise_id === e.id);
          return (
            <div key={e.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-gold/10 p-2"><Icon className="h-5 w-5 text-gold" /></div>
                <div className="flex-1">
                  <div className="flex justify-between items-start gap-2">
                    <div className="font-semibold text-cream">{ar ? e.title_ar : e.title_en}</div>
                    <span className="text-xs rounded bg-card/60 px-2 py-0.5 text-cream/70">
                      {e.difficulty} · {e.estimated_minutes}m
                    </span>
                  </div>
                  <p className="text-sm text-cream/70 mt-1">{ar ? e.brief_ar : e.brief_en}</p>
                  {mySub && (
                    <div className="mt-2 rounded bg-card/60 p-2 text-xs">
                      <span className="text-gold font-display text-base me-2">
                        {Number(mySub.ai_score ?? 0).toFixed(0)}
                      </span>
                      <span className="text-cream/70">{mySub.ai_feedback}</span>
                    </div>
                  )}
                  <button
                    onClick={() => { setCurrent(e); setText(""); }}
                    className="mt-2 text-xs rounded border border-gold/40 px-3 py-1 text-gold hover:bg-gold/10"
                  >
                    {mySub ? (ar ? "إعادة المحاولة" : "Retry") : (ar ? "ابدأ" : "Start")}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {current && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setCurrent(null)}>
          <div className="bg-card rounded-xl border border-border/40 p-6 max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl text-cream mb-2">{ar ? current.title_ar : current.title_en}</h2>
            <p className="text-sm text-cream/70 mb-3">{ar ? current.brief_ar : current.brief_en}</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder={ar ? "صف حلك خطوة بخطوة..." : "Describe your solution step by step..."}
              className="w-full rounded bg-navy-deep border border-border/40 px-3 py-2 text-cream text-sm"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button onClick={() => setCurrent(null)} className="rounded border border-border/40 px-4 py-2 text-sm text-cream/70">
                {ar ? "إلغاء" : "Cancel"}
              </button>
              <button
                disabled={busy}
                onClick={send}
                className="inline-flex items-center gap-1.5 rounded bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {ar ? "إرسال للتقييم" : "Submit for AI review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
