/**
 * AI allowance status shown to learners. Pure rules, no network.
 * Honest by construction: "limit" is the daily limit the server really
 * enforces; the per-plan credit model (ai-quota.ts) is shown as the planned
 * allowance and is not charged or enforced while subscriptions are off.
 */
import { planFor, type AiTier } from "@/lib/ai-quota";

export type AiQuotaSurface = "assistant" | "manager" | "interview" | "cv" | "task_explainer" | "other";
export const AI_QUOTA_SURFACES: AiQuotaSurface[] = ["assistant", "manager", "interview", "cv", "task_explainer", "other"];
export const AI_QUOTA_SURFACE_LABELS: Record<AiQuotaSurface, { ar: string; en: string }> = {
  assistant: { ar: "المساعد", en: "Assistant" },
  manager: { ar: "المدير والزملاء", en: "Manager & colleagues" },
  interview: { ar: "المقابلات", en: "Interviews" },
  cv: { ar: "السيرة الذاتية", en: "CV" },
  task_explainer: { ar: "شرح المهام", en: "Task explanations" },
  other: { ar: "أخرى", en: "Other" },
};

/** Map a logged AI call to the surface it belongs to. */
export function surfaceForCall(agentCode: string | null, operation: string | null): AiQuotaSurface {
  const a = (agentCode ?? "").toLowerCase();
  const o = (operation ?? "").toLowerCase();
  if (a === "interview" || o.startsWith("interview")) return "interview";
  if (a === "cv" || a === "cv_writer" || o.startsWith("cv")) return "cv";
  if (a === "task_explainer" || o.includes("explain")) return "task_explainer";
  if (a === "manager" || o.startsWith("workforce") || o.startsWith("manager")) return "manager";
  if (a === "assistant" || o.startsWith("assistant")) return "assistant";
  return "other";
}

export type AiQuotaStatus = {
  tier: AiTier;
  /** Daily limit the server enforces today. */
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  usedThisMonth: number;
  /** Planned monthly allowance for the tier — informational until subscriptions launch. */
  plannedMonthlyCredits: number;
  planEnforced: boolean;
  limitReached: boolean;
  bySurface: Record<AiQuotaSurface, number>;
};

export function buildAiQuotaStatus(input: {
  tier: AiTier; dailyLimit: number; usedToday: number; usedThisMonth: number;
  calls: { agent_code: string | null; operation: string | null }[]; planEnforced: boolean;
}): AiQuotaStatus {
  const usedToday = Math.max(0, Math.floor(input.usedToday));
  const bySurface = Object.fromEntries(AI_QUOTA_SURFACES.map((s) => [s, 0])) as Record<AiQuotaSurface, number>;
  for (const c of input.calls) bySurface[surfaceForCall(c.agent_code, c.operation)] += 1;
  const remainingToday = Math.max(0, input.dailyLimit - usedToday);
  return {
    tier: input.tier, dailyLimit: input.dailyLimit, usedToday, remainingToday,
    usedThisMonth: Math.max(usedToday, Math.floor(input.usedThisMonth)),
    plannedMonthlyCredits: planFor(input.tier).monthlyCredits,
    planEnforced: input.planEnforced, limitReached: remainingToday === 0, bySurface,
  };
}

/** The gateway's limit error, recognised without parsing provider details. */
export function isDailyLimitError(message: string | null | undefined): boolean {
  return /daily ai limit reached/i.test(message ?? "");
}
