import { describe, it, expect } from "vitest";
import { computeStreak, activeToday } from "../../src/lib/streak";

const now = new Date("2026-10-06T12:00:00Z");

describe("computeStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreak(["2026-10-06T08:00:00Z", "2026-10-05T20:00:00Z", "2026-10-04T01:00:00Z"], now)).toBe(3);
  });
  it("keeps the streak alive if the last activity was yesterday", () => {
    expect(computeStreak(["2026-10-05T10:00:00Z", "2026-10-04T10:00:00Z"], now)).toBe(2);
  });
  it("resets to 0 after a missed day", () => {
    expect(computeStreak(["2026-10-04T10:00:00Z"], now)).toBe(0);
  });
  it("counts several actions on one day once", () => {
    expect(computeStreak(["2026-10-06T01:00:00Z", "2026-10-06T09:00:00Z"], now)).toBe(1);
  });
});

describe("activeToday", () => {
  it("is false when the last activity was yesterday", () => {
    expect(activeToday(["2026-10-05T23:00:00Z"], now)).toBe(false);
  });
});
