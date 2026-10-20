/**
 * Pure AI usage rules: daily call limit (degraded-safe) and cost estimation.
 * No network, no secrets — shared by ai-gateway.server.ts and unit tests.
 */

export const DEFAULT_DAILY_CALL_LIMIT = 200;
/** Per-user, per-server-instance cap used only while the counter table is unreachable. */
export const DEGRADED_DAILY_CALL_LIMIT = 20;

/** A malformed AI_DAILY_CALL_LIMIT must never become "unlimited" (NaN comparisons are always false). */
export function resolveDailyLimit(raw: string | undefined): number {
  const n = Number(raw);
  return raw !== undefined && raw.trim() !== "" && Number.isInteger(n) && n > 0 ? n : DEFAULT_DAILY_CALL_LIMIT;
}

export type UsageStore = {
  read(userId: string, day: string): Promise<number>;
  write(userId: string, day: string, count: number): Promise<void>;
};

export type UsageDecision =
  | { allowed: true; mode: "counted" | "degraded"; count: number; limit: number }
  | { allowed: false; mode: "counted" | "degraded"; count: number; limit: number };

/**
 * Check and increment today's counter. If the counter store fails, fall back to a
 * bounded in-memory counter (degraded-safe) instead of allowing unlimited calls or
 * locking every user out.
 */
export async function checkDailyUsage(
  store: UsageStore,
  userId: string,
  limit: number,
  fallback: Map<string, number>,
  now: Date = new Date(),
): Promise<UsageDecision> {
  const day = now.toISOString().slice(0, 10);
  try {
    const current = await store.read(userId, day);
    if (!Number.isFinite(current) || current < 0) throw new Error("bad counter");
    if (current >= limit) return { allowed: false, mode: "counted", count: current, limit };
    await store.write(userId, day, current + 1);
    return { allowed: true, mode: "counted", count: current + 1, limit };
  } catch {
    const key = `${userId}|${day}`;
    for (const k of fallback.keys()) if (!k.endsWith(`|${day}`)) fallback.delete(k);
    const degradedLimit = Math.min(limit, DEGRADED_DAILY_CALL_LIMIT);
    const current = fallback.get(key) ?? 0;
    if (current >= degradedLimit) return { allowed: false, mode: "degraded", count: current, limit: degradedLimit };
    fallback.set(key, current + 1);
    return { allowed: true, mode: "degraded", count: current + 1, limit: degradedLimit };
  }
}

/**
 * The project has no trusted per-token price table. Only an explicit, admin-set
 * per-call credit rate can produce an estimate; otherwise the cost is unknown (null),
 * never a fabricated 0.
 */
export function estimateCostCredits(costPerCallCredits: number | null | undefined): number | null {
  return typeof costPerCallCredits === "number" && Number.isFinite(costPerCallCredits) && costPerCallCredits >= 0
    ? Math.round(costPerCallCredits * 10000) / 10000
    : null;
}
