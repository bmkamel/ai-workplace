import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getCountryTasksPublic, submitPracticeEvidence } from "@/lib/practice-evidence.functions";
import { useSubmissionId } from "@/components/use-submission-id";
import { supabase } from "@/integrations/supabase/client";

const STORE_KEY = "bmk-country-tasks-v1";
type Done = Record<string, string>; // taskId -> ISO date first answered correctly

function readDone(): Done {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}") as Done; } catch { return {}; }
}

/**
 * Assessed country tasks: numeric answer, deterministic check, feedback and
 * retry. Grading is server-side (IR-07): the answer is re-graded by
 * `submitPracticeEvidence`, which stores the attempt with its evidence
 * envelope in the learner's account — the browser never decides correctness
 * or a score. Solved state is loaded back from the account (cross-device),
 * with the local copy kept only as an offline cache for review dates. If
 * the server cannot be reached the attempt is reported unsaved, never
 * marked correct locally.
 */
export function CountryTasksQuiz({ countryCode, ar }: { countryCode: string; ar: boolean }) {
  const fetchTasks = useServerFn(getCountryTasksPublic);
  const { data: taskData } = useQuery({
    queryKey: ["country-tasks-public", countryCode],
    queryFn: () => fetchTasks({ data: { countryCode } }),
  });
  const tasks = taskData ?? [];
  const [done, setDone] = useState<Done>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, { correct: boolean; text: string } | undefined>>({});
  const [pending, setPending] = useState<string | null>(null);
  const saveEvidence = useServerFn(submitPracticeEvidence);
  const submission = useSubmissionId();

  useEffect(() => {
    setDone(readDone());
    setAnswers({});
    setResults({});
    // Cross-device continuity: passed country attempts from the account.
    let cancelled = false;
    supabase.from("mini_challenge_attempts")
      .select("challenge_key,created_at")
      .like("challenge_key", "practice:country:%")
      .eq("passed", true)
      .order("created_at", { ascending: true })
      .limit(500)
      .then(({ data }) => {
        if (cancelled || !data) return;
        setDone((prev) => {
          const next = { ...prev };
          for (const row of data) {
            const taskId = String(row.challenge_key).slice("practice:country:".length);
            if (!next[taskId]) next[taskId] = String(row.created_at).slice(0, 10);
          }
          try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
          return next;
        });
      });
    return () => { cancelled = true; };
  }, [countryCode]);

  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  const today = new Date().toISOString().slice(0, 10);
  const plan = useMemo(() => {
    const todayMs = Date.parse(today);
    const dueReviewTaskIds = tasks
      .filter((task) => {
        const completed = done[task.id];
        if (!completed) return false;
        const elapsed = Math.floor((todayMs - Date.parse(completed)) / 86_400_000);
        return task.reviewAfterDays.some((d) => elapsed >= d);
      })
      .map((task) => task.id);
    return { dueReviewTaskIds };
  }, [tasks, done, today]);

  async function check(taskId: string) {
    const raw = (answers[taskId] ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,\s]/g, "");
    const value = Number(raw);
    if (raw === "" || !Number.isFinite(value)) {
      setResults((r) => ({ ...r, [taskId]: { correct: false, text: ar ? "أدخل رقماً." : "Enter a number." } }));
      return;
    }
    setPending(taskId);
    try {
      const payload = { kind: "country" as const, taskId, answer: value };
      const graded = await saveEvidence({
        data: { ...payload, submissionId: submission.idFor(payload) },
      });
      submission.reset();
      setResults((r) => ({
        ...r,
        [taskId]: {
          correct: graded.passed,
          text: ar ? graded.feedbackAr || graded.feedback : graded.feedback,
        },
      }));
      if (graded.passed && !done[taskId]) {
        const next = { ...done, [taskId]: today };
        setDone(next);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
      }
    } catch {
      // No local verdict: an unrecorded attempt is not evidence.
      setResults((r) => ({
        ...r,
        [taskId]: {
          correct: false,
          text: ar
            ? "تعذر حفظ المحاولة في حسابك الآن، فلم تُسجل نتيجة. تحقق من الاتصال ثم أعد المحاولة."
            : "Your attempt could not be saved to your account, so no result was recorded. Check your connection and retry.",
        },
      }));
    } finally {
      setPending(null);
    }
  }

  if (!tasks.length) return null;
  const solved = tasks.filter((t) => done[t.id]).length;
  return (
    <section className="mt-4 rounded-2xl border border-border/50 bg-card/30 p-5 text-start" data-testid="country-tasks">
      <h3 className="font-display text-lg text-cream">{ar ? "مهام مُقيَّمة لهذه الدولة" : "Assessed tasks for this country"}</h3>
      <p className="mt-1 text-xs text-cream/60">
        {ar ? `أنجزت ${solved} من ${tasks.length}` : `${solved} of ${tasks.length} solved`}
        {plan.dueReviewTaskIds.length > 0 && (ar ? ` · ${plan.dueReviewTaskIds.length} للمراجعة اليوم` : ` · ${plan.dueReviewTaskIds.length} due for review today`)}
        {" · "}{ar ? "تُقيَّم المحاولات وتُحفظ في حسابك." : "Attempts are graded and saved to your account."}
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {tasks.map((t) => {
          const r = results[t.id];
          return (
            <div key={t.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
              <p className="text-sm font-semibold text-cream">{done[t.id] ? "✓ " : ""}{L(t.title)}{plan.dueReviewTaskIds.includes(t.id) ? (ar ? " — مراجعة" : " — review") : ""}</p>
              <p className="mt-1 text-xs text-cream/75 leading-relaxed">{L(t.scenario)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <input dir="ltr" inputMode="decimal" aria-label={`${L(t.title)} — ${L(t.unit)}`} value={answers[t.id] ?? ""}
                  onChange={(e) => setAnswers((a) => ({ ...a, [t.id]: e.target.value }))}
                  className="w-36 rounded-lg border border-border/40 bg-card/40 px-3 py-1.5 text-sm text-cream" />
                <span className="text-xs text-cream/60">{L(t.unit)}</span>
                <button type="button" disabled={pending === t.id} onClick={() => void check(t.id)} className="rounded-lg border border-gold/50 bg-gold/15 px-3 py-1.5 text-xs text-gold disabled:opacity-50">
                  {pending === t.id
                    ? (ar ? "جارٍ التقييم…" : "Grading…")
                    : r && !r.correct ? (ar ? "أعد المحاولة" : "Retry") : (ar ? "تحقق" : "Check")}
                </button>
              </div>
              {r && <p role="status" className={`mt-2 text-xs leading-relaxed ${r.correct ? "text-emerald-300" : "text-amber-300"}`}>{r.correct ? (ar ? "صحيح — " : "Correct — ") : ""}{r.text}</p>}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-cream/60">
        {ar ? "يمكنك أيضاً حل المهام نفسها بصيغة اختيار من متعدد مع نقاط الخبرة في " : "You can also solve the same tasks in multiple-choice form with XP in "}
        <Link to="/challenges" className="text-gold underline">{ar ? "التحديات" : "Challenges"}</Link>.
      </p>
    </section>
  );
}
