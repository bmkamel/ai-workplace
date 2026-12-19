// Group 3 deterministic vectors. Every expected figure hand-computed from
// the cited rule; SME sign-off PENDING (see docs/reviews/group3-sme-matrix).
import { describe, expect, it } from "vitest";
import {
  PAYROLL_RULES, closeChecklist, contractPayrollClause, erpInvoiceTax,
  filingDueDates, payrollForRule, reconcileSocial, resolvePayrollRule,
} from "@/lib/country-rules";
import { closePeriod } from "@/lib/period-close";

describe("version resolution", () => {
  it("SA new cohort steps each July; legacy never steps", () => {
    expect(resolvePayrollRule("SA-new", "2026-06-30").employeeRatePct).toBe(10.25);
    expect(resolvePayrollRule("SA-new", "2026-07-01").employeeRatePct).toBe(10.75);
    expect(resolvePayrollRule("SA-new", "2028-07-01").employerRatePct).toBe(13.75);
    expect(resolvePayrollRule("SA-legacy", "2028-07-01").employerRatePct).toBe(11.75);
  });
  it("EG 2027 band is not extrapolated", () => {
    expect(() => resolvePayrollRule("EG-insured", "2027-01-15")).toThrow(/not extrapolated/);
  });
  it("every rule is SME PENDING with a source", () => {
    for (const r of PAYROLL_RULES) {
      expect(r.smeStatus).toBe("PENDING");
      expect(r.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});

describe("payroll injection + reconciliation", () => {
  it("EG NOSI 2026 ceiling: 20,000 -> base 16,700; 3,131.25 / 1,837", () => {
    const rule = resolvePayrollRule("EG-insured", "2026-03-31");
    const r = payrollForRule(rule, 20000);
    expect([r.employerCostCents, r.employeeShareCents]).toEqual([313125, 183700]);
    expect(reconcileSocial(rule, r).varianceCents).toBe(0);
  });
  it("SA legacy vs new at 10,000 (Jul 2026): 1,175/975 vs 1,275/1,075", () => {
    const legacy = payrollForRule(resolvePayrollRule("SA-legacy", "2026-07-31"), 10000);
    const fresh = payrollForRule(resolvePayrollRule("SA-new", "2026-07-31"), 10000);
    expect([legacy.employerCostCents, legacy.employeeShareCents]).toEqual([117500, 97500]);
    expect([fresh.employerCostCents, fresh.employeeShareCents]).toEqual([127500, 107500]);
  });
  it("SA ceiling 45,000 and non-Saudi hazards only", () => {
    const capped = payrollForRule(resolvePayrollRule("SA-legacy", "2026-07-31"), 50000);
    expect([capped.employerCostCents, capped.employeeShareCents]).toEqual([528750, 438750]);
    const expat = payrollForRule(resolvePayrollRule("SA-non-saudi", "2026-07-31"), 10000);
    expect([expat.employerCostCents, expat.employeeShareCents]).toEqual([20000, 0]);
  });
  it("AE 2023 below 20,000: employer cash 12.5%, government 2.5%, total 26%", () => {
    const rule = resolvePayrollRule("AE-2023", "2026-07-31");
    const r = payrollForRule(rule, 15000);
    expect([r.employerCostCents, r.governmentSupportCents, r.employeeShareCents])
      .toEqual([187500, 37500, 165000]);
    const rec = reconcileSocial(rule, r);
    expect(rec.totalCreditedCents).toBe(390000); // 15,000 x 26%
    expect(rec.varianceCents).toBe(0);
  });
  it("AE 2023 at/above 20,000: no government support", () => {
    const r = payrollForRule(resolvePayrollRule("AE-2023", "2026-07-31"), 20000);
    expect([r.employerCostCents, r.governmentSupportCents]).toEqual([300000, 0]);
  });
  it("AE 1999 (D3): cash 12.5% but credited total is 20%, cap 50,000", () => {
    const rule = resolvePayrollRule("AE-1999", "2026-07-31");
    const r = payrollForRule(rule, 60000);
    expect(r.contributoryBaseCents).toBe(5000000);
    expect([r.employerCostCents, r.governmentSupportCents, r.employeeShareCents])
      .toEqual([625000, 125000, 250000]);
    expect(reconcileSocial(rule, r).totalCreditedCents).toBe(1000000); // 50,000 x 20%
  });
});

describe("ERP, returns, contracts, close", () => {
  it("VAT injection EG 14 / SA 15 / AE 5 on 10,000 net, accounts 1150/2050", () => {
    expect(erpInvoiceTax("EG", 10000).taxCents).toBe(140000);
    expect(erpInvoiceTax("SA", 10000).taxCents).toBe(150000);
    expect(erpInvoiceTax("AE", 10000).taxCents).toBe(50000);
    expect(erpInvoiceTax("AE", 10000).outputVatAccount).toBe("2050");
  });
  it("due dates: EG Jan period -> 28 Feb; AE +28d; SA annual +120d", () => {
    expect(filingDueDates("EG", "2026-01-31").vatReturnDue).toBe("2026-02-28");
    expect(filingDueDates("AE", "2026-01-31").vatReturnDue).toBe("2026-02-28");
    expect(filingDueDates("SA", "2026-12-31").annualReturnDue).toBe("2027-04-30");
    expect(filingDueDates("AE", "2026-12-31").annualReturnDue).toBe("2027-09-30");
    expect(filingDueDates("SA", "2026-01-31").socialRemittanceDue).toBe("2026-02-15");
  });
  it("contract clause pins the rule version in force at start", () => {
    expect(contractPayrollClause("SA-new", "2026-08-01").ruleId).toBe("SA-GOSI-NEW-2026-07-01");
    expect(contractPayrollClause("AE-1999", "2026-08-01").en).toContain("PENDING");
  });
  it("close checklist blocks on recon/remit/VAT and payroll TB closes", () => {
    const items = closeChecklist("EG", "2026-01-31");
    expect(items.filter((i) => i.blocksClose)).toHaveLength(3);
    // TB from EG ceiling payroll: Dr 6010 20,000 + 6013 3,131.25;
    // Cr 2070 18,163 + 2071 4,968.25; equity plug is cash-funded capital.
    const closed = closePeriod([
      { code: "1020", labelEn: "Bank", labelAr: "بنك", type: "asset", debit: 23131.25, credit: 0 },
      { code: "6010", labelEn: "Salaries", labelAr: "رواتب", type: "expense", debit: 20000, credit: 0 },
      { code: "6013", labelEn: "Social employer", labelAr: "تأمينات", type: "expense", debit: 3131.25, credit: 0 },
      { code: "2070", labelEn: "Salaries payable", labelAr: "رواتب مستحقة", type: "liability", debit: 0, credit: 18163 },
      { code: "2071", labelEn: "Social payable", labelAr: "تأمينات مستحقة", type: "liability", debit: 0, credit: 4968.25 },
      { code: "3010", labelEn: "Capital", labelAr: "رأس مال", type: "equity", debit: 0, credit: 23131.25 },
    ]);
    expect(closed.netIncomeCents).toBe(-2313125);
    expect(closed.postCloseDebitCents).toBe(closed.postCloseCreditCents);
  });
});
