import { describe, expect, it } from "vitest";
import {
  checkDailyUsage,
  estimateCostCredits,
  resolveDailyLimit,
  DEGRADED_DAILY_CALL_LIMIT,
  DEGRADED_MAX_TRACKED_KEYS,
  type UsageStore,
} from "@/lib/ai-usage";

const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const otherUser = "11111111-1111-4111-8111-111111111111";
const now = new Date("2026-10-20T12:00:00Z");
const noSleep = { sleep: async () => {} };
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

/**
 * Shared counter modelling the database row behind ai_usage_daily: reads and
 * CAS attempts yield to force interleaving between "replicas", but the CAS
 * check-and-set itself has no await in between — exactly the atomicity a
 * conditional UPDATE / INSERT ON CONFLICT DO NOTHING gives in Postgres.
 */
function sharedStore(start: number | null): UsageStore & { value: number | null; casCalls: number } {
  return {
    value: start,
    casCalls: 0,
    async read() {
      await tick();
      return this.value;
    },
    async compareAndSwap(_u, _d, expected, next) {
      await tick();
      this.casCalls++;
      if (this.value !== expected) return false;
      this.value = next;
      return true;
    },
  };
}

const broken: UsageStore = {
  async read() { throw new Error("db down"); },
  async compareAndSwap() { throw new Error("db down"); },
};

describe("AI daily usage limit", () => {
  it("counts a call under the limit", async () => {
    const s = sharedStore(5);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({ allowed: true, mode: "counted", count: 6 });
    expect(s.value).toBe(6);
  });

  it("creates the counter row on the first call of the day (insert-if-absent CAS)", async () => {
    const s = sharedStore(null);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({ allowed: true, mode: "counted", count: 1 });
    expect(s.value).toBe(1);
  });

  it("blocks at the limit without incrementing", async () => {
    const s = sharedStore(200);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({
      allowed: false, mode: "counted", reason: "daily_limit",
    });
    expect(s.value).toBe(200);
    expect(s.casCalls).toBe(0);
  });

  it("never turns a malformed env limit into unlimited", () => {
    expect(resolveDailyLimit("abc")).toBe(200);
    expect(resolveDailyLimit("0")).toBe(200);
    expect(resolveDailyLimit(undefined)).toBe(200);
    expect(resolveDailyLimit("50")).toBe(50);
  });

  it("never turns a malformed limit argument into unlimited", async () => {
    const s = sharedStore(200);
    expect(await checkDailyUsage(s, user, Number.NaN, new Map(), now, noSleep)).toMatchObject({
      allowed: false, mode: "counted", limit: 200,
    });
    expect(s.value).toBe(200);
  });
});

describe("AI daily usage limit under concurrency (replicas)", () => {
  it("admits exactly the limit when many replicas race from no row", async () => {
    const s = sharedStore(null);
    // Each replica has its own degraded map; none may be used on the counted path.
    const fallbacks = Array.from({ length: 50 }, () => new Map<string, number>());
    const decisions = await Promise.all(
      fallbacks.map((fb) => checkDailyUsage(s, user, 10, fb, now, noSleep)),
    );
    expect(decisions.filter((d) => d.allowed)).toHaveLength(10);
    expect(decisions.filter((d) => !d.allowed)).toHaveLength(40);
    expect(decisions.every((d) => d.mode === "counted")).toBe(true);
    expect(s.value).toBe(10);
    expect(fallbacks.every((fb) => fb.size === 0)).toBe(true);
  });

  it("admits exactly one of many replicas racing at limit-1", async () => {
    const s = sharedStore(199);
    const decisions = await Promise.all(
      Array.from({ length: 20 }, () => checkDailyUsage(s, user, 200, new Map(), now, noSleep)),
    );
    expect(decisions.filter((d) => d.allowed)).toHaveLength(1);
    expect(decisions.filter((d) => !d.allowed && d.reason === "daily_limit")).toHaveLength(19);
    expect(s.value).toBe(200);
  });

  it("retries through transient contention and then counts the call", async () => {
    const inner = sharedStore(5);
    let losses = 0;
    const flaky: UsageStore = {
      read: (u, d) => inner.read(u, d),
      async compareAndSwap(u, d, expected, next) {
        if (losses < 2) { losses++; return false; }
        return inner.compareAndSwap(u, d, expected, next);
      },
    };
    expect(await checkDailyUsage(flaky, user, 200, new Map(), now, noSleep)).toMatchObject({
      allowed: true, mode: "counted", count: 6,
    });
    expect(inner.value).toBe(6);
  });

  it("fails closed when CAS contention is exhausted — no degraded consolation allowance", async () => {
    let casCalls = 0;
    const alwaysLoses: UsageStore = {
      async read() { return 0; },
      async compareAndSwap() { casCalls++; return false; },
    };
    const fb = new Map<string, number>();
    const decision = await checkDailyUsage(alwaysLoses, user, 200, fb, now, { ...noSleep, maxAttempts: 3 });
    expect(decision).toMatchObject({ allowed: false, mode: "counted", reason: "contention_exhausted" });
    expect(casCalls).toBe(3);
    expect(fb.size).toBe(0);
  });
});

describe("AI daily usage degraded mode (store failure)", () => {
  it("fails closed cross-replica when shared counter unavailable", async () => {
    const decisions=await Promise.all(Array.from({length:50},()=>checkDailyUsage(broken,user,200,new Map(),now)));
    expect(decisions.filter(d=>d.allowed)).toHaveLength(0);
    expect(decisions[0]).toMatchObject({allowed:false,mode:"degraded",limit:0,reason:"degraded_limit"});
  });
  it("malformed counter fails closed", async () => {
    const s:UsageStore={async read(){return Number.NaN},async compareAndSwap(){return true}};
    expect(await checkDailyUsage(s,user,200,new Map(),now,noSleep)).toMatchObject({allowed:false,mode:"degraded"});
  });
});

describe("AI cost estimate", () => {
  it("is unknown (null) without an admin-set rate, never a fake zero", () => {
    expect(estimateCostCredits(undefined)).toBeNull();
    expect(estimateCostCredits(null)).toBeNull();
    expect(estimateCostCredits(-1)).toBeNull();
    expect(estimateCostCredits(Number.NaN)).toBeNull();
  });
  it("uses the configured per-call rate", () => {
    expect(estimateCostCredits(0.25)).toBe(0.25);
    expect(estimateCostCredits(0)).toBe(0);
  });
});
