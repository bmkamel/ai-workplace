import { describe, expect, it } from "vitest";
import {
  assessBusinessPlan,
  modelExpansion,
  startupProgress,
} from "@/lib/entrepreneurship";

// Hand-computed oracles for ECS-S09-01/03/08. Every expected figure below is
// derived by hand from the inputs, not copied from the implementation.

describe("startup stage gate (S09-01)", () => {
  it("counts only sequential completion and names the blocking stage", () => {
    const r = startupProgress({ idea: true, validation: true, registration: true });
    expect(r.completedStages).toEqual(["idea", "validation", "registration"]);
    expect(r.blockedAt).toBe("setup");
    expect(r.progressPct).toBe(50);
    expect(r.launched).toBe(false);
    expect(r.skippedClaims).toEqual([]);
  });

  it("refuses to credit a launch claimed before registration", () => {
    const r = startupProgress({ idea: true, validation: true, launch: true, "first-sale": true });
    expect(r.completedStages).toEqual(["idea", "validation"]);
    expect(r.blockedAt).toBe("registration");
    expect(r.skippedClaims).toEqual(["launch", "first-sale"]);
    expect(r.launched).toBe(false);
  });

  it("reports full completion only when every stage has evidence", () => {
    const r = startupProgress({
      idea: true, validation: true, registration: true,
      setup: true, launch: true, "first-sale": true,
    });
    expect(r.progressPct).toBe(100);
    expect(r.blockedAt).toBeNull();
    expect(r.launched).toBe(true);
  });
});

const allSections = {
  "executive-summary": true, market: true, operations: true, marketing: true,
  financials: true, risks: true, team: true,
} as const;

describe("business plan readiness (S09-03)", () => {
  it("balances sources against uses: 120,000 + 30,000 = 60,000 + 70,000 + 20,000", () => {
    const r = assessBusinessPlan(allSections, {
      initialInvestment: 120000, workingCapital: 30000,
      ownFunds: 60000, loan: 70000, investorFunds: 20000,
    }, true);
    expect(r.completenessPct).toBe(100);
    expect(r.usesCents).toBe(15_000_000);
    expect(r.sourcesCents).toBe(15_000_000);
    expect(r.fundingGapCents).toBe(0);
    expect(r.fundedPct).toBe(100);
    expect(r.readyForReview).toBe(true);
    expect(r.reasons).toEqual(["ready"]);
  });

  it("names the funding gap instead of plugging it: loan 50,000 leaves 20,000 short", () => {
    const r = assessBusinessPlan(allSections, {
      initialInvestment: 120000, workingCapital: 30000,
      ownFunds: 60000, loan: 50000, investorFunds: 20000,
    }, true);
    expect(r.fundingGapCents).toBe(2_000_000);
    expect(r.fundedPct).toBe(86.67);
    expect(r.readyForReview).toBe(false);
    expect(r.reasons).toEqual(["funding-gap"]);
  });

  it("weights missing sections: no risks (10) and no team (5) scores 85", () => {
    const r = assessBusinessPlan(
      { ...allSections, risks: false, team: false },
      { initialInvestment: 120000, workingCapital: 30000, ownFunds: 150000, loan: 0, investorFunds: 0 },
      true,
    );
    expect(r.completenessPct).toBe(85);
    expect(r.missingSections).toEqual(["risks", "team"]);
    expect(r.readyForReview).toBe(false);
  });

  it("a complete, funded plan on a non-viable feasibility case is still not ready", () => {
    const r = assessBusinessPlan(allSections, {
      initialInvestment: 120000, workingCapital: 30000,
      ownFunds: 60000, loan: 70000, investorFunds: 20000,
    }, false);
    expect(r.readyForReview).toBe(false);
    expect(r.reasons).toEqual(["feasibility-not-viable"]);
  });
});

describe("expansion model (S09-08)", () => {
  // Price 250, variable 150, contribution 100. Current 300 units, fixed
  // 18,000: profit 30,000 - 18,000 = 12,000/month (the S09 feasibility case).
  const base = {
    pricePerUnit: 250, variableCostPerUnit: 150, currentUnitsPerMonth: 300,
    currentMonthlyFixedCosts: 18000, workingCapitalPctOfRevenue: 15,
  };

  it("caps +50% growth at capacity 400 and prices the step costs", () => {
    const r = modelExpansion({
      ...base, growthPct: 50, capacityUnitsPerMonth: 400, additionalMonthlyFixedCosts: 6000,
    });
    expect(r.targetUnitsPerMonth).toBe(450);
    expect(r.projectedUnitsPerMonth).toBe(400);
    expect(r.capacityConstrained).toBe(true);
    expect(r.unservedUnitsPerMonth).toBe(50);
    expect(r.currentMonthlyProfitCents).toBe(1_200_000);
    // 400 x 100 - 24,000 = 16,000; incremental 4,000.
    expect(r.projectedMonthlyProfitCents).toBe(1_600_000);
    expect(r.incrementalMonthlyProfitCents).toBe(400_000);
    // New break-even: 24,000 / 100 = 240 units.
    expect(r.newBreakEvenUnitsPerMonth).toBe(240);
    // Extra working capital: 100 extra units x 250 x 15% = 3,750.
    expect(r.incrementalWorkingCapitalCents).toBe(375_000);
    // First month nets 4,000 - 3,750 = 250 after funding working capital.
    expect(r.firstMonthNetCashCents).toBe(25_000);
    expect(r.worthwhile).toBe(true);
  });

  it("names growth that step costs erase: +20% with 6,000 extra fixed adds nothing", () => {
    const r = modelExpansion({
      ...base, growthPct: 20, capacityUnitsPerMonth: 1000, additionalMonthlyFixedCosts: 6000,
    });
    expect(r.projectedUnitsPerMonth).toBe(360);
    expect(r.capacityConstrained).toBe(false);
    // 360 x 100 - 24,000 = 12,000: exactly today's profit, so no gain.
    expect(r.projectedMonthlyProfitCents).toBe(1_200_000);
    expect(r.incrementalMonthlyProfitCents).toBe(0);
    expect(r.worthwhile).toBe(false);
  });

  it("refuses expansion on a negative contribution margin", () => {
    expect(() =>
      modelExpansion({
        ...base, pricePerUnit: 140, growthPct: 50,
        capacityUnitsPerMonth: 400, additionalMonthlyFixedCosts: 0,
      }),
    ).toThrow(/price must exceed variable cost/);
  });
});
