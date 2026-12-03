import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, BookOpen, Clock, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { submitQuiz } from "@/lib/academy.functions";
import { toast } from "sonner";
import { TTSReader } from "@/components/tts/TTSReader";

export const Route = createFileRoute("/_authenticated/academy/$slug")({
  head: () => ({ meta: [{ title: "أكاديمية BMK" }] }),
  component: AcademyPage,
});

type Lesson = { id: string; order_idx: number; title_en: string; title_ar: string; content_en: string; content_ar: string; duration_min: number };
type Quiz = { id: string; position: number; question_en: string; question_ar: string; options: string[]; correct_index: number; explanation_en: string | null; explanation_ar: string | null };
type Progress = { lesson_id: string; score: number; total: number };

function AcademyPage() {
  const { slug } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const submit = useServerFn(submitQuiz);

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<Map<string, Progress>>(new Map());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  const t = ar
    ? { back: "← العودة", lessons: "الدروس", lessonCount: "درس", min: "دقيقة", start: "ابدأ الدرس", quiz: "اختبار قصير", check: "تحقق من إجاباتي", retry: "إعادة المحاولة", continue: "متابعة", passed: "نجاح! +25 نقطة", failed: "حاول مجدداً", scoreLbl: "النتيجة", completed: "مكتمل" }
    : { back: "← Back", lessons: "Lessons", lessonCount: "lessons", min: "min", start: "Start lesson", quiz: "Quick quiz", check: "Check answers", retry: "Retry", continue: "Continue", passed: "Passed! +25 points", failed: "Try again", scoreLbl: "Score", completed: "Completed" };

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const [{ data: l }, { data: p }] = await Promise.all([
        supabase.from("academy_lessons").select("id,order_idx,title_en,title_ar,content_en,content_ar,duration_min").eq("academy_slug", slug).order("order_idx"),
        u.user ? supabase.from("academy_progress").select("lesson_id,score,total").eq("user_id", u.user.id) : Promise.resolve({ data: [] }),
      ]);
      setLessons((l ?? []) as Lesson[]);
      const map = new Map<string, Progress>();
      (p ?? []).forEach((x: Progress) => map.set(x.lesson_id, x));
      setProgress(map);
      setLoading(false);
    })();
  }, [slug]);

  async function openLesson(id: string) {
    setActiveId(id);
    setResult(null);
    const { data } = await supabase.from("academy_quizzes").select("id,position,question_en,question_ar,options").eq("lesson_id", id).order("position");
    const qs: Quiz[] = ((data ?? []) as Array<{ id: string; position: number; question_en: string; question_ar: string; options: unknown }>).map((q) => ({ ...q, options: Array.isArray(q.options) ? (q.options as string[]) : [], correct_index: -1, explanation_en: null, explanation_ar: null }));
    setQuizzes(qs);
    setAnswers(new Array(qs.length).fill(-1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function check() {
    if (!activeId) return;
    if (answers.some((a) => a === -1)) { toast.error(ar ? "أجب على كل الأسئلة" : "Answer all questions"); return; }
    try {
      const r = await submit({ data: { lesson_id: activeId, answers } });
      const byId = new Map(r.review.map((x) => [x.id, x]));
      setQuizzes((qs) => qs.map((q) => { const rv = byId.get(q.id); return rv ? { ...q, ...rv } : q; }));
      setResult({ score: r.score, total: r.total, passed: r.passed });
      if (r.passed) {
        toast.success(t.passed);
        setProgress((p) => new Map(p).set(activeId, { lesson_id: activeId, score: r.score, total: r.total }));
      } else toast.error(t.failed);
    } catch { toast.error(ar ? "تعذر تصحيح الاختبار" : "Could not grade the quiz"); }
  }

  const activeLesson = lessons.find((l) => l.id === activeId);
  const academyTitle = slug === "ifrs" ? (ar ? "أكاديمية IFRS" : "IFRS Academy") : slug === "ipsas" ? (ar ? "أكاديمية IPSAS" : "IPSAS Academy") : slug;

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-12 text-cream/60">…</div>;

  return (
    <div className="mx-auto max-w-5xl px-4 lg:px-8 py-10">
      <button onClick={() => activeLesson ? setActiveId(null) : navigate({ to: "/dashboard" })} className="text-sm text-cream/60 hover:text-gold mb-3">{t.back}</button>
      <h1 className="font-display text-3xl font-bold text-cream mb-2">{academyTitle}</h1>
      <p className="text-cream/60 text-sm mb-6">{lessons.length} {t.lessonCount}</p>

      {!activeLesson ? (
        <div className="grid gap-3">
          {lessons.map((l) => {
            const done = progress.get(l.id);
            return (
              <button key={l.id} onClick={() => openLesson(l.id)} className="text-start rounded-xl border border-border/40 bg-card/40 p-5 hover:border-gold transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-xs text-gold mb-1"><BookOpen className="h-3.5 w-3.5" /> {ar ? "الدرس" : "Lesson"} {l.order_idx}</div>
                    <h3 className="font-display text-lg font-semibold text-cream">{ar ? l.title_ar : l.title_en}</h3>
                    <p className="text-xs text-cream/60 mt-1 inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {l.duration_min} {t.min}</p>
                  </div>
                  {done && <span className="inline-flex items-center gap-1 text-xs rounded-full bg-green-500/15 text-green-300 px-2 py-1"><CheckCircle2 className="h-3.5 w-3.5" /> {done.score}/{done.total}</span>}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <article className="space-y-6">
          <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-navy-deep to-background p-6">
            <div className="flex items-start justify-between gap-3 mb-3">
              <h2 className="font-display text-2xl font-bold text-cream">{ar ? activeLesson.title_ar : activeLesson.title_en}</h2>
              <TTSReader
                variant="inline"
                language={ar ? "ar" : "en"}
                text={`${ar ? activeLesson.title_ar : activeLesson.title_en}. ${ar ? activeLesson.content_ar : activeLesson.content_en}`}
                label={ar ? "استمع للدرس" : "Listen to lesson"}
              />
            </div>
            <p className="text-cream/85 leading-relaxed whitespace-pre-line">{ar ? activeLesson.content_ar : activeLesson.content_en}</p>
          </div>

          {quizzes.length > 0 && (
            <div className="rounded-2xl border border-border/40 bg-card/40 p-6">
              <div className="flex items-center gap-2 text-gold mb-4"><Award className="h-5 w-5" /><h3 className="font-display text-lg font-semibold text-cream">{t.quiz}</h3></div>
              <ol className="space-y-5">
                {quizzes.map((q, qi) => (
                  <li key={q.id}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold text-cream">{qi + 1}. {ar ? q.question_ar : q.question_en}</p>
                      <TTSReader
                        text={`${ar ? q.question_ar : q.question_en}. ${q.options.map((o, i) => `${i + 1}: ${o}`).join(". ")}`}
                        language={ar ? "ar" : "en"}
                      />
                    </div>
                    <div className="grid gap-2">
                      {q.options.map((opt, oi) => {
                        const picked = answers[qi] === oi;
                        const showCorrect = result && oi === q.correct_index;
                        const showWrong = result && picked && oi !== q.correct_index;
                        return (
                          <label key={oi} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer transition-colors ${showCorrect ? "border-green-500/60 bg-green-500/10 text-green-200" : showWrong ? "border-red-500/60 bg-red-500/10 text-red-200" : picked ? "border-gold bg-gold/10 text-cream" : "border-border/40 text-cream/80 hover:border-cream/40"}`}>
                            <input type="radio" name={`q-${q.id}`} checked={picked} onChange={() => { if (!result) { const a = [...answers]; a[qi] = oi; setAnswers(a); } }} className="accent-gold" />
                            <span>{opt}</span>
                            {showCorrect && <CheckCircle2 className="h-4 w-4 ms-auto" />}
                            {showWrong && <XCircle className="h-4 w-4 ms-auto" />}
                          </label>
                        );
                      })}
                    </div>
                    {result && (ar ? q.explanation_ar : q.explanation_en) && (
                      <p className="mt-2 text-xs text-cream/70">{ar ? q.explanation_ar : q.explanation_en}</p>
                    )}
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex items-center justify-between gap-3">
                {result ? (
                  <>
                    <span className="text-sm text-cream/80">{t.scoreLbl}: <strong className="text-gold">{result.score}/{result.total}</strong></span>
                    <div className="flex gap-2">
                      <button onClick={() => { setResult(null); setAnswers(new Array(quizzes.length).fill(-1)); }} className="rounded-md border border-border/40 px-4 py-2 text-sm text-cream/80 hover:border-gold hover:text-gold">{t.retry}</button>
                      <button onClick={() => setActiveId(null)} className="rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{t.continue}</button>
                    </div>
                  </>
                ) : (
                  <button onClick={check} className="rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft ms-auto">{t.check}</button>
                )}
              </div>
            </div>
          )}
        </article>
      )}

      {!activeLesson && lessons.length > 0 && lessons.every((l) => progress.get(l.id)) && (
        <div className="mt-8 rounded-2xl border border-gold bg-gold/10 p-5 text-center">
          <p className="text-cream font-semibold mb-3">{ar ? "أكملت كل دروس الأكاديمية!" : "You completed all academy lessons!"}</p>
          <Link to="/certificates" className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft">
            <Award className="h-4 w-4" /> {ar ? "اطلب شهادة الإتمام" : "Get completion certificate"}
          </Link>
        </div>
      )}
    </div>
  );
}
