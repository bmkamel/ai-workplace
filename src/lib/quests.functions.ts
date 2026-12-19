import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { JOURNEY_QUESTS } from "@/data/journey-quests";
import { AUTHORITY_MATRIX, POLICIES, SOD_MATRIX, getPolicyBySlug, type Policy } from "@/data/company-policies";
import { dailyTaskIsVerifiable, isClaimableDay, proofInClaimWindow, scenarioAnswerIsCorrect } from "@/lib/quest-rules";
import { POINTS_SYSTEM_ENABLED } from "@/lib/feature-flags";

/**
 * Server-side reward catalog. The client never decides how many XP it
 * receives — the server derives both the amount and the deduplication
 * reason from a fixed table keyed on `kind` + identifiers.
 */
// Only server-provable work earns XP (see quest-rules). Dashboard visits,
// policy reads and workspace tasks are self-attested / client-writable
// records, so paying for them would mint free points on request.
const DAILY_TASK_XP: Record<string, number> = {
  mini_challenge: 50,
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

/** Public policy: scenario answer keys/explanations stay server-side. */
export type PublicPolicy = Omit<Policy, "scenarios"> & {
  scenarios: Array<Omit<Policy["scenarios"][number], "correctKey" | "explanationAr" | "explanationEn">>;
};

function toPublicPolicy(policy: Policy): PublicPolicy {
  return {
    ...policy,
    scenarios: policy.scenarios.map(({ correctKey: _k, explanationAr: _a, explanationEn: _e, ...s }) => s),
  };
}

export const getPoliciesPublic = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<PublicPolicy[]> => POLICIES.map(toPublicPolicy));

export const getPolicyPublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ slug: z.string().min(1).max(80) }).parse(d))
  .handler(async ({ data }) => {
    const policy = getPolicyBySlug(data.slug);
    if (!policy) return null;
    return {
      policy: toPublicPolicy(policy),
      authorityMatrix: AUTHORITY_MATRIX,
      sodMatrix: SOD_MATRIX,
    };
  });

/** Grade one policy scenario server-side; the key is revealed only after answering. */
export const gradePolicyScenario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({
      policySlug: z.string().min(1).max(80),
      scenarioKey: z.string().min(1).max(80),
      answerKey: z.string().min(1).max(80),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const scenario = getPolicyBySlug(data.policySlug)?.scenarios.find((s) => s.key === data.scenarioKey);
    if (!scenario) return null;
    return {
      correct: scenario.correctKey === data.answerKey,
      correctKey: scenario.correctKey,
      explanationAr: scenario.explanationAr,
      explanationEn: scenario.explanationEn,
    };
  });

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
    // The points system is disabled by product decision; this endpoint must
    // honour the same flag as points.server instead of minting directly.
    if (!POINTS_SYSTEM_ENABLED) return refused;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Journey checklists and onboarding completion are client-writable
    // records (own-row ALL policies, verified live 2026-12-18): a learner
    // can insert every progress row / set completed=true through PostgREST
    // without doing the work. No XP until each task has server-verified
    // evidence; the checklist itself still records progress in the UI.
    if (data.kind === "journey_task" || data.kind === "journey_bonus" || data.kind === "onboarding_complete") {
      return refused;
    }

    if (data.kind === "daily_task" || data.kind === "daily_bonus") {
      if (!data.dayKey || !isClaimableDay(data.dayKey)) return refused;
      if (data.kind === "daily_task") {
        if (!dailyTaskIsVerifiable(data.taskKey)) return refused;
        // Proof: a passed mini-challenge attempt the server graded and
        // wrote itself (attempts are not client-writable), in the window.
        const { data: attempts } = await supabaseAdmin
          .from("mini_challenge_attempts")
          .select("created_at, challenge_type")
          .eq("user_id", userId)
          .eq("passed", true)
          .order("created_at", { ascending: false })
          .limit(20);
        const proven = (attempts ?? []).some(
          (a) =>
            ["mcq", "journal", "interview"].includes(a.challenge_type) &&
            proofInClaimWindow(data.dayKey!, a.created_at),
        );
        if (!proven) return refused;
      }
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

/** Journey checklist writes are server-only: stage/task must exist in the
 * fixed catalog; the row is self-attested progress, never XP evidence. */
export const setJourneyQuestProgress = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    stageKey: z.string().min(1).max(64),
    taskKey: z.string().min(1).max(64),
    completed: z.boolean(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const stage = JOURNEY_QUESTS.find((s) => s.key === data.stageKey);
    if (!stage?.tasks.some((t) => t.key === data.taskKey)) throw new Error("Unknown journey task");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (data.completed) {
      const { error } = await supabaseAdmin.from("journey_quest_progress")
        .upsert({ user_id: context.userId, stage_key: data.stageKey, task_key: data.taskKey },
          { onConflict: "user_id,stage_key,task_key" });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabaseAdmin.from("journey_quest_progress").delete()
        .eq("user_id", context.userId).eq("stage_key", data.stageKey).eq("task_key", data.taskKey);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });
