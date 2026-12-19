/** Shared, client-safe rules. Enrollment alone never counts as a passed lesson. */
export function lessonPassed(row: { score: number; total: number }): boolean {
  return row.total > 0 && row.score / row.total >= 0.7;
}

export const FINAL_TASK_STATUSES = ["completed", "reviewed", "approved"];
export const OPEN_TASK_STATUSES = ["pending", "in_progress", "assigned", "todo"];

export function gradeQuiz(questions: { correct_index: number; options: unknown }[], answers: number[]) {
  if (!questions.length || answers.length !== questions.length) throw new Error("Answer every quiz question");
  questions.forEach((q, i) => {
    if (!Array.isArray(q.options) || !Number.isInteger(answers[i]) || answers[i] < 0 || answers[i] >= q.options.length) {
      throw new Error("Invalid answer choice");
    }
  });
  const score = questions.filter((q, i) => q.correct_index === answers[i]).length;
  const total = questions.length;
  return { score, total, passed: lessonPassed({ score, total }) };
}

export function nextLearnerStep(input: { onboarded: boolean; assessed: boolean; hasPlan: boolean; hasTask: boolean; tasksDone: number; lessonsPassed: number }) {
  if (!input.onboarded) return "onboarding";
  if (!input.assessed) return "assessment";
  if (input.hasTask) return "task";
  if (!input.hasPlan) return "plan";
  if (!input.tasksDone || !input.lessonsPassed) return "practice";
  return "portfolio";
}
/** Dashboard top stats must agree with the journey checklist/transcript:
 * completed tasks = distinct valid checklist tasks (stored + evidence-derived),
 * passed lessons = academy passes + distinct passed practice-evidence items. */
export function countJourneyChecklist(
  stages: { key: string; tasks: { key: string }[] }[],
  stored: { stage_key: string; task_key: string }[],
  derived: Record<string, string[]>,
): number {
  const valid = new Map(stages.map((s) => [s.key, new Set(s.tasks.map((t) => t.key))]));
  const done = new Set<string>();
  for (const r of stored) if (valid.get(r.stage_key)?.has(r.task_key)) done.add(`${r.stage_key}:${r.task_key}`);
  for (const [stage, tasks] of Object.entries(derived))
    for (const t of tasks) if (valid.get(stage)?.has(t)) done.add(`${stage}:${t}`);
  return done.size;
}
export function countPassedLessons(
  academy: { score: number; total: number }[],
  practice: { challenge_key: string; passed: boolean }[],
): number {
  const items = new Set(practice.filter((r) => r.passed && r.challenge_key.startsWith("practice:")).map((r) => r.challenge_key));
  return academy.filter(lessonPassed).length + items.size;
}
