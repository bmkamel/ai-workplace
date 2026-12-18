// ECS-S04-05 (payroll/HR) and ECS-S04-08 (budgets/financial planning):
// independent cases with hand-computed expected figures. Country figures
// are the packs' already-proven official inputs (Egypt NOSI 18.75%/11%
// band EGP 2,700-16,700 for 2026; UAE GPSSA Decree-Law 57/2023 private
// sector 15%/11% with 2.5% government support below AED 20,000), injected
// into the engine rather than hard-coded in it.
import { describe, expect, it } from "vitest";
import { budgetVariance, computePayroll, flexibleBudget } from "@/lib/payroll-budget";

const balanced = (r: ReturnType<typeof computePayroll>) =>
  r.journal.reduce((s, l) => s + l.debitCents, 0) ===
  r.journal.reduce((s, l) => s + l.creditCents, 0);

describe("ECS-S04-05 payroll journal", () => {
  it("Egypt NOSI at the ceiling: gross 20,000, base capped 16,700", () => {
    // Employer 16,700 x 18.75% = 3,131.25; employee 16,700 x 11% = 1,837.
    // Net = 20,000 - 1,837 - 1,500 tax withheld = 16,663.
    const r = computePayroll({
      gross: 20000, baseFloor: 2700, baseCeiling: 16700,
      employerRatePct: 18.75, employeeRatePct: 11, taxWithheld: 1500,
    });
    expect(r.contributoryBaseCents).toBe(1670000);
    expect(r.employerCostCents).toBe(313125);
    expect(r.employeeShareCents).toBe(183700);
    expect(r.netPayCents).toBe(1666300);
    expect(r.socialPayableCents).toBe(496825);
    expect(r.totalEmployerCostCents).toBe(2313125);
    expect(r.journal.map((l) => [l.account, l.debitCents, l.creditCents])).toEqual([
      ["6010", 2000000, 0],
      ["6013", 313125, 0],
      ["2070", 0, 1666300],
      ["2071", 0, 496825],
      ["2060", 0, 150000],
    ]);
    expect(balanced(r)).toBe(true);
  });

  it("Egypt NOSI at the floor: gross 2,000 is insured on 2,700, not on 2,000", () => {
    // Employer 2,700 x 18.75% = 506.25; employee 2,700 x 11% = 297; net 1,703.
    const r = computePayroll({
      gross: 2000, baseFloor: 2700, baseCeiling: 16700,
      employerRatePct: 18.75, employeeRatePct: 11,
    });
    expect(r.employerCostCents).toBe(50625);
    expect(r.employeeShareCents).toBe(29700);
    expect(r.netPayCents).toBe(170300);
    expect(balanced(r)).toBe(true);
  });

  it("UAE GPSSA with government support: employer remits 12.5%, not 15%", () => {
    // Base 15,000: employer share 2,250, government bears 375, employer
    // cost/remittance 1,875; employee 1,650; net 13,350; social payable 3,525.
    const r = computePayroll({
      gross: 15000, baseFloor: 3000, baseCeiling: 70000,
      employerRatePct: 15, employeeRatePct: 11, governmentSupportRatePct: 2.5,
    });
    expect(r.employerShareCents).toBe(225000);
    expect(r.governmentSupportCents).toBe(37500);
    expect(r.employerCostCents).toBe(187500);
    expect(r.employeeShareCents).toBe(165000);
    expect(r.netPayCents).toBe(1335000);
    expect(r.socialPayableCents).toBe(352500);
    expect(balanced(r)).toBe(true);
  });

  it("refuses deductions above gross, support above employer share, inverted band", () => {
    expect(() =>
      computePayroll({ gross: 1000, employerRatePct: 15, employeeRatePct: 11, taxWithheld: 950 }),
    ).toThrow(/exceed gross/);
    expect(() =>
      computePayroll({ gross: 1000, employerRatePct: 15, employeeRatePct: 11, governmentSupportRatePct: 16 }),
    ).toThrow(/cannot exceed the employer/);
    expect(() =>
      computePayroll({ gross: 1000, baseFloor: 5000, baseCeiling: 4000, employerRatePct: 15, employeeRatePct: 11 }),
    ).toThrow(/floor cannot exceed/);
    expect(() =>
      computePayroll({ gross: -1, employerRatePct: 15, employeeRatePct: 11 }),
    ).toThrow(/non-negative/);
  });
});

describe("ECS-S04-08 budgets and financial planning", () => {
  it("variance sign is not favourability: revenue shortfall adverse, expense saving favourable", () => {
    const r = budgetVariance([
      { account: "4011", kind: "revenue", budget: 500000, actual: 460000 },
      { account: "6010", kind: "expense", budget: 300000, actual: 285000 },
    ]);
    // Revenue -40,000 (-8%) adverse; expense -15,000 (-5%) favourable.
    expect(r.lines[0]).toMatchObject({ varianceCents: -4000000, variancePct: -8, favourable: false });
    expect(r.lines[1]).toMatchObject({ varianceCents: -1500000, variancePct: -5, favourable: true });
    // Budgeted profit 200,000; actual 175,000; profit variance -25,000.
    expect(r.budgetedProfitCents).toBe(20000000);
    expect(r.actualProfitCents).toBe(17500000);
    expect(r.profitVarianceCents).toBe(-2500000);
  });

  it("zero budget reports a null percentage, never a fabricated one", () => {
    const r = budgetVariance([{ account: "6070", kind: "expense", budget: 0, actual: 5000 }]);
    expect(r.lines[0].variancePct).toBeNull();
    expect(r.lines[0].favourable).toBe(false);
  });

  it("flexible budget separates volume from spending; the parts sum to the total", () => {
    // Fixed 50,000 + 20/unit. Static (10,000 units) 250,000; flexible
    // (9,000 units) 230,000; actual cost 242,000.
    // Spending +12,000 adverse, volume -20,000, total -8,000.
    const r = flexibleBudget({
      fixedCost: 50000, variableCostPerUnit: 20,
      budgetedUnits: 10000, actualUnits: 9000, actualCost: 242000,
    });
    expect(r.staticBudgetCents).toBe(25000000);
    expect(r.flexibleBudgetCents).toBe(23000000);
    expect(r.spendingVarianceCents).toBe(1200000);
    expect(r.volumeVarianceCents).toBe(-2000000);
    expect(r.totalVarianceCents).toBe(-800000);
    expect(r.spendingVarianceCents + r.volumeVarianceCents).toBe(r.totalVarianceCents);
  });
});
