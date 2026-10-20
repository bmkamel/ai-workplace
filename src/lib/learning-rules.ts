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