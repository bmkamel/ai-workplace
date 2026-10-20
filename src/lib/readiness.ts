/** Career-readiness scoring. Pure, transparent weights — no invented data. */
import { FINAL_TASK_STATUSES, lessonPassed } from "@/lib/learning-rules";

export type ReadinessInput = {
  /** lessons: rows with score/total from academy_progress */
  lessons: { score: number; total: number }[];
  /** work tasks with their status */
  tasks: { status: string }[];
  certificates: number;
  hasCvAnalysis: boolean;
  competencyCount: number;
};

export type ReadinessBand = "start" | "building" | "ready";

export type ReadinessResult = {
  score: number; // 0-100
  band: ReadinessBand;
  parts: {
    assessment: number; // 0-20
    lessons: number; // 0-30
    tasks: number; // 0-30
    credentials: number; // 0-20
  };
  lessonsPassed: number;
  lessonsTotal: number;
  tasksDone: number;
  tasksTotal: number;
};

/** Weights: assessment 20, lessons 30, tasks 30, credentials 20. */
export function computeReadiness(input: ReadinessInput): ReadinessResult {
  const lessonsTotal = input.lessons.length;
  const lessonsPassed = input.lessons.filter(lessonPassed).length;
  const tasksTotal = input.tasks.length;
  const tasksDone = input.tasks.filter((t) => FINAL_TASK_STATUSES.includes(t.status)).length;

  const assessed = input.hasCvAnalysis || input.competencyCount > 0;
  const assessment = assessed ? 20 : 0;
  const lessons = lessonsTotal === 0 ? 0 : Math.round((lessonsPassed / lessonsTotal) * 30);
  const tasks = tasksTotal === 0 ? 0 : Math.round((tasksDone / tasksTotal) * 30);
  const credentials = Math.min(input.certificates, 2) * 10;

  const score = assessment + lessons + tasks + credentials;
  const band: ReadinessBand = score >= 70 ? "ready" : score >= 35 ? "building" : "start";
  return { score, band, parts: { assessment, lessons, tasks, credentials }, lessonsPassed, lessonsTotal, tasksDone, tasksTotal };
}
