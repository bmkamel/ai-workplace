import { describe, it, expect } from "vitest";
import { calculatePricing, calculateLiquidity, evaluateInvestment, assessRisks } from "@/lib/financial-analysis";

describe("financial analysis", () => {
  it("pricing analysis produces correct break-even", () => {
    const result = calculatePricing(50, 10000, 40, 500);
    expect(result.suggested_price).toBe(70);
    expect(result.break_even_units).toBe(500); // 10000 / (70 - 50) = 500
    expect(result.sensitivity).toHaveLength(5);
  });

  it("liquidity ratios flag critical when current < 1", () => {
    const result = calculateLiquidity(80000, 20000, 10000, 100000, 500);
    expect(result.current_ratio).toBe(0.8);
    expect(result.assessment).toContain("Critical");
  });

  it("liquidity ratios mark healthy when current > 1.5", () => {
    const result = calculateLiquidity(300000, 50000, 100000, 100000, 1000);
    expect(result.current_ratio).toBe(3);
    expect(result.assessment).toContain("Healthy");
  });

  it("investment NPV positive recommends accept", () => {
    const result = evaluateInvestment(100000, [40000, 40000, 40000, 40000], 10);
    expect(result.npv).toBeGreaterThan(0);
    expect(result.recommendation).toBe("accept");
    expect(result.irr).toBeGreaterThan(10);
  });

  it("investment NPV negative recommends reject", () => {
    const result = evaluateInvestment(100000, [10000, 10000], 10);
    expect(result.npv).toBeLessThan(0);
    expect(result.recommendation).toBe("reject");
  });

  it("risk assessment sorts by score descending", () => {
    const risks = assessRisks([
      { category: "Market", likelihood: "low", impact: "high", mitigation: "Diversify" },
      { category: "Credit", likelihood: "high", impact: "high", mitigation: "Insurance" },
      { category: "Ops", likelihood: "medium", impact: "low", mitigation: "Automate" },
    ]);
    expect(risks[0].category).toBe("Credit");
    expect(risks[0].score).toBe(9);
    expect(risks[2].score).toBe(2);
  });
});
