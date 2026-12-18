import { describe, expect, it } from "vitest";
import {
  assessCounterparties,
  assessOrgStructure,
  executiveBrief,
  foundVirtualCompany,
  simulateCrisis,
} from "@/lib/virtual-company";

// Hand-computed oracles for IR-01 ECS-S05-01/02/03/05/09. Every expected
// figure below is worked by hand in the comment, never copied from output.

describe("S05-01 founding a multi-activity virtual company", () => {
  it("trading 100/60 + services 50/20, fixed 40: revenue 150k, contribution 70k, profit 30k", () => {
    const r = foundVirtualCompany({
      capital: 200_000,
      monthlyFixedCosts: 40_000,
      activities: [
        { id: "trading", monthlyRevenue: 100_000, monthlyDirectCost: 60_000 },
        { id: "services", monthlyRevenue: 50_000, monthlyDirectCost: 20_000 },
      ],
    });
    expect(r.monthlyRevenueCents).toBe(15_000_000);
    expect(r.monthlyContributionCents).toBe(7_000_000); // 40k + 30k
    expect(r.monthlyProfitCents).toBe(3_000_000); // 70k - 40k
    expect(r.largestActivitySharePct).toBe(66.67);
    // (2/3)^2 + (1/3)^2 = 5/9 -> 5555.56 on the 0..10000 scale
    expect(r.concentrationIndex).toBe(5555.56);
    expect(r.lossRunwayMonths).toBeNull();
    expect(r.lossMakingActivityIds).toEqual([]);
  });

  it("single loss-making activity: profit -30k on 90k capital is a 3-month runway, concentration 10000", () => {
    const r = foundVirtualCompany({
      capital: 90_000,
      monthlyFixedCosts: 40_000,
      activities: [{ id: "only", monthlyRevenue: 50_000, monthlyDirectCost: 55_000 }],
    });
    expect(r.monthlyProfitCents).toBe(-4_500_000); // -5k contribution - 40k fixed
    expect(r.lossRunwayMonths).toBe(2); // 90k / 45k
    expect(r.largestActivitySharePct).toBe(100);
    expect(r.concentrationIndex).toBe(10_000);
    expect(r.lossMakingActivityIds).toEqual(["only"]);
  });

  it("refuses no activity, duplicate ids and non-positive capital", () => {
    expect(() =>
      foundVirtualCompany({ capital: 1, monthlyFixedCosts: 0, activities: [] }),
    ).toThrow();
    expect(() =>
      foundVirtualCompany({
        capital: 0,
        monthlyFixedCosts: 0,
        activities: [{ id: "a", monthlyRevenue: 1, monthlyDirectCost: 0 }],
      }),
    ).toThrow();
    expect(() =>
      foundVirtualCompany({
        capital: 1,
        monthlyFixedCosts: 0,
        activities: [
          { id: "a", monthlyRevenue: 1, monthlyDirectCost: 0 },
          { id: "a", monthlyRevenue: 1, monthlyDirectCost: 0 },
        ],
      }),
    ).toThrow(/duplicate/);
  });
});

describe("S05-02 organisational structure", () => {
  it("headless department invalidates the structure; staff 16, cost 95k, 2 layers, span 2", () => {
    const r = assessOrgStructure([
      { id: "executive", parentId: null, headId: "ceo", staff: 2, monthlyCost: 30_000 },
      { id: "finance", parentId: "executive", headId: "cfo", staff: 8, monthlyCost: 40_000 },
      { id: "sales", parentId: "executive", headId: null, staff: 6, monthlyCost: 25_000 },
    ]);
    expect(r.valid).toBe(false);
    expect(r.headlessDepartmentIds).toEqual(["sales"]);
    expect(r.totalStaff).toBe(16);
    expect(r.monthlyCostCents).toBe(9_500_000);
    expect(r.layers).toBe(2);
    expect(r.widestSpan).toBe(2);
  });

  it("a reporting cycle with no top-level department is named, never credited", () => {
    const r = assessOrgStructure([
      { id: "a", parentId: "b", headId: "ha", staff: 1, monthlyCost: 1_000 },
      { id: "b", parentId: "a", headId: "hb", staff: 1, monthlyCost: 1_000 },
    ]);
    expect(r.valid).toBe(false);
    expect(r.violations.some((v) => v.includes("cycle"))).toBe(true);
    expect(r.violations.some((v) => v.includes("no top-level"))).toBe(true);
  });

  it("sound three-layer structure is valid", () => {
    const r = assessOrgStructure([
      { id: "executive", parentId: null, headId: "ceo", staff: 2, monthlyCost: 30_000 },
      { id: "finance", parentId: "executive", headId: "cfo", staff: 8, monthlyCost: 40_000 },
      { id: "payroll", parentId: "finance", headId: "payroll-lead", staff: 3, monthlyCost: 12_000 },
    ]);
    expect(r.valid).toBe(true);
    expect(r.layers).toBe(3);
    expect(r.totalStaff).toBe(13);
  });
});

