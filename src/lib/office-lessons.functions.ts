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
};

export const getOfficeCatalogue = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<OfficeCatalogue> => {
    const { OFFICE_LESSONS, OFFICE_CHEATS } = await import("@/data/office-lessons");
    const { OFFICE_LESSONS_EN } = await import("@/data/office-lessons-en");
    return {
      lessons: OFFICE_LESSONS.map((l) => ({
        ...l,
        quiz: l.quiz.map(({ q_ar, q_en, options_ar, options_en }) => ({ q_ar, q_en, options_ar, options_en })),
      })),
      english: OFFICE_LESSONS_EN,
      cheats: OFFICE_CHEATS,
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
