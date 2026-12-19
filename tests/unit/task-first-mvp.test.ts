import { describe, expect, it } from "vitest";
import {
  HINT_LADDER,
  evaluateVatCell,
  fsrsSchedule,
  gradeExplanation,
  gradeTaskSubmission,
  nextFsrsCard,
  ratingFromPerformance,
  type TaskSubmission,
} from "@/lib/task-first-mvp";

const correct = (net: number, vat: number, gross: number): TaskSubmission => ({
  lines: [
    { account: "1200", debit: net, credit: 0 },
    { account: "1150", debit: vat, credit: 0 },
    { account: "2010", debit: 0, credit: gross },
  ],
  sheet: { B2: String(net), B3: "=B2*5%" },
  approval: "route_to_manager",
});

describe("task-first MVP deterministic grading", () => {
  it("passes the guided UAE case at 100", () => {
    const r = gradeTaskSubmission("guided", correct(20000, 1000, 21000));
    expect(r.score).toBe(100);
    expect(r.passed).toBe(true);
    expect(r.diagnoses).toEqual([]);
  });

  it("passes the unaided transfer case with different amounts", () => {
    const r = gradeTaskSubmission("transfer", correct(37500, 1875, 39375));
    expect(r.score).toBe(100);
    expect(r.expected).toEqual({ net: 37500, vat: 1875, gross: 39375 });
  });

  it("diagnoses expensed VAT, gross inventory and self-approval", () => {
    const r = gradeTaskSubmission("guided", {
      lines: [
        { account: "1200", debit: 21000, credit: 0 },
        { account: "2010", debit: 0, credit: 21000 },
      ],
      sheet: { B2: "20000", B3: "1000" },
      approval: "approve_own_payment",
    });
    expect(r.passed).toBe(false);
    expect(r.diagnoses).toContain("VAT_EXPENSED");
    expect(r.diagnoses).toContain("INVENTORY_GROSS");
    expect(r.diagnoses).toContain("EXCEL_FORMULA_MISSING");
    expect(r.diagnoses).toContain("APPROVAL_SOD");
  });

  it("diagnoses output VAT misuse, net payable and imbalance", () => {
    const r = gradeTaskSubmission("guided", {
      lines: [
        { account: "1200", debit: 20000, credit: 0 },
        { account: "2050", debit: 1000, credit: 0 },
        { account: "2010", debit: 0, credit: 20000 },
      ],
      sheet: { B2: "20000", B3: "=B2*0.5" },
      approval: "reject_invoice",
    });
    expect(r.diagnoses).toContain("OUTPUT_VAT_USED");
    expect(r.diagnoses).toContain("AP_NET_ONLY");
    expect(r.diagnoses).toContain("UNBALANCED");
    expect(r.diagnoses).toContain("EXCEL_VALUE_WRONG");
    expect(r.diagnoses).toContain("APPROVAL_REJECTED_MATCHED");
  });

  it("evaluates taught Excel formula shapes only", () => {
    expect(evaluateVatCell({ B2: "20000", B3: "=B2*0.05" }, "B3", "B2")).toEqual({
      hasFormula: true,
      value: 1000,
    });
    expect(evaluateVatCell({ B2: "20000", B3: "=SUM(B2:B9)" }, "B3", "B2").value).toBeNull();
  });

  it("hint ladder never states the guided case amounts before the worked example", () => {
    for (const hint of HINT_LADDER.slice(0, 3)) {
      expect(hint.ar).not.toMatch(/20,?000|21,?000/);
      expect(hint.en).not.toMatch(/20,?000|21,?000/);
    }
    expect(HINT_LADDER).toHaveLength(4);
  });

  it("grades explanation concept coverage bilingually", () => {
    const ar = gradeExplanation(
      "ضريبة المدخلات قابلة للاسترداد وليست تكلفة، والدائن يسجل بالإجمالي شاملاً الضريبة، وبعد المطابقة الثلاثية يوجَّه الاعتماد إلى المدير تحقيقاً لفصل الواجبات.",
    );
    expect(ar.score).toBe(100);
    const en = gradeExplanation(
      "VAT is recoverable and the payable is gross including VAT, with a three-way match and separation of duties for approval.",
    );
    expect(en.covered).toHaveLength(3);
    expect(gradeExplanation("done").score).toBeLessThan(80);
  });
});

describe("FSRS scheduling", () => {
  it("rates assisted success below unaided success", () => {
    expect(ratingFromPerformance(100, 0)).toBe(4);
    expect(ratingFromPerformance(100, 1)).toBe(3);
    expect(ratingFromPerformance(90, 3)).toBe(2);
    expect(ratingFromPerformance(50, 0)).toBe(1);
  });

  it("schedules a first review in the future, sooner after failure", () => {
    const now = new Date("2026-12-19T10:00:00Z");
    const easy = fsrsSchedule(4, now);
    const again = fsrsSchedule(1, now);
    expect(new Date(easy.dueAt).getTime()).toBeGreaterThan(now.getTime());
    expect(easy.intervalDays).toBeGreaterThan(again.intervalDays);
    expect(easy.reps).toBe(1);
  });

  it("grows stability on successful review and counts lapses", () => {
    const now = new Date("2026-12-19T10:00:00Z");
    const first = fsrsSchedule(3, now);
    const later = new Date(now.getTime() + first.intervalDays * 86_400_000);
    const second = fsrsSchedule(3, later, first);
    expect(second.stability).toBeGreaterThan(first.stability);
    expect(second.reps).toBe(2);
    const lapsed = fsrsSchedule(1, later, first);
    expect(lapsed.lapses).toBe(1);
    expect(lapsed.stability).toBeLessThan(first.stability);
  });
});

describe("FSRS advance policy (retest defects)", () => {
  const now = new Date("2026-12-19T10:00:00Z");
  it("evaluates the unaided transfer formula =B2*5%", () => {
    expect(evaluateVatCell({ B2: "37500", B3: "=B2*5%" }, "B3", "B2")).toEqual({ hasFormula: true, value: 1875 });
  });
  it("passed transfer and guided re-pass do not move the card; failure lapses sooner", () => {
    const card = nextFsrsCard({ stage: "guided", passed: true, rating: 3, now, previous: null })!;
    expect(card.reps).toBe(1);
    expect(nextFsrsCard({ stage: "transfer", passed: true, rating: 4, now, previous: card })).toBe(card);
    expect(nextFsrsCard({ stage: "guided", passed: true, rating: 4, now, previous: card })).toBe(card);
    const lapsed = nextFsrsCard({ stage: "transfer", passed: false, rating: 1, now, previous: card })!;
    expect(lapsed.lapses).toBe(1);
    expect(new Date(lapsed.dueAt).getTime()).toBeLessThan(new Date(card.dueAt).getTime() + 86_400_000);
    const reviewed = nextFsrsCard({ stage: "review", passed: true, rating: 3, now: new Date(card.dueAt), previous: card })!;
    expect(reviewed.reps).toBe(2);
  });
});
