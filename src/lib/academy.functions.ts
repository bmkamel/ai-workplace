import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SubmitInput = z.object({
  lesson_id: z.string().uuid(),
  answers: z.array(z.number().int()),
});

export const submitQuiz = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => SubmitInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: quizzes, error } = await supabase
      .from("academy_quizzes")
      .select("id, position, correct_index")
      .eq("lesson_id", data.lesson_id)
      .order("position");
    if (error) throw new Error(error.message);

    const total = (quizzes ?? []).length;
    let score = 0;
    (quizzes ?? []).forEach((q, i) => {
      if (data.answers[i] === q.correct_index) score++;
    });

    const passed = total > 0 && score / total >= 0.7;

    await supabase.from("academy_progress").upsert(
      {
        user_id: userId,
        lesson_id: data.lesson_id,
        score,
        total,
      },
      { onConflict: "user_id,lesson_id" },
    );

    if (passed) {
      await supabase.from("points_ledger").insert({
        user_id: userId,
        delta: 25,
        reason: "Completed academy lesson",
      });
    }

    return { score, total, passed };
  });
