import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { gradeQuiz } from "@/lib/learning-rules";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const LessonInput = z.object({ lesson_id: z.string().uuid() });

/** Returns learner-safe quiz fields through authenticated server code. */
export const getQuizQuestions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => LessonInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: quizzes, error } = await supabaseAdmin
      .from("academy_quizzes")
      .select("id, position, question_en, question_ar, options")
      .eq("lesson_id", data.lesson_id)
      .order("position");
    if (error) throw new Error("Could not load quiz");
    return (quizzes ?? []).map((q) => ({
      id: q.id,
      position: q.position,
      question_en: q.question_en,
      question_ar: q.question_ar,
      options: Array.isArray(q.options) ? q.options : [],
    }));
  });

const SubmitInput = z.object({
  lesson_id: z.string().uuid(),
  answers: z.array(z.number().int().nonnegative()).min(1).max(100),
});

/** Grades a lesson quiz on the server. Correct answers are never readable by learners directly. */
export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => SubmitInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
      review: list.map((q) => ({
        id: q.id,
        correct_index: q.correct_index,
        explanation_en: q.explanation_en,
        explanation_ar: q.explanation_ar,
      })),
    };
  });
