import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Gated training lessons are served only to signed-in learners. The lesson
 * bodies and quiz answer keys never ship in the client bundle: the catalogue
 * strips correct/explain, and grading happens here per answer.
 */
export type OfficeApp = "excel" | "word" | "powerpoint";
export type SafeQuizQ = { q_ar: string; q_en: string; options_ar: string[]; options_en: string[] };
export type SafeLesson = {
  id: string; app: OfficeApp; level: string; minutes: number;
  title_ar: string; title_en: string; objectives_ar: string[];
  body_ar: string; example_ar?: string; pitfalls_ar?: string[]; quiz: SafeQuizQ[];
};
export type OfficeCatalogue = {
  lessons: SafeLesson[];
  english: Record<string, { objectives?: string[]; body?: string; example?: string; pitfalls?: string[] }>;
  cheats: Array<{ app: OfficeApp; title_ar: string; items: Array<{ keys: string; ar: string; en: string }> }>;
  progress: Record<string, { bestScore: number; passed: boolean }>;
};

export const getOfficeCatalogue = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OfficeCatalogue> => {
    const { data: attempts } = await context.supabase
      .from("mini_challenge_attempts")
      .select("challenge_key, score, passed")
      .eq("user_id", context.userId)
      .like("challenge_key", "practice:microsoft:office-%");
    const progress: Record<string, { bestScore: number; passed: boolean }> = {};
    for (const a of attempts ?? []) {
      const id = String(a.challenge_key).replace("practice:microsoft:office-", "");
      const prev = progress[id];
      progress[id] = { bestScore: Math.max(prev?.bestScore ?? 0, Number(a.score ?? 0)), passed: !!(prev?.passed || a.passed) };
    }
    const { OFFICE_LESSONS, OFFICE_CHEATS } = await import("@/data/office-lessons");
    const { OFFICE_LESSONS_EN } = await import("@/data/office-lessons-en");
    return {
      lessons: OFFICE_LESSONS.map((l) => ({
        ...l,
        quiz: l.quiz.map(({ q_ar, q_en, options_ar, options_en }) => ({ q_ar, q_en, options_ar, options_en })),
      })),
      english: OFFICE_LESSONS_EN,
      cheats: OFFICE_CHEATS,
      progress,
    };
  });

export const gradeOfficeQuizAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ lessonId: z.string().min(1).max(64), index: z.number().int().min(0).max(50), picked: z.number().int().min(0).max(20) }).strict().parse(d),
  )
  .handler(async ({ data }) => {
    const { OFFICE_LESSONS } = await import("@/data/office-lessons");
    const lesson = OFFICE_LESSONS.find((l) => l.id === data.lessonId);
    const q = lesson?.quiz[data.index];
    if (!q) throw new Error("Question not found");
    return {
      correct: data.picked === q.correct,
      correctIndex: q.correct,
      explain_ar: q.explain_ar,
      explain_en: q.explain_en ?? null,
    };
  });

/** Whole-quiz submission graded and persisted server-side as practice
 * evidence (live defect: office progress stayed zero because per-answer
 * grading never saved anything). Client score is never trusted. */
export const submitOfficeLessonQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ lessonId: z.string().min(1).max(64), answers: z.array(z.number().int().min(0).max(20)).min(1).max(50) }).strict().parse(d),
  )
  .handler(async ({ data, context }) => {
    const { OFFICE_LESSONS } = await import("@/data/office-lessons");
    const lesson = OFFICE_LESSONS.find((l) => l.id === data.lessonId);
    if (!lesson || data.answers.length !== lesson.quiz.length) throw new Error("Lesson quiz mismatch");
    const correct = lesson.quiz.filter((q, i) => data.answers[i] === q.correct).length;
    const score = Math.round((correct / lesson.quiz.length) * 100);
    const passed = score >= 70;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("mini_challenge_attempts").insert({
      user_id: context.userId,
      challenge_key: `practice:microsoft:office-${lesson.id}`,
      challenge_type: "practice-microsoft",
      stage_key: "microsoft",
      score,
      max_score: 100,
      passed,
      strengths: [],
      weak_areas: [],
      feedback: `Office lesson quiz ${correct}/${lesson.quiz.length}`,
      payload: { title_ar: lesson.title_ar, title_en: lesson.title_en, source: "office-lesson-quiz" } as never,
    });
    if (error) throw error;
    return { correct, total: lesson.quiz.length, score, passed, saved: true as const };
  });