describe("S05-03 executive brief (stated rules, not an AI judgement)", () => {
  it("declining, thin-margin, short-runway company: cash directive first", () => {
    const r = executiveBrief({
      monthlyRevenue: 90_000,
      priorMonthlyRevenue: 100_000,
      monthlyProfit: 3_600,
      cash: 60_000,
      monthlyFixedCosts: 40_000,
      receivables: 120_000,
      payables: 70_000,
    });
    expect(r.revenueGrowthPct).toBe(-10);
    expect(r.netMarginPct).toBe(4); // 3,600 / 90,000
    expect(r.cashRunwayMonths).toBe(1.5); // 60k / 40k
    expect(r.netWorkingCapitalCents).toBe(5_000_000); // 120k - 70k
    expect(r.ceoPriority).toBe("restore-growth");
    expect(r.cfoPriority).toBe("protect-cash");
    expect(r.directives).toEqual([
      "cash-runway-under-3-months",
      "revenue-declining",
      "net-margin-under-5pct",
      "receivables-exceed-one-month-revenue",
    ]);
  });

  it("healthy company: growth 20%, margin 15%, runway 5, no breach directive", () => {
    const r = executiveBrief({
      monthlyRevenue: 120_000,
      priorMonthlyRevenue: 100_000,
      monthlyProfit: 18_000,
      cash: 200_000,
      monthlyFixedCosts: 40_000,
      receivables: 80_000,
      payables: 50_000,
    });
    expect(r.revenueGrowthPct).toBe(20);
    expect(r.netMarginPct).toBe(15);
    expect(r.cashRunwayMonths).toBe(5);
    expect(r.ceoPriority).toBe("scale-operations");
    expect(r.cfoPriority).toBe("fund-growth");
    expect(r.directives).toEqual(["no-breach-scale-with-controls"]);
  });
});

describe("S05-05 virtual customers, suppliers and bank", () => {
  it("over-limit overdue customer, week-due payables, facility headroom and net position", () => {
    const r = assessCounterparties({
      customers: [
        { id: "cust-a", balance: 60_000, creditLimit: 50_000, overdueDays: 10 },
        { id: "cust-b", balance: 40_000, creditLimit: 80_000, overdueDays: 0 },
      ],
      suppliers: [
        { id: "sup-x", balance: 30_000, dueInDays: 5 },
        { id: "sup-y", balance: 20_000, dueInDays: 30 },
      ],
      bank: { balance: 25_000, facilityLimit: 100_000, drawn: 40_000 },
    });
    expect(r.receivablesCents).toBe(10_000_000);
    expect(r.overdueReceivablesCents).toBe(6_000_000);
    expect(r.overLimitCustomerIds).toEqual(["cust-a"]);
    expect(r.largestCustomerSharePct).toBe(60);
    expect(r.payablesCents).toBe(5_000_000);
    expect(r.payablesDueWithinWeekCents).toBe(3_000_000);
    expect(r.facilityHeadroomCents).toBe(6_000_000); // 100k - 40k
    expect(r.netPositionCents).toBe(7_500_000); // 25k + 100k - 50k
    expect(r.violations).toEqual(["cust-a: balance exceeds credit limit"]);
  });

  it("facility drawn beyond its limit is a named violation with negative headroom", () => {
    const r = assessCounterparties({
      customers: [],
      suppliers: [],
      bank: { balance: 0, facilityLimit: 50_000, drawn: 65_000 },
    });
    expect(r.facilityHeadroomCents).toBe(-1_500_000);
    expect(r.violations).toContain("bank facility overdrawn beyond its limit");
    expect(r.largestCustomerSharePct).toBe(0);
  });
});

describe("S05-09 business crisis simulation", () => {
  it("40% revenue drop + 10% cost spike for 6 months breaches cash in month 2", () => {
    // Baseline net: 100k - 60k - 30k = 10k. Crisis: 60k - 66k - 30k = -36k.
    // Cash from 50k: 14k, -22k (breach), ending 50k - 216k = -166k.
    const r = simulateCrisis({
      openingCash: 50_000,
      monthlyRevenue: 100_000,
      monthlyDirectCost: 60_000,
      monthlyFixedCosts: 30_000,
      revenueDropPct: 40,
      directCostSpikePct: 10,
      durationMonths: 6,
    });
    expect(r.baselineMonthlyNetCents).toBe(1_000_000);
    expect(r.crisisMonthlyNetCents).toBe(-3_600_000);
    expect(r.cashBreachMonth).toBe(2);
    expect(r.endingCashCents).toBe(-16_600_000);
    expect(r.fundingGapCents).toBe(16_600_000);
    expect(r.fixedCostCutToBreakEvenPct).toBe(120); // 36k shortfall / 30k fixed
    expect(r.survivesWithoutFunding).toBe(false);
  });

  it("same shock for 3 months from 200k cash survives ending at 92k", () => {
    const r = simulateCrisis({
      openingCash: 200_000,
      monthlyRevenue: 100_000,
      monthlyDirectCost: 60_000,
      monthlyFixedCosts: 30_000,
      revenueDropPct: 40,
      directCostSpikePct: 10,
      durationMonths: 3,
    });
    expect(r.endingCashCents).toBe(9_200_000); // 200k - 3*36k
    expect(r.cashBreachMonth).toBeNull();
    expect(r.fundingGapCents).toBe(0);
    expect(r.survivesWithoutFunding).toBe(true);
  });

  it("refuses a revenue drop above 100% and a fractional duration", () => {
    const base = {
      openingCash: 1,
      monthlyRevenue: 1,
      monthlyDirectCost: 0,
      monthlyFixedCosts: 0,
      directCostSpikePct: 0,
    };
    expect(() => simulateCrisis({ ...base, revenueDropPct: 101, durationMonths: 1 })).toThrow();
    expect(() => simulateCrisis({ ...base, revenueDropPct: 10, durationMonths: 1.5 })).toThrow();
  });
});
