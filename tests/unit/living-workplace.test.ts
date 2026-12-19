import { describe, expect, it } from "vitest";
import { advanceToWeek, canAdvance } from "../../src/lib/living-workplace";

const pending = {
  id: "d1",
  makerId: "a",
  checkerId: null,
  approverId: null,
  status: "pending" as const,
};

describe("living workplace consequences", () => {
  const cons = [
    { id: "c1", amountMinor: -500, appliesWeek: 2, expiresWeek: 3 },
    { id: "c2", amountMinor: 1000, appliesWeek: 1, expiresWeek: null },
  ];
  it("applies each consequence once across weeks and respects expiry", () => {
    let s = { week: 0, balanceMinor: 0, applied: [] as string[] };
    s = advanceToWeek(s, cons, 1);
    expect(s.balanceMinor).toBe(1000);
    s = advanceToWeek(s, cons, 2);
    expect(s.balanceMinor).toBe(500);
    s = advanceToWeek(s, cons, 3);
    expect(s.balanceMinor).toBe(500);
    s = advanceToWeek(s, cons, 4);
    expect(s.balanceMinor).toBe(500);
  });
  it("refuses backward weeks and non-integer amounts", () => {
    expect(() => advanceToWeek({ week: 5, balanceMinor: 0, applied: [] }, [], 4)).toThrow();
    expect(() =>
      advanceToWeek(
        { week: 0, balanceMinor: 0, applied: [] },
        [{ id: "x", amountMinor: 1.5, appliesWeek: 0, expiresWeek: null }],
        1,
      ),
    ).toThrow();
  });
});

describe("maker/checker/approver separation", () => {
  it("blocks self-check", () =>
    expect(canAdvance(pending, "a", "check")).toBe("checker must differ from maker"));
  it("allows a distinct checker", () => expect(canAdvance(pending, "b", "check")).toBeNull());
  it("requires a checked decision before approval", () =>
    expect(canAdvance(pending, "c", "approve")).toBe("decision must be checked first"));
  it("blocks approver equal to checker", () =>
    expect(canAdvance({ ...pending, status: "checked", checkerId: "b" }, "b", "approve")).toMatch(
      /differ/,
    ));
  it("allows a third person to approve", () =>
    expect(
      canAdvance({ ...pending, status: "checked", checkerId: "b" }, "c", "approve"),
    ).toBeNull());
});
