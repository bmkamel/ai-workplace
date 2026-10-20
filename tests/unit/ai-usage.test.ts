import { describe, expect, it } from "vitest";
import { checkDailyUsage, estimateCostCredits, resolveDailyLimit, DEGRADED_DAILY_CALL_LIMIT, type UsageStore } from "@/lib/ai-usage";

const user = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const now = new Date("2026-10-20T12:00:00Z");
function memStore(start = 0): UsageStore & { value: number } {
  return { value: start, async read() { return this.value; }, async write(_u, _d, c) { this.value = c; } };
}
const broken: UsageStore = { async read() { throw new Error("db down"); }, async write() { throw new Error("db down"); } };

describe("AI daily usage limit", () => {
  it("counts a call under the limit", async () => {
    const s = memStore(5);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({ allowed: true, mode: "counted", count: 6 });
    expect(s.value).toBe(6);
  });
  it("blocks at the limit without incrementing", async () => {
    const s = memStore(200);
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({ allowed: false, mode: "counted" });
    expect(s.value).toBe(200);
  });
  it("degrades to a bounded per-user cap when the counter table fails", async () => {
    const fb = new Map<string, number>();
    for (let i = 0; i < DEGRADED_DAILY_CALL_LIMIT; i++) expect((await checkDailyUsage(broken, user, 200, fb, now)).allowed).toBe(true);
    expect(await checkDailyUsage(broken, user, 200, fb, now)).toMatchObject({ allowed: false, mode: "degraded", limit: 20 });
    // Another user is not locked out by the first user's usage.
    expect((await checkDailyUsage(broken, "11111111-1111-4111-8111-111111111111", 200, fb, now)).allowed).toBe(true);
  });
  it("treats a failed counter write as degraded, not unlimited", async () => {
    const s: UsageStore = { async read() { return 0; }, async write() { throw new Error("write failed"); } };
    expect(await checkDailyUsage(s, user, 200, new Map(), now)).toMatchObject({ allowed: true, mode: "degraded" });
  });
  it("never turns a malformed env limit into unlimited", () => {
    expect(resolveDailyLimit("abc")).toBe(200);
    expect(resolveDailyLimit("0")).toBe(200);
    expect(resolveDailyLimit(undefined)).toBe(200);
    expect(resolveDailyLimit("50")).toBe(50);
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
