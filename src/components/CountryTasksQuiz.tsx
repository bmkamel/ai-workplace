import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { buildCountryRetentionPlan, getCountryTasks, gradeCountryTask } from "@/data/country-tasks";

const STORE_KEY = "bmk-country-tasks-v1";
type Done = Record<string, string>; // taskId -> ISO date first answered correctly

function readDone(): Done {
  try { return JSON.parse(localStorage.getItem(STORE_KEY) ?? "{}") as Done; } catch { return {}; }
}

/**
 * Assessed country tasks: numeric answer, deterministic check, feedback and
 * retry. Progress and review dates are kept on this device; the same tasks in
 * multiple-choice form save attempts to the learner's account via Challenges.
 */
export function CountryTasksQuiz({ countryCode, ar }: { countryCode: string; ar: boolean }) {
  const tasks = useMemo(() => getCountryTasks(countryCode), [countryCode]);
  const [done, setDone] = useState<Done>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, { correct: boolean; text: string } | undefined>>({});
  useEffect(() => { setDone(readDone()); setAnswers({}); setResults({}); }, [countryCode]);
  const L = (b: { ar: string; en: string }) => (ar ? b.ar : b.en);
  const today = new Date().toISOString().slice(0, 10);
  const plan = useMemo(() => buildCountryRetentionPlan(countryCode, done, today), [countryCode, done, today]);

  function check(taskId: string) {
    const raw = (answers[taskId] ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,\s]/g, "");
    const value = Number(raw);
    if (raw === "" || !Number.isFinite(value)) {
      setResults((r) => ({ ...r, [taskId]: { correct: false, text: ar ? "أدخل رقماً." : "Enter a number." } }));
      return;
    }
    const g = gradeCountryTask(taskId, value);
    if (!g) return;
    setResults((r) => ({
      ...r,
      [taskId]: g.correct
        ? { correct: true, text: L(g.explanation) }
        : { correct: false, text: ar ? "الإجابة غير صحيحة. راجع قسم الحزمة المرتبط بالمهمة ثم أعد المحاولة." : "Not correct. Review the related pack section, then retry." },
    }));
    if (g.correct && !done[taskId]) {
      const next = { ...done, [taskId]: today };
      setDone(next);
      try { localStorage.setItem(STORE_KEY, JSON.stringify(next)); } catch { /* private mode */ }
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
        {" · "}{ar ? "التقدم هنا محفوظ على هذا الجهاز." : "Progress here is kept on this device."}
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
                <button type="button" onClick={() => check(t.id)} className="rounded-lg border border-gold/50 bg-gold/15 px-3 py-1.5 text-xs text-gold">
                  {r && !r.correct ? (ar ? "أعد المحاولة" : "Retry") : (ar ? "تحقق" : "Check")}
                </button>
              </div>
              {r && <p role="status" className={`mt-2 text-xs leading-relaxed ${r.correct ? "text-emerald-300" : "text-amber-300"}`}>{r.correct ? (ar ? "صحيح — " : "Correct — ") : ""}{r.text}</p>}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-cream/60">
        {ar ? "لحفظ المحاولات في حسابك مع نقاط الخبرة، حُلّ المهام نفسها في " : "To save attempts to your account with XP, solve the same tasks in "}
        <Link to="/challenges" className="text-gold underline">{ar ? "التحديات" : "Challenges"}</Link>.
      </p>
    </section>
  );
}
