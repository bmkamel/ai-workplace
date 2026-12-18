import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { JOURNEY_QUESTS } from "@/data/journey-quests";
import { POLICIES } from "@/data/company-policies";
import { isClaimableDay, scenarioAnswerIsCorrect, stageComplete } from "@/lib/quest-rules";

/**
 * Server-side reward catalog. The client never decides how many XP it
 * receives — the server derives both the amount and the deduplication
 * reason from a fixed table keyed on `kind` + identifiers.
 */
const DAILY_TASK_XP: Record<string, number> = {
  open_dashboard: 20,
  read_policy: 30,
  mini_challenge: 50,
  workspace_task: 60,
};
const DAILY_BONUS_XP = 100;
const POLICY_SCENARIO_XP = 25;
const ONBOARDING_COMPLETE_XP = 100;

const awardSchema = z.object({
  kind: z.enum([
    "journey_task",
    "journey_bonus",
    "daily_task",
    "daily_bonus",
    "policy_scenario",
    "onboarding_complete",
  ]),
  stageKey: z.string().min(1).max(64).optional(),
  taskKey: z.string().min(1).max(64).optional(),
  dayKey: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  policySlug: z.string().min(1).max(80).optional(),
  scenarioKey: z.string().min(1).max(80).optional(),
  /** The answer the learner picked; the server checks it against the scenario. */
  answerKey: z.string().min(1).max(80).optional(),
});

type AwardInput = z.infer<typeof awardSchema>;

function resolve(
  data: AwardInput,
  userId: string,
): { amount: number; reason: string; metadata: Record<string, unknown> } | null {
  switch (data.kind) {
    case "journey_task": {
      if (!data.stageKey || !data.taskKey) return null;
      const stage = JOURNEY_QUESTS.find((s) => s.key === data.stageKey);
      const task = stage?.tasks.find((t) => t.key === data.taskKey);
      if (!stage || !task) return null;
      return {
        amount: task.xp,
        reason: `u:${userId}:journey:${stage.key}:${task.key}`,
        metadata: { source: "journey_task", stage: stage.key, task: task.key },
      };
    }
    case "journey_bonus": {
      if (!data.stageKey) return null;
      const stage = JOURNEY_QUESTS.find((s) => s.key === data.stageKey);
      if (!stage) return null;
      return {
        amount: stage.bonusXp,
        reason: `u:${userId}:journey:${stage.key}:bonus`,
        metadata: { source: "journey_bonus", stage: stage.key },
      };
    }
    case "daily_task": {
      if (!data.taskKey || !data.dayKey) return null;
      const xp = DAILY_TASK_XP[data.taskKey];
      if (!xp) return null;
      return {
        amount: xp,
        reason: `u:${userId}:daily:${data.dayKey}:${data.taskKey}`,
        metadata: { source: "daily_task", day: data.dayKey, task: data.taskKey },
      };
    }
    case "daily_bonus": {
      if (!data.dayKey) return null;
      return {
        amount: DAILY_BONUS_XP,
        reason: `u:${userId}:daily:${data.dayKey}:bonus`,
        metadata: { source: "daily_bonus", day: data.dayKey },
      };
    }
    case "policy_scenario": {
      if (!data.policySlug || !data.scenarioKey) return null;
      return {
        amount: POLICY_SCENARIO_XP,
        reason: `u:${userId}:policy:${data.policySlug}:${data.scenarioKey}`,
        metadata: { source: "policy_scenario", policy: data.policySlug, scenario: data.scenarioKey },
      };
    }
    case "onboarding_complete": {
      return {
        amount: ONBOARDING_COMPLETE_XP,
        reason: `u:${userId}:onboarding:completed`,
        metadata: { source: "onboarding_complete" },
      };
    }
  }
}

/**
 * Awards XP for a journey quest. Amount and deduplication reason are
 * derived server-side from a fixed catalog so the client cannot inflate
 * its score. Idempotent per (user, reason): same reason will not award
 * twice.
 */
export const awardQuestXP = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => awardSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const resolved = resolve(data, userId);
    if (!resolved) {
      return { awarded: false, alreadyAwarded: false, amount: 0 };
    }

    // A reward is paid only when the work behind it is on record for this learner.
    const refused = { awarded: false, alreadyAwarded: false, amount: 0 };
    const { supabase } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    if (data.kind === "journey_task" || data.kind === "journey_bonus") {
      const stage = JOURNEY_QUESTS.find((s) => s.key === data.stageKey);
      if (!stage) return refused;
      const { data: rows, error: progressError } = await supabase
        .from("journey_quest_progress")
        .select("task_key")
        .eq("user_id", userId)
        .eq("stage_key", stage.key);
      if (progressError) throw new Error(progressError.message);
      const done = (rows ?? []).map((r) => r.task_key);
      if (data.kind === "journey_task" && !done.includes(data.taskKey ?? "")) return refused;
      if (data.kind === "journey_bonus" && !stageComplete(stage.tasks.map((t) => t.key), done)) return refused;
    }

    if (data.kind === "daily_task" || data.kind === "daily_bonus") {
      if (!data.dayKey || !isClaimableDay(data.dayKey)) return refused;
      if (data.kind === "daily_bonus") {
        const reasons = Object.keys(DAILY_TASK_XP).map((k) => `u:${userId}:daily:${data.dayKey}:${k}`);
        const { data: paid } = await supabaseAdmin
          .from("points_ledger")
          .select("reason")
          .eq("user_id", userId)
          .in("reason", reasons);
        if (new Set((paid ?? []).map((r) => r.reason)).size !== reasons.length) return refused;
      }
    }

    if (data.kind === "policy_scenario" && !scenarioAnswerIsCorrect(POLICIES, data.policySlug, data.scenarioKey, data.answerKey)) {
      return refused;
    }

    if (data.kind === "onboarding_complete") {
      const { data: ob } = await supabase
        .from("user_onboarding")
        .select("completed")
        .eq("user_id", userId)
        .maybeSingle();
      if (!ob?.completed) return refused;
    }

    const { data: existing } = await supabaseAdmin
      .from("points_ledger")
      .select("id")
      .eq("user_id", userId)
      .eq("reason", resolved.reason)
      .limit(1);

    if (existing && existing.length > 0) {
      return { awarded: false, alreadyAwarded: true, amount: 0 };
    }

    const { error } = await supabaseAdmin.from("points_ledger").insert({
      user_id: userId,
      delta: resolved.amount,
      reason: resolved.reason,
      metadata: resolved.metadata as never,
    });
    if (error) throw new Error(error.message);

    return { awarded: true, alreadyAwarded: false, amount: resolved.amount };
  });
