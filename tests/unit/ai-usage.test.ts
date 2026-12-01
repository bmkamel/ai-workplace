import { describe, expect, it } from "vitest";
import {
  checkDailyUsage,
  estimateCostCredits,
  resolveDailyLimit,
  DEGRADED_DAILY_CALL_LIMIT,
  type UsageStore,
} from "@/lib/ai-usage";

const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const now = new Date("2026-10-20T12:00:00Z");

/** Single-threaded model of the atomic DB reservation (ai_reserve_call). */
function memStore(
  start = 0,
  globalStart = 0,
): UsageStore & { value: number; global: number; calls: number } {
  return {
    value: start,
    global: globalStart,
    calls: 0,
    async reserve(uid, userLimit, globalLimit) {
      this.calls++;
      if (this.global >= globalLimit)
        return {
          allowed: false,
          reason: "global_limit",
          userCount: null,
          globalCount: globalLimit,
        };
      if (uid && this.value >= userLimit)
        return {
          allowed: false,
          reason: "user_limit",
          userCount: userLimit,
          globalCount: this.global,
        };
      this.global++;
      if (uid) this.value++;
      return {
        allowed: true,
        reason: null,
        userCount: uid ? this.value : null,
        globalCount: this.global,
      };
    },
  };
}
const broken: UsageStore = {
  async reserve() {
    throw new Error("db down");
  },
};

describe("AI daily usage limit", () => {
  it("counts a call under the limit", async () => {
    const s = memStore(5);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({
      allowed: true,
      mode: "counted",
      count: 6,
    });
    expect(s.value).toBe(6);
  });
  it("blocks at the user limit without incrementing", async () => {
    const s = memStore(200);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({
      allowed: false,
      mode: "counted",
      reason: "user_limit",
    });
    expect(s.value).toBe(200);
  });
  it("blocks every caller once the global budget is used, including system calls", async () => {
    const s = memStore(0, 5000);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({
      allowed: false,
      reason: "global_limit",
      limit: 5000,
    });
    expect(await checkDailyUsage(s, null, 200, new Map(), now)).toMatchObject({
      allowed: false,
      reason: "global_limit",
    });
  });
  it("system calls without a user still consume the global budget", async () => {
    const s = memStore(0, 0);
    expect(await checkDailyUsage(s, null, 200, new Map(), now, 2)).toMatchObject({
      allowed: true,
      count: 1,
    });
    expect(await checkDailyUsage(s, null, 200, new Map(), now, 2)).toMatchObject({
      allowed: true,
      count: 2,
    });
    expect(await checkDailyUsage(s, null, 200, new Map(), now, 2)).toMatchObject({
      allowed: false,
      reason: "global_limit",
    });
  });
  it("makes exactly one reservation per call (no separate read/write)", async () => {
    const s = memStore();
    await checkDailyUsage(s, user, 200, new Map(), now);
    expect(s.calls).toBe(1);
  });
  it("degrades to a bounded per-user cap when the counter store fails", async () => {
    const fb = new Map<string, number>();
    for (let i = 0; i < DEGRADED_DAILY_CALL_LIMIT; i++)
      expect((await checkDailyUsage(broken, user, 200, fb, now)).allowed).toBe(true);
    expect(await checkDailyUsage(broken, user, 200, fb, now)).toMatchObject({
      allowed: false,
      mode: "degraded",
      limit: 20,
    });
    // Another user is not locked out by the first user's usage.
    expect(
      (await checkDailyUsage(broken, "11111111-1111-4111-8111-111111111111", 200, fb, now)).allowed,
    ).toBe(true);
  });
  it("treats a malformed reservation as degraded, not unlimited", async () => {
    const s = {
      async reserve() {
        return {} as never;
      },
    } as UsageStore;
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({
      allowed: true,
      mode: "degraded",
    });
  });
  it("never turns a malformed env limit into unlimited", () => {
    expect(resolveDailyLimit("abc")).toBe(200);
    expect(resolveDailyLimit("0")).toBe(200);
    expect(resolveDailyLimit(undefined)).toBe(200);
    expect(resolveDailyLimit("50")).toBe(50);
    expect(resolveDailyLimit("x", 5000)).toBe(5000);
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
