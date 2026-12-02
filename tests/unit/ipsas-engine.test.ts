import { describe, it, expect } from "vitest";
import { computeBudgetExecution, classifyRevenue, computeFundBalance, type GovernmentFund } from "@/lib/ipsas-engine";

describe("IPSAS Engine", () => {
  it("budget execution detects over-budget", () => {
    const r = computeBudgetExecution([
      { fund_id: "f1", line_item: "Salaries", appropriation: 100000, commitment: 80000, actual: 105000 },
    ]);
    expect(r[0].over_budget).toBe(true);
    expect(r[0].spent_pct).toBe(105);
  });

  it("classifies exchange vs non-exchange revenue", () => {
    expect(classifyRevenue(true).standard).toBe("IPSAS 9");
    expect(classifyRevenue(false).standard).toBe("IPSAS 23");
  });

  it("fund balance computation", () => {
    const fund: GovernmentFund = { id: "f1", name_en: "General", name_ar: "عام", fund_type: "general", basis: "accrual" };
    const r = computeFundBalance(fund, 500000, 480000, 10000, 5000);
    expect(r.net_change).toBe(25000);
    expect(r.surplus).toBe(true);
  });
});
