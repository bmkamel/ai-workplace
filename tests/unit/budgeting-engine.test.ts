import { describe, it, expect } from "vitest";
import { computeBudgetVariances, computeRollingForecast } from "@/lib/budgeting-engine";

describe("Budgeting Engine", () => {
  it("computes expense variances", () => {
    const v = computeBudgetVariances([
      { account_code: "6010", name_en: "Salaries", name_ar: "رواتب", budget_amount: 100000, actual_amount: 95000 },
    ], true);
    expect(v[0].variance).toBe(-5000);
    expect(v[0].favorable).toBe(true);
  });

  it("rolling forecast from 3 historical periods", () => {
    const f = computeRollingForecast([100, 110, 121], 2);
    expect(f).toHaveLength(2);
    expect(f[0].forecast).toBeGreaterThan(121);
  });
});
