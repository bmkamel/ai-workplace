/**
 * Pure AI usage rules: daily call limit (degraded-safe) and cost estimation.
 * No network, no secrets — shared by ai-gateway.server.ts and unit tests.
 */

export const DEFAULT_DAILY_CALL_LIMIT = 200;
/** Platform-wide daily cap (all users and system calls); bounds total provider spend. */
export const DEFAULT_GLOBAL_DAILY_CALL_LIMIT = 5000;
/** Per-user, per-server-instance cap used only while the counter table is unreachable. */
export const DEGRADED_DAILY_CALL_LIMIT = 20;

/** A malformed AI_DAILY_CALL_LIMIT must never become "unlimited" (NaN comparisons are always false). */
export function resolveDailyLimit(
  raw: string | undefined,
  fallback: number = DEFAULT_DAILY_CALL_LIMIT,
): number {
  const n = Number(raw);
  return raw !== undefined && raw.trim() !== "" && Number.isInteger(n) && n > 0 ? n : fallback;
}

export type Reservation = {
  allowed: boolean;
  reason: "user_limit" | "global_limit" | null;
  userCount: number | null;
  globalCount: number | null;
};

/**
 * Counter store. `reserve` must be atomic: check-and-increment of the user and global counters
 * happens in one database statement (`ai_reserve_call`), so concurrent requests cannot overshoot.
 */
export type UsageStore = {
  reserve(userId: string | null, userLimit: number, globalLimit: number): Promise<Reservation>;
};

export type UsageDecision = {
  allowed: boolean;
  mode: "counted" | "degraded";
  reason: "user_limit" | "global_limit" | null;
  count: number | null;
  limit: number;
};

/**
 * Reserve one AI call. If the counter store fails, fall back to a bounded in-memory counter
 * (degraded-safe) instead of allowing unlimited calls or locking every user out.
 * Calls without a user id still consume the global budget.
 */
export async function checkDailyUsage(
  store: UsageStore,
  userId: string | null,
  limit: number,
  fallback: Map<string, number>,
  now: Date = new Date(),
  globalLimit: number = DEFAULT_GLOBAL_DAILY_CALL_LIMIT,
): Promise<UsageDecision> {
  const day = now.toISOString().slice(0, 10);
  try {
    const r = await store.reserve(userId, limit, globalLimit);
    if (typeof r?.allowed !== "boolean") throw new Error("bad reservation");
    return {
      allowed: r.allowed,
      mode: "counted",
      reason: r.allowed ? null : r.reason,
      count: userId ? r.userCount : r.globalCount,
      limit: r.reason === "global_limit" || !userId ? globalLimit : limit,
    };
  } catch {
    const key = `${userId ?? "system"}|${day}`;
    for (const k of fallback.keys()) if (!k.endsWith(`|${day}`)) fallback.delete(k);
    const degradedLimit = Math.min(limit, DEGRADED_DAILY_CALL_LIMIT);
    const current = fallback.get(key) ?? 0;
    if (current >= degradedLimit)
      return {
        allowed: false,
        mode: "degraded",
        reason: "user_limit",
        count: current,
        limit: degradedLimit,
      };
    fallback.set(key, current + 1);
    return {
      allowed: true,
      mode: "degraded",
      reason: null,
      count: current + 1,
      limit: degradedLimit,
    };
  }
}

/**
 * The project has no trusted per-token price table. Only an explicit, admin-set
 * per-call credit rate can produce an estimate; otherwise the cost is unknown (null),
 * never a fabricated 0.
 */
export function estimateCostCredits(costPerCallCredits: number | null | undefined): number | null {
  return typeof costPerCallCredits === "number" &&
    Number.isFinite(costPerCallCredits) &&
    costPerCallCredits >= 0
    ? Math.round(costPerCallCredits * 10000) / 10000
    : null;
}
