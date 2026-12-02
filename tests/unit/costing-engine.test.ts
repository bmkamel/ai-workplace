import { describe, it, expect } from "vitest";
import { computeJobCosting, computeAbsorptionCost, computeVarianceAnalysis } from "@/lib/costing-engine";

describe("Costing Engine", () => {
  it("job costing with break-even", () => {
    const r = computeJobCosting(
      [{ name_en: "Rent", name_ar: "إيجار", amount: 50000, type: "fixed" },
       { name_en: "Materials", name_ar: "مواد", amount: 30000, type: "variable" }],
      1000, 100,
    );
    expect(r.total_fixed).toBe(50000);
    expect(r.total_variable).toBe(30000);
    expect(r.unit_cost).toBe(80);
    expect(r.contribution_margin).toBe(70);
    expect(r.break_even_units).toBe(715);
  });

  it("absorption costing", () => {
    const r = computeAbsorptionCost(20000, 15000, 150, 500);
    expect(r.overhead).toBe(22500);
    expect(r.unit_cost).toBe(115);
  });

  it("variance analysis", () => {
    const v = computeVarianceAnalysis(
      { units: 1000, price: 50, cost: 40000 },
      { units: 1100, price: 48, cost: 42000 },
    );
    expect(v.price_variance).toBe(-2200);
    expect(v.volume_variance).toBe(5000);
    expect(v.cost_variance).toBe(2000);
  });
});
