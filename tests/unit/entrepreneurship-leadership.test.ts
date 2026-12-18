import { describe, expect, it } from "vitest";
import {
  assessBoardMeeting,
  assessFinancialLeadership,
  simulateExecutiveDecision,
} from "@/lib/entrepreneurship";

// Hand-computed oracles for IR-01 ECS-S09-09/10/11. Expected figures are
// worked by hand in the comments, never copied from the implementation.

describe("executive decision simulation (S09-09)", () => {
  const base = {
    openingCash: 50000,
    unitsPerMonth: 300,
    pricePerUnit: 250,
    variableCostPerUnit: 150,
    monthlyFixedCosts: 18000,
    months: 3,
  };

  it("prices a price rise with volume loss through profit and cash", () => {
    // Baseline: (250-150)*300 - 18,000 = 12,000.
    // Decision: price 275, units 270, contribution 125*270 - 18,000 = 15,750.
    // Revenue 275*270 = 74,250; margin 15,750/74,250 = 21.21%.
    // Cash after 3 months: 50,000 + 3*15,750 = 97,250.
    const r = simulateExecutiveDecision({
      ...base,
      priceChangePct: 10,
      volumeChangePct: -10,
      fixedCostChangePct: 0,
    });
    expect(r.baselineMonthlyProfitCents).toBe(1_200_000);
    expect(r.projectedUnitsPerMonth).toBe(270);
    expect(r.projectedMonthlyRevenueCents).toBe(7_425_000);
    expect(r.projectedMonthlyProfitCents).toBe(1_575_000);
    expect(r.incrementalMonthlyProfitCents).toBe(375_000);
    expect(r.projectedMarginPct).toBe(21.21);
    expect(r.cashAfterPeriodCents).toBe(9_725_000);
    expect(r.cashRunwayMonths).toBeNull();
    expect(r.verdict).toBe("improves-profit");
  });

  it("names a revenue-growing decision that destroys profit", () => {
    // Price 225, units 390: revenue 87,750 (up from 75,000) but
    // contribution 75*390 - 18,000 = 11,250, below the 12,000 baseline.
    const r = simulateExecutiveDecision({
      ...base,
      priceChangePct: -10,
      volumeChangePct: 30,
      fixedCostChangePct: 0,
    });
    expect(r.projectedMonthlyRevenueCents).toBe(8_775_000);
    expect(r.projectedMonthlyProfitCents).toBe(1_125_000);
    expect(r.incrementalMonthlyProfitCents).toBe(-75_000);
    expect(r.verdict).toBe("destroys-profit");
  });

  it("reports cash runway when the decision turns loss-making", () => {
    // Price 200, units 360, fixed 19,800: 50*360 - 19,800 = -1,800/month.
    // Cash 50,000 - 3*1,800 = 44,600; runway 50,000/1,800 = 27.78 months.
    const r = simulateExecutiveDecision({
      ...base,
      priceChangePct: -20,
      volumeChangePct: 20,
      fixedCostChangePct: 10,
    });
    expect(r.projectedMonthlyProfitCents).toBe(-180_000);
    expect(r.projectedMarginPct).toBe(-2.5);
    expect(r.cashAfterPeriodCents).toBe(4_460_000);
    expect(r.cashRunwayMonths).toBe(27.78);
  });

  it("refuses impossible levers instead of repairing them", () => {
    expect(() =>
      simulateExecutiveDecision({ ...base, priceChangePct: -100, volumeChangePct: 0, fixedCostChangePct: 0 }),
    ).toThrow(/price change/);
    expect(() =>
      simulateExecutiveDecision({ ...base, months: 0, priceChangePct: 0, volumeChangePct: 0, fixedCostChangePct: 0 }),
    ).toThrow(/months/);
  });
});

