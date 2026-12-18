import { describe, expect, it } from "vitest";
import {
  assessFeasibility,
  forecastLiquidity,
  priceForTargetMargin,
  volumeScenarios,
  type FeasibilityInput,
} from "@/lib/entrepreneurship";

// Independent hand-computed oracle (IR-01 ECS-S09-02/04/05/06/07), worked
// before the engine existed:
//   Price 250, variable cost 150 -> contribution 100 (40% of price).
//   Fixed costs 18,000/month -> break-even 180 units/month.
//   At 300 units: revenue 75,000, profit 300x100-18,000 = 12,000/month,
//   margin of safety (300-180)/300 = 40%, annual cash flow 144,000.
//   Investment 120,000 -> payback 120,000/12,000 = 10 months.
//   NPV at 10% over 3 years: 144,000/1.1 + 144,000/1.21 + 144,000/1.331
//     = 130,909.09 + 119,008.26 + 108,189.33 = 358,106.69; less 120,000
//     = 238,106.69. IRR solves annuity factor 120/144 = 0.8333 -> ~106%.
const base: FeasibilityInput = {
  initialInvestment: 120000,
  monthlyFixedCosts: 18000,
  pricePerUnit: 250,
  variableCostPerUnit: 150,
  unitsPerMonth: 300,
  discountRatePct: 10,
  horizonYears: 3,
};

describe("feasibility oracle", () => {
  it("computes contribution, break-even, payback and NPV by hand values", () => {
    const r = assessFeasibility(base);
    expect(r.contributionPerUnitCents).toBe(10_000);
    expect(r.contributionMarginPct).toBe(40);
    expect(r.breakEvenUnitsPerMonth).toBe(180);
    expect(r.marginOfSafetyPct).toBe(40);
    expect(r.monthlyRevenueCents).toBe(7_500_000);
    expect(r.monthlyProfitCents).toBe(1_200_000);
    expect(r.annualOperatingCashFlowCents).toBe(14_400_000);
    expect(r.paybackMonths).toBe(10);
    expect(r.npvCents).toBe(23_810_669);
    expect(r.irrPct).not.toBeNull();
    expect(r.irrPct!).toBeGreaterThan(105);
    expect(r.irrPct!).toBeLessThan(108);
    expect(r.viable).toBe(true);
    expect(r.reasons).toEqual(["viable"]);
  });

  it("names every reason a below-break-even case is not viable", () => {
    const r = assessFeasibility({ ...base, unitsPerMonth: 100 });
    expect(r.monthlyProfitCents).toBe(-800_000);
    expect(r.paybackMonths).toBeNull();
    expect(r.irrPct).toBeNull();
    expect(r.viable).toBe(false);
    expect(r.reasons).toEqual(["below-break-even", "negative-npv", "no-payback"]);
  });

  it("refuses a price at or below variable cost instead of inventing volume", () => {
    expect(() => assessFeasibility({ ...base, pricePerUnit: 150 })).toThrow(/no volume breaks even/);
    expect(() => assessFeasibility({ ...base, pricePerUnit: 100 })).toThrow(/no volume breaks even/);
  });

  it("break-even rounds up to whole units", () => {
    // Fixed 18,050 / contribution 100 = 180.5 -> 181 units; 180 still loses 50.
    const r = assessFeasibility({ ...base, monthlyFixedCosts: 18050, unitsPerMonth: 180 });
    expect(r.breakEvenUnitsPerMonth).toBe(181);
    expect(r.monthlyProfitCents).toBe(-5_000);
  });
});

describe("pricing, liquidity and risk scenarios", () => {
  it("prices for a target margin: 150 at 40% margin is 250", () => {
    expect(priceForTargetMargin(150, 40)).toBe(25_000);
    expect(() => priceForTargetMargin(150, 100)).toThrow(/below 100%/);
  });

  it("forecasts the funding gap and runway by hand", () => {
    // Opening 50,000, net burn 12,000/month: 38k, 26k, 14k, 2k, -10k, -22k.
    const r = forecastLiquidity({ openingCash: 50000, monthlyReceipts: 40000, monthlyPayments: 52000, months: 6 });
    expect(r.closingBalancesCents).toEqual([3_800_000, 2_600_000, 1_400_000, 200_000, -1_000_000, -2_200_000]);
    expect(r.minimumBalanceCents).toBe(-2_200_000);
    expect(r.fundingGapCents).toBe(2_200_000);
    expect(r.runwayMonths).toBe(4.17);
  });

  it("a cash-generating forecast has no gap and no runway limit", () => {
    const r = forecastLiquidity({ openingCash: 10000, monthlyReceipts: 60000, monthlyPayments: 52000, months: 3 });
    expect(r.fundingGapCents).toBe(0);
    expect(r.runwayMonths).toBeNull();
  });

  it("a 50% volume shock flips the decision, upside strengthens it", () => {
    const [down, mid, up] = volumeScenarios(base, 50);
    expect(down.unitsPerMonth).toBe(150);
    expect(down.monthlyProfitCents).toBe(-300_000);
    expect(down.viable).toBe(false);
    expect(mid.monthlyProfitCents).toBe(1_200_000);
    expect(up.unitsPerMonth).toBe(450);
    expect(up.monthlyProfitCents).toBe(2_700_000);
    expect(up.viable).toBe(true);
    expect(up.npvCents).toBeGreaterThan(mid.npvCents);
  });
});
