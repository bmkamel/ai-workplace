import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const awardSchema = z.object({
  stageKey: z.string().min(1),
  amount: z.number().int().positive().max(10000),
  reason: z.string().min(1).max(200),
});

/**
 * Awards XP for a journey quest. Uses the service role to insert into
 * points_ledger (which has no public INSERT policy) and is idempotent per
 * (user, reason): the same reason will not award twice.
 */
export const awardQuestXP = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => awardSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Idempotency check: same reason already credited?
    const { data: existing } = await supabaseAdmin
      .from("points_ledger")
      .select("id")
      .eq("user_id", userId)
      .eq("reason", data.reason)
      .limit(1);

    if (existing && existing.length > 0) {
      return { awarded: false, alreadyAwarded: true };
    }

    const { error } = await supabaseAdmin.from("points_ledger").insert({
      user_id: userId,
      delta: data.amount,
      reason: data.reason,
      metadata: { stage: data.stageKey, source: "journey_quest" },
    });
    if (error) throw new Error(error.message);

    return { awarded: true, amount: data.amount };
  });
