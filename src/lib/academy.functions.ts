import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { gradeQuiz } from "@/lib/learning-rules";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const LessonInput = z.object({ lesson_id: z.string().uuid() });
const AdaptiveInput = z.object({ academy_slug: z.string().min(1) });

/** Picks the next lesson the learner should study, based on their progress within an academy. */
export const getAdaptiveQuiz = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => AdaptiveInput.parse(input))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: lessons } = await supabaseAdmin
      .from("academy_lessons")
      .select("id, order_idx, title_en, title_ar")
      .eq("academy_slug", data.academy_slug)
      .order("order_idx");

    if (!lessons?.length) return { next_lesson: null, completed: 0, total: 0 };

    const { data: progress } = await supabaseAdmin
      .from("academy_progress")
      .select("lesson_id, score, total")
      .eq("user_id", userId)
      .in("lesson_id", lessons.map((l) => l.id));

    const passedSet = new Set(
      (progress ?? []).filter((p) => p.total > 0 && p.score / p.total >= 0.7).map((p) => p.lesson_id),
    );

    const next = lessons.find((l) => !passedSet.has(l.id)) ?? null;
    return { next_lesson: next, completed: passedSet.size, total: lessons.length };
  });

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
