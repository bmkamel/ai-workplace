import { describe, it, expect } from "vitest";
import {
  COUNTRY_TASKS,
  COUNTRY_TASK_MCQS,
  getCountryTasks,
  gradeCountryTask,
  buildCountryRetentionPlan,
} from "../../src/data/country-tasks";
import { COUNTRY_PACKS } from "../../src/data/country-packs";
import { MINI_CHALLENGES, getChallenge } from "../../src/data/mini-challenges";

// Value gate: packs feed unique country-specific tasks/simulations with
// retention mechanics — not reference pages only.
describe("country-specific simulation tasks", () => {
  it("every pack (25) feeds 4 graded tasks; Egypt/UAE deep-focus extras take the total to 107", () => {
    expect(COUNTRY_PACKS).toHaveLength(25);
    expect(COUNTRY_TASKS).toHaveLength(107);
    for (const pack of COUNTRY_PACKS) {
      const tasks = getCountryTasks(pack.code);
      expect(tasks.slice(0, 4).map((t) => t.kind)).toEqual([
        "payroll-social",
        "invoice-tax",
        "end-of-service",
        "filing-deadline",
      ]);
      expect(tasks).toHaveLength(pack.code === "EG" ? 7 : pack.code === "AE" ? 8 : 4);
      for (const t of tasks) {
        expect(t.scenario.ar.length).toBeGreaterThan(20);
        expect(t.scenario.en.length).toBeGreaterThan(20);
        expect(t.xp).toBeGreaterThan(0);
        expect(t.reviewAfterDays).toEqual([1, 3, 7, 21]);
      }
    }
    expect(new Set(COUNTRY_TASKS.map((t) => t.id)).size).toBe(107);
  });

  it("answers are country-unique: same task kind, different correct numbers", () => {
    // Payroll employer cost on the example salary differs by local rate.
    expect(gradeCountryTask("country-jo-payroll-social", 142.5)?.correct).toBe(
      true,
    ); // SSC 14.25% of 1,000
    expect(gradeCountryTask("country-jo-payroll-social", 75)?.correct).toBe(
      false,
    ); // employee share trap
    expect(gradeCountryTask("country-dz-payroll-social", 26000)?.correct).toBe(
      true,
    ); // CNAS 26%
    expect(gradeCountryTask("country-ps-payroll-social", 0)?.correct).toBe(
      true,
    ); // no applied SS
    // Invoice tax: VAT countries post to 1150, SY/IQ/LY post nothing.
    expect(gradeCountryTask("country-ma-invoice-tax", 20000)?.correct).toBe(
      true,
    ); // 20% of 100,000
    expect(gradeCountryTask("country-iq-invoice-tax", 0)?.correct).toBe(true);
    expect(gradeCountryTask("country-iq-invoice-tax", 15000)?.correct).toBe(
      false,
    );
    expect(gradeCountryTask("country-sy-invoice-tax", 0)?.correct).toBe(true);
    // EOS: Palestine month/year vs Iraq two weeks/year vs Tunisia day/month cap.
    expect(gradeCountryTask("country-ps-end-of-service", 20000)?.correct).toBe(
      true,
    );
    expect(
      gradeCountryTask("country-iq-end-of-service", 2000000)?.correct,
    ).toBe(true);
    expect(gradeCountryTask("country-eg-end-of-service", 0)?.correct).toBe(
      true,
    ); // bundled in insurance
    // Filing windows are local.
    expect(gradeCountryTask("country-ma-filing-deadline", 10)?.correct).toBe(
      true,
    ); // Damancom
    expect(gradeCountryTask("country-ye-filing-deadline", 21)?.correct).toBe(
      true,
    );
    expect(gradeCountryTask("country-xx-payroll-social", 1)).toBeNull();
    // Egypt/UAE deep-focus extras: floor, reduced VAT, corporate tax,
    // GPSSA government support, threshold, volumetric excise, EOS >5y.
    expect(gradeCountryTask("country-eg-nosi-floor", 506.25)?.correct).toBe(true);
    expect(gradeCountryTask("country-eg-nosi-floor", 375)?.correct).toBe(false); // 18.75% of actual 2,000
    expect(gradeCountryTask("country-eg-machinery-vat", 100000)?.correct).toBe(true);
    expect(gradeCountryTask("country-eg-machinery-vat", 280000)?.correct).toBe(false); // 14% trap
    expect(gradeCountryTask("country-eg-corporate-tax", 900000)?.correct).toBe(true);
    expect(gradeCountryTask("country-ae-gpssa-gov-support", 1875)?.correct).toBe(true);
    expect(gradeCountryTask("country-ae-gpssa-gov-support", 2250)?.correct).toBe(false); // full 15%
    expect(gradeCountryTask("country-ae-corporate-tax", 90000)?.correct).toBe(true);
    expect(gradeCountryTask("country-ae-corporate-tax", 123750)?.correct).toBe(false); // 9% of all
    expect(gradeCountryTask("country-ae-excise-sweetened", 15800)?.correct).toBe(true);
    expect(gradeCountryTask("country-ae-eos-over-five", 66000)?.correct).toBe(true);
  });

  it("tasks are playable in mini-challenges with XP and a single correct option", () => {
    expect(COUNTRY_TASK_MCQS).toHaveLength(107);
    for (const mcq of COUNTRY_TASK_MCQS) {
      expect(getChallenge(mcq.key)?.key).toBe(mcq.key);
      expect(mcq.options).toHaveLength(4);
      expect(mcq.options.some((o) => o.key === mcq.correctKey)).toBe(true);
      const labels = mcq.options.map((o) => o.en);
      expect(new Set(labels).size).toBe(4);
    }
    expect(MINI_CHALLENGES.length).toBeGreaterThan(80);
    // Correct option text matches the graded expected answer.
    const jo = COUNTRY_TASK_MCQS.find(
      (m) => m.key === "country-jo-payroll-social",
    )!;
    expect(jo.options.find((o) => o.key === jo.correctKey)?.en).toContain(
      "142.5",
    );
  });

  it("retention: spaced reviews due, next task rotates, churn nudge after 7 idle days", () => {
    const fresh = buildCountryRetentionPlan("JO", {}, "2026-12-16");
    expect(fresh.nextTaskId).toBe("country-jo-payroll-social");
    expect(fresh.churnRisk).toBe("high");
    expect(fresh.managerNudge?.ar).toContain("الأردن");

    const active = buildCountryRetentionPlan(
      "JO",
      { "country-jo-payroll-social": "2026-12-15" },
      "2026-12-16",
    );
    expect(active.dueReviewTaskIds).toContain("country-jo-payroll-social"); // 1-day review
    expect(active.nextTaskId).toBe("country-jo-invoice-tax");
    expect(active.churnRisk).toBe("low");
    expect(active.managerNudge).toBeNull();

    const stale = buildCountryRetentionPlan(
      "MA",
      { "country-ma-payroll-social": "2026-12-01" },
      "2026-12-16",
    );
    expect(stale.daysSinceLastActivity).toBe(15);
    expect(stale.churnRisk).toBe("high");
    expect(stale.managerNudge?.en).toContain("Morocco");
    expect(stale.dueReviewTaskIds).toContain("country-ma-payroll-social");
  });
});
