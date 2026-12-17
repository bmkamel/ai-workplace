import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { BookOpen, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { submitCaseStudyAttempt } from "@/lib/thin-routes.functions";

export const Route = createFileRoute("/_authenticated/case-study")({
  head: () => ({ meta: [{ title: "دراسة الحالة — BMK" }] }),
  component: CaseStudyPage,
});

type Case = {
  id: string;
  case_date: string;
  title: string;
  scenario: string;
  industry: string | null;
  difficulty: string | null;
  questions: unknown;
  ifrs_topics: string[] | null;
};
type Result = {
  score: number;
  passed: boolean;
  answeredCount: number;
  questionCount: number;
  coveredTopics: string[];
  missedTopics: string[];
  feedback: { ar: string; en: string };
};
type Attempt = { challenge_key: string; score: number; passed: boolean; created_at: string };

function questionsOf(c: Case): string[] {
  return Array.isArray(c.questions)
    ? (c.questions as unknown[]).filter((q): q is string => typeof q === "string")
    : [];
}

function CaseStudyPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const submitFn = useServerFn(submitCaseStudyAttempt);
  const [cases, setCases] = useState<Case[]>([]);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase
        .from("daily_case_studies")
        .select("*")
        .order("case_date", { ascending: false })
        .limit(10);
      setCases((data ?? []) as Case[]);
      const { data: mine } = await supabase
        .from("mini_challenge_attempts")
        .select("challenge_key, score, passed, created_at")
        .eq("challenge_type", "case-study")
        .order("created_at", { ascending: false })
        .limit(50);
      setAttempts((mine ?? []) as Attempt[]);
    })();
  }, []);

  async function submit(c: Case) {
    const qs = questionsOf(c);
    const given = qs.map((_, i) => answers[c.id]?.[i] ?? "");
    if (given.every((a) => a.trim().length === 0)) {
      toast.error(ar ? "اكتب إجابتك أولاً قبل الإرسال." : "Write your answer before submitting.");
      return;
    }
    setBusy(c.id);
    try {
      const r = await submitFn({ data: { caseId: c.id, answers: given } });
      setResults((prev) => ({ ...prev, [c.id]: r }));
      setAttempts((prev) => [
        { challenge_key: `case-study:${c.id}`, score: r.score, passed: r.passed, created_at: new Date().toISOString() },
        ...prev,
      ]);
      toast.success(ar ? "حُفظت محاولتك في سجل الأدلة." : "Your attempt was saved to your evidence record.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <Sparkles className="h-6 w-6 text-gold" /> {ar ? "دراسة الحالة المحاسبية" : "Accounting Case Study"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "حالات محاسبية واقعية تُنشر عند إعدادها دون موعد ثابت مضمون. أجب عن كل سؤال، وسيقيّم مساعدك الذكي إجابتك فوراً بقواعد واضحة (الاكتمال وعمق التعليل وتغطية موضوعات المعايير)، وتُحفظ المحاولة في سجل أدلتك."
          : "Real-world accounting cases published as they are prepared, with no guaranteed fixed schedule. Answer every question and your smart assistant grades you instantly with a transparent rubric (completion, depth of reasoning, standards-topic coverage); the attempt is saved to your evidence record."}
      </p>

      {cases.length === 0 ? (
        <div className="border border-cream/10 rounded-lg p-8 text-center">
          <p className="text-cream/60 text-sm mb-3">
            {ar
              ? "لا توجد حالات منشورة حالياً. تابع مهامك المقيّمة من لوحة التحكم، وستظهر الحالات هنا فور نشرها."
              : "No cases are published yet. Keep up with your assessed tasks from the dashboard; cases will appear here as soon as they are published."}
          </p>
          <Link to="/dashboard" className="inline-block text-xs px-4 py-2 bg-gold text-navy rounded font-semibold">
            {ar ? "الذهاب إلى لوحة التحكم" : "Go to dashboard"}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {cases.map((c) => {
            const qs = questionsOf(c);
            const result = results[c.id];
            const mine = attempts.filter((a) => a.challenge_key === `case-study:${c.id}`);
            const best = mine.length ? Math.max(...mine.map((a) => a.score)) : null;
            return (
              <article key={c.id} className="border border-cream/10 rounded-lg p-5 bg-navy/30">
                <div className="flex items-center gap-2 text-[10px] font-mono text-cream/40">
                  <BookOpen className="h-3 w-3" /> {c.case_date} · {c.industry}
                  {c.difficulty ? ` · ${c.difficulty}` : ""}
                  {best !== null && (
                    <span className="text-gold">
                      {ar ? `أفضل نتيجة: ${best}/100 (${mine.length} محاولة)` : `Best: ${best}/100 (${mine.length} attempts)`}
                    </span>
                  )}
                </div>
                <h2 className="text-cream font-semibold mt-1">{c.title}</h2>
                <p className="text-cream/70 text-sm whitespace-pre-wrap mt-2 leading-relaxed">{c.scenario}</p>
                {c.ifrs_topics && c.ifrs_topics.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {c.ifrs_topics.map((t) => (
                      <span key={t} className="text-[10px] px-2 py-0.5 bg-gold/15 text-gold rounded">{t}</span>
                    ))}
                  </div>
                )}
                <div className="mt-4 space-y-4">
                  {qs.map((q, i) => (
                    <div key={i}>
                      <label className="text-cream/80 text-sm font-medium">
                        {i + 1}. {q}
                      </label>
                      <textarea
                        value={answers[c.id]?.[i] ?? ""}
                        onChange={(e) =>
                          setAnswers((prev) => {
                            const next = [...(prev[c.id] ?? [])];
                            next[i] = e.target.value;
                            return { ...prev, [c.id]: next };
                          })
                        }
                        rows={4}
                        placeholder={
                          ar
                            ? "اكتب إجابتك: المعالجة المحاسبية، والمعيار ذو الصلة، والأثر في القوائم المالية والإفصاح…"
                            : "Write your answer: the accounting treatment, the relevant standard, and the effect on the statements and disclosure…"
                        }
                        className="w-full mt-1 text-sm rounded-lg border border-cream/15 bg-background/60 text-cream p-3 placeholder:text-cream/30"
                      />
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => void submit(c)}
                  disabled={busy === c.id || qs.length === 0}
                  className="mt-4 text-xs px-4 py-2 bg-gold text-navy rounded font-semibold disabled:opacity-50"
                >
                  {busy === c.id
                    ? ar ? "جارٍ التقييم…" : "Grading…"
                    : ar ? "إرسال الإجابة للتقييم" : "Submit for grading"}
                </button>
                {result && (
                  <div className="mt-4 border border-gold/30 rounded-lg p-4 bg-gold/5">
                    <div className="text-sm text-cream font-semibold">
                      {ar ? "تقييم مساعدك الذكي" : "Your smart assistant's grading"}: {result.score}/100 —{" "}
                      {result.passed ? (ar ? "ناجح" : "Passed") : ar ? "يحتاج إلى استكمال" : "Needs completion"}
                    </div>
                    <p className="text-cream/70 text-sm mt-1">{ar ? result.feedback.ar : result.feedback.en}</p>
                    <p className="text-[11px] text-cream/50 mt-2">
                      {ar
                        ? `أجبت عن ${result.answeredCount} من ${result.questionCount} أسئلة إجابة مكتملة.`
                        : `You fully answered ${result.answeredCount} of ${result.questionCount} questions.`}
                      {result.missedTopics.length > 0 &&
                        (ar
                          ? ` موضوعات لم تُغطَّ بعد: ${result.missedTopics.join("، ")}.`
                          : ` Topics not yet covered: ${result.missedTopics.join(", ")}.`)}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
