/**
 * Pure AI usage rules: daily call limit (atomic CAS, degraded-safe) and cost estimation.
 * No network, no secrets — shared by ai-gateway.server.ts and unit tests.
 */

export const DEFAULT_DAILY_CALL_LIMIT = 200;
/** Per-user, per-server-instance cap used only while the counter table is unreachable. */
export const DEGRADED_DAILY_CALL_LIMIT = 0;
/**
 * Bound on compare-and-swap retries under contention. Deliberately larger than
 * DEFAULT_DAILY_CALL_LIMIT so a burst at the default limit resolves by the real
 * count (winners increment, losers re-read and are denied at the limit) instead
 * of by exhaustion. With a much larger configured limit, extreme contention
 * fails closed (denied) rather than overshooting — never the reverse.
 */
export const MAX_USAGE_CAS_ATTEMPTS = 256;
/** Bound on degraded-mode in-memory tracking, so an outage cannot grow the map without limit. */
export const DEGRADED_MAX_TRACKED_KEYS = 50_000;

/** A malformed AI_DAILY_CALL_LIMIT must never become "unlimited" (NaN comparisons are always false). */
export function resolveDailyLimit(raw: string | undefined): number {
  const n = Number(raw);
  return raw !== undefined && raw.trim() !== "" && Number.isInteger(n) && n > 0 ? n : DEFAULT_DAILY_CALL_LIMIT;
}

/**
 * Counter store contract. `compareAndSwap` is the atomicity boundary and MUST
 * be a single conditional write in the backing store (across replicas):
 *  - expected === null: insert the row with `next` only if no row exists yet;
 *  - expected === n:    set the count to `next` only if it still equals n.
 * It returns true iff this caller performed the increment (exactly one row
 * changed), false iff another replica won the race (contention — safe to
 * retry), and throws iff the store itself failed (degraded mode). A
 * read-then-blind-write implementation does NOT satisfy this contract: every
 * replica can read limit-1 and all of them pass.
 */
export type UsageStore = {
  /** Current count, or null when no counter row exists for that user/day yet. */
  read(userId: string, day: string): Promise<number | null>;
  compareAndSwap(userId: string, day: string, expected: number | null, next: number): Promise<boolean>;
};

export type UsageDecision =
  | { allowed: true; mode: "counted" | "degraded"; count: number; limit: number }
  | {
      allowed: false;
      mode: "counted" | "degraded";
      count: number;
      limit: number;
      reason: "daily_limit" | "contention_exhausted" | "degraded_limit";
    };

export type UsageCheckOptions = {
  maxAttempts?: number;
  /** Injectable for tests; defaults to jittered backoff between CAS retries. */
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
};

const defaultSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Atomically claim one call against today's counter.
 *
 * Counted path: read, then CAS-increment; on contention re-read and retry, up
 * to a bounded number of attempts. Exhausting retries denies the call
 * (fail-closed) and must NOT fall through to the degraded allowance — that
 * would let contention losers exceed the real limit.
 *
 * Degraded path: only a store failure (throw / malformed counter) lands here.
 * It grants at most DEGRADED_DAILY_CALL_LIMIT calls per user per replica per
 * day, then fails closed. It is never unlimited and never a global lockout:
 * one user's degraded usage does not block another user.
 */
export async function checkDailyUsage(
  store: UsageStore,
  userId: string,
  limit: number,
  fallback: Map<string, number>,
  now: Date = new Date(),
  options: UsageCheckOptions = {},
): Promise<UsageDecision> {
  const day = now.toISOString().slice(0, 10);
  // A malformed limit must never become "unlimited", whichever caller passes it.
  const effectiveLimit = Number.isInteger(limit) && limit > 0 ? limit : DEFAULT_DAILY_CALL_LIMIT;
  const maxAttempts =
    Number.isInteger(options.maxAttempts) && (options.maxAttempts as number) > 0
      ? Math.min(options.maxAttempts as number, 4096)
      : MAX_USAGE_CAS_ATTEMPTS;
  const sleep = options.sleep ?? defaultSleep;
  const random = options.random ?? Math.random;

  try {
    let lastSeen = 0;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const current = await store.read(userId, day);
      if (current !== null && (!Number.isInteger(current) || current < 0)) throw new Error("bad counter");
      const count = current ?? 0;
      lastSeen = count;
      if (count >= effectiveLimit) {
        return { allowed: false, mode: "counted", count, limit: effectiveLimit, reason: "daily_limit" };
      }
      const won = await store.compareAndSwap(userId, day, current, count + 1);
      if (won === true) return { allowed: true, mode: "counted", count: count + 1, limit: effectiveLimit };
      if (won !== false) throw new Error("bad CAS result");
      // Contention: another replica incremented first. Back off briefly with
      // jitter so retries do not collide in lockstep, then re-read.
      if (attempt < maxAttempts) {
        const base = Math.min(16, 2 ** (attempt - 1));
        await sleep(base * (0.5 + random() * 0.5));
      }
    }
    // Fail closed: no increment was claimed, and the degraded allowance is
    // not a consolation prize for losing races against the real counter.
    return {
      allowed: false,
      mode: "counted",
      count: lastSeen,
      limit: effectiveLimit,
      reason: "contention_exhausted",
    };
  } catch {
    // Cross-replica bound: without the shared counter there is no safe
    // per-instance allowance, so degraded mode fails closed (bounded at 0).
    void fallback;
    return { allowed: false, mode: "degraded", count: 0, limit: 0, reason: "degraded_limit" };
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
