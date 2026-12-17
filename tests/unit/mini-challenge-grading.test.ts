import { describe, expect, it } from "vitest";
import { gradeJournal, notGradedResult, parseAiScore } from "@/lib/mini-challenge-grading";

const expected = [
  { account: "1100", debit: 1050, credit: 0 },
  { account: "4100", debit: 0, credit: 1000 },
  { account: "2050", debit: 0, credit: 50 },
];

describe("gradeJournal (IR-08)", () => {
  it("passes a correct balanced entry at 100", () => {
    const r = gradeJournal(expected, expected, "ar");
    expect(r.score).toBe(100);
    expect(r.passed).toBe(true);
  });

  it("never passes an unbalanced entry even with all expected accounts", () => {
    const r = gradeJournal(
      [...expected, { account: "1100", debit: 500, credit: 0 }],
      expected,
      "ar",
    );
    expect(r.passed).toBe(false);
    expect(r.score).toBeLessThanOrEqual(49);
  });

  it("material extra accounts block passing and reduce the score", () => {
    const r = gradeJournal(
      [
        ...expected,
        { account: "9999", debit: 1050, credit: 0 },
        { account: "8888", debit: 0, credit: 1050 },
      ],
      expected,
      "en",
    );
    expect(r.passed).toBe(false);
    expect(r.score).toBeLessThan(80);
    expect(r.weakAreas.join(" ")).toContain("9999");
  });

  it("ignores immaterial rounding extra lines", () => {
    const r = gradeJournal(
      [
        { account: "1100", debit: 1050.005, credit: 0 },
        { account: "4100", debit: 0, credit: 1000 },
        { account: "2050", debit: 0, credit: 50 },
        { account: "rounding", debit: 0, credit: 0.005 },
      ],
      expected,
      "en",
    );
    expect(r.passed).toBe(true);
  });

  it("empty submission scores 0 and does not pass", () => {
    const r = gradeJournal([], expected, "ar");
    expect(r.score).toBe(0);
    expect(r.passed).toBe(false);
  });
});

describe("AI grading failure (IR-08 NOT_GRADED)", () => {
  it("notGradedResult invents no score and does not pass", () => {
    const r = notGradedResult("ar", "gateway down");
    expect(r.status).toBe("not_graded");
    expect(r.score).toBe(0);
    expect(r.passed).toBe(false);
    expect(r.feedback).toContain("لم تُحتسب درجة");
  });

  it("parseAiScore rejects missing or non-numeric scores", () => {
    expect(parseAiScore(undefined)).toBeNull();
    expect(parseAiScore("80")).toBeNull();
    expect(parseAiScore(Number.NaN)).toBeNull();
    expect(parseAiScore(72.6)).toBe(73);
    expect(parseAiScore(140)).toBe(100);
  });
});
