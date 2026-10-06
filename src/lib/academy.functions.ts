import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SubmitInput = z.object({
  lesson_id: z.string().uuid(),
  answers: z.array(z.number().int()),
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
      .select("id, position, correct_index, explanation_en, explanation_ar")
      .eq("lesson_id", data.lesson_id)
      .order("position");
    if (error) throw new Error("Could not grade quiz");

    const list = quizzes ?? [];
    const total = list.length;
    let score = 0;
    list.forEach((q, i) => {
      if (data.answers[i] === q.correct_index) score++;
    });
    const passed = total > 0 && score / total >= 0.7;

    await supabase.from("academy_progress").upsert(
      { user_id: userId, lesson_id: data.lesson_id, score, total },
      { onConflict: "user_id,lesson_id" },
    );

    if (passed) {
      const { awardPoints } = await import("@/lib/points.server");
      await awardPoints(userId, 25, "Completed academy lesson");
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