describe("board meeting governance (S09-10)", () => {
  it("passes an ordinary motion with quorum after excluding a conflicted director", () => {
    // Board 7: quorum 4. Present 6, conflicted 1, eligible 5.
    // Ordinary majority of 5 is 3; 3 for, 2 against passes. Actions 4/5 = 80%.
    const r = assessBoardMeeting({
      totalDirectors: 7,
      presentDirectors: 6,
      conflictedDirectors: 1,
      votesFor: 3,
      votesAgainst: 2,
      abstentions: 0,
      reservedMatter: false,
      actionItems: 5,
      actionItemsWithOwnerAndDueDate: 4,
    });
    expect(r.quorumRequired).toBe(4);
    expect(r.eligibleDirectors).toBe(5);
    expect(r.quorumMet).toBe(true);
    expect(r.votesRequired).toBe(3);
    expect(r.motionPassed).toBe(true);
    expect(r.outcome).toBe("passed");
    expect(r.actionRegisterCompletePct).toBe(80);
  });

  it("requires three quarters of eligible directors for a reserved matter", () => {
    // Same meeting, reserved: ceil(5*3/4) = 4 votes needed; 3 is not enough.
    const r = assessBoardMeeting({
      totalDirectors: 7,
      presentDirectors: 6,
      conflictedDirectors: 1,
      votesFor: 3,
      votesAgainst: 2,
      abstentions: 0,
      reservedMatter: true,
      actionItems: 0,
      actionItemsWithOwnerAndDueDate: 0,
    });
    expect(r.votesRequired).toBe(4);
    expect(r.motionPassed).toBe(false);
    expect(r.outcome).toBe("failed-vote");
    expect(r.actionRegisterCompletePct).toBe(100);
  });

  it("cannot pass anything without quorum, however unanimous", () => {
    // Board 7 needs 4 eligible; only 3 present, all in favour: still invalid.
    const r = assessBoardMeeting({
      totalDirectors: 7,
      presentDirectors: 3,
      conflictedDirectors: 0,
      votesFor: 3,
      votesAgainst: 0,
      abstentions: 0,
      reservedMatter: false,
      actionItems: 2,
      actionItemsWithOwnerAndDueDate: 2,
    });
    expect(r.quorumMet).toBe(false);
    expect(r.motionPassed).toBe(false);
    expect(r.outcome).toBe("no-quorum");
  });

  it("refuses votes from conflicted or absent directors", () => {
    // Present 5, conflicted 2: only 3 may vote; 4 votes cast is impossible.
    expect(() =>
      assessBoardMeeting({
        totalDirectors: 7,
        presentDirectors: 5,
        conflictedDirectors: 2,
        votesFor: 4,
        votesAgainst: 0,
        abstentions: 0,
        reservedMatter: false,
        actionItems: 0,
        actionItemsWithOwnerAndDueDate: 0,
      }),
    ).toThrow(/eligible/);
  });
});

describe("owner financial leadership (S09-11)", () => {
  it("scores the five areas and names the weakest", () => {
    // Current ratio 200/100 = 2 (100). Debt/equity 150/300 = 0.5 (100).
    // Gross margin 480/1,200 = 40%, net 120/1,200 = 10% (band 0-15 => 67).
    // Runway 60/30 = 2 months (band 1-6 => 20).
    // Receivables days 100/1,200*365 = 30.4 (collections band => 99).
    // Score (100+100+67+20+99)/5 = 77.2 => 77; weakest is cash runway.
    const r = assessFinancialLeadership({
      currentAssets: 200000,
      currentLiabilities: 100000,
      totalDebt: 150000,
      equity: 300000,
      annualRevenue: 1200000,
      grossProfit: 480000,
      netProfit: 120000,
      cash: 60000,
      monthlyCashOutflow: 30000,
      receivables: 100000,
    });
    expect(r.currentRatio).toBe(2);
    expect(r.debtToEquity).toBe(0.5);
    expect(r.grossMarginPct).toBe(40);
    expect(r.netMarginPct).toBe(10);
    expect(r.cashRunwayMonths).toBe(2);
    expect(r.receivablesDays).toBe(30.4);
    expect(r.areaScores).toEqual({
      liquidity: 100,
      leverage: 100,
      margin: 67,
      "cash-runway": 20,
      collections: 99,
    });
    expect(r.scorePct).toBe(77);
    expect(r.weakestArea).toBe("cash-runway");
  });

  it("never invents a ratio with a zero or negative denominator", () => {
    const r = assessFinancialLeadership({
      currentAssets: 50000,
      currentLiabilities: 0,
      totalDebt: 200000,
      equity: -10000,
      annualRevenue: 0,
      grossProfit: 0,
      netProfit: -5000,
      cash: 90000,
      monthlyCashOutflow: 0,
      receivables: 0,
    });
    expect(r.currentRatio).toBeNull();
    expect(r.debtToEquity).toBeNull();
    expect(r.grossMarginPct).toBeNull();
    expect(r.netMarginPct).toBeNull();
    expect(r.cashRunwayMonths).toBeNull();
    expect(r.receivablesDays).toBeNull();
    // Negative equity scores leverage 0 and is named the weakest area.
    expect(r.areaScores.leverage).toBe(0);
    expect(r.weakestArea).toBe("leverage");
  });

  it("scores a loss-making margin at zero", () => {
    const r = assessFinancialLeadership({
      currentAssets: 200000,
      currentLiabilities: 100000,
      totalDebt: 0,
      equity: 300000,
      annualRevenue: 1000000,
      grossProfit: 200000,
      netProfit: -50000,
      cash: 180000,
      monthlyCashOutflow: 30000,
      receivables: 50000,
    });
    expect(r.netMarginPct).toBe(-5);
    expect(r.areaScores.margin).toBe(0);
    expect(r.weakestArea).toBe("margin");
  });
});
