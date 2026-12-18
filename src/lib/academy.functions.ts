import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { gradeQuiz } from "@/lib/learning-rules";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SubmitInput = z.object({
  lesson_id: z.string().uuid(),
  answers: z.array(z.number().int().nonnegative()).min(1).max(100),
});

/** Lessons are served only to signed-in learners; no direct table read. */
export const getAcademyLessons = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ slug: z.string().min(1).max(64) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("academy_lessons")
      .select("id,order_idx,title_en,title_ar,content_en,content_ar,duration_min")
      .eq("academy_slug", data.slug).order("order_idx");
    if (error) throw new Error("Could not load lessons");
    return rows ?? [];
  });

/** Lesson index (ids/slugs only) for certificate eligibility. */
export const getAcademyLessonIndex = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("academy_lessons").select("id, academy_slug");
    if (error) throw new Error("Could not load lesson index");
    return rows ?? [];
  });

/** Safe quiz questions: answer keys/explanations never leave the server. */
export const getLessonQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ lesson_id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("academy_quizzes")
      .select("id, position, question_en, question_ar, options")
      .eq("lesson_id", data.lesson_id)
      .order("position");
    if (error) throw new Error("Could not load quiz");
    return rows ?? [];
  });

/** Grades a lesson quiz on the server. Correct answers are never readable by learners directly. */
export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => SubmitInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: lesson } = await supabaseAdmin
      .from("academy_lessons")
      .select("id")
      .eq("id", data.lesson_id)
      .maybeSingle();
    if (!lesson) throw new Error("Lesson not found");
    const { data: quizzes, error } = await supabaseAdmin
      .from("academy_quizzes")
      .select("id, position, correct_index, options, explanation_en, explanation_ar")
      .eq("lesson_id", data.lesson_id)
      .order("position");
    if (error) throw new Error("Could not grade quiz");

    const list = quizzes ?? [];
    const { score, total, passed } = gradeQuiz(list, data.answers);
    // academy_progress is server-write-only (RLS); scores come from the grader above.
    void supabase;
    const { error: saveError } = await supabaseAdmin.from("academy_progress").upsert(
      { user_id: userId, lesson_id: data.lesson_id, score, total },
      { onConflict: "user_id,lesson_id" },
    );
    if (saveError) throw new Error("Could not save quiz result");

    if (passed) {
      const { awardPointsOnce } = await import("@/lib/points.server");
      await awardPointsOnce(userId, 25, `academy.lesson.${data.lesson_id}.passed`, { lesson_id: data.lesson_id });
    }

    return {
      score,
      total,
      passed,
      // The answer key is revealed only after passing; otherwise only which picks were right.
      review: list.map((q, i) => ({
        id: q.id,
        correct_index: passed ? q.correct_index : q.correct_index === data.answers[i] ? q.correct_index : -1,
        explanation_en: passed ? q.explanation_en : null,
        explanation_ar: passed ? q.explanation_ar : null,
      })),
    };
  });
