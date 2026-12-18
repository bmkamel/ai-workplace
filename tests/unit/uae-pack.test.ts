import { describe, it, expect } from "vitest";
import {
  UAE_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASKS, COUNTRY_TASK_PARAMS } from "../../src/data/country-tasks";

// UAE is third in Bassem's Arab/Gulf-first order, after Egypt and Saudi.
// This test is the stabilisation proof: official FTA/GPSSA figures,
// simulator injection and graded-task answers must agree.
describe("UAE country pack (AE) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official FTA/GPSSA sources", () => {
    expect(UAE_PACK.code).toBe("AE");
    expect(getCountryPack("الإمارات")?.currency.code).toBe("AED");
    expect(UAE_PACK.sections).toHaveLength(6);
    expect(UAE_PACK.sections.map((s) => s.id)).toContain("accounting-records-audit");
    expect(UAE_PACK.sections.map((s) => s.id)).toContain("work-language");
    expect(UAE_PACK.filingCalendar.length).toBeGreaterThanOrEqual(7);
    expect(UAE_PACK.sources.some((s) => s.url.includes("tax.gov.ae"))).toBe(true);
    expect(UAE_PACK.sources.some((s) => s.url.includes("gpssa.gov.ae"))).toBe(true);
    expect(UAE_PACK.reviewedAt).toBe("2026-12-17");
    const payroll = UAE_PACK.sections.find((s) => s.id === "payroll");
    const payrollText = payroll?.points.map((p) => p.en).join(" ") ?? "";
    // GPSSA two regimes, caps and deadlines must stay in the pack.
    expect(payrollText).toContain("11%");
    expect(payrollText).toContain("70,000");
    expect(payrollText).toContain("30 days");
    expect(payrollText).toContain("15th");
    const tax = UAE_PACK.sections.find((s) => s.id === "corporate-tax");
    const taxText = tax?.points.map((p) => p.en).join(" ") ?? "";
    expect(taxText).toContain("Excise");
    expect(taxText).toContain("1.09");
  });

  it("simulator injection: VAT 5% to 1150/2050, corporate tax 9%", () => {
    expect(UAE_PACK.simulation).toMatchObject({
      vatRatePercent: 5,
      vatInForce: true,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
      corporateTaxRatePercent: 9,
    });
    expect(simulationTaxForInvoice("AE", 800000)).toMatchObject({
      tax: 40000,
      gross: 840000,
    });
  });

  it("GPSSA 2023 band clamps the graded payroll task; EOS stays expatriate", () => {
    // Decree-Law 57/2023 private sector: AED 3,000-70,000 contribution
    // salary, employer 15%, employee 11%; no 2.5% government support at
    // or above AED 20,000.
    expect(COUNTRY_TASK_PARAMS.AE.insurableWageMinMonthly).toBe(3000);
    expect(COUNTRY_TASK_PARAMS.AE.insurableWageMaxMonthly).toBe(70000);
    expect(COUNTRY_TASK_PARAMS.AE.exampleSalary).toBeGreaterThan(70000);
    const payroll = COUNTRY_TASKS.find((t) => t.id === "country-ae-payroll-social");
    // 70,000 x 15% = 10,500 (not 80,000 x 15% = 12,000).
    expect(payroll?.expectedAnswer).toBe(10500);
    expect(payroll?.scenario.ar).toContain("70,000");
    expect(payroll?.scenario.ar).toContain("7,700");
    const invoice = COUNTRY_TASKS.find((t) => t.id === "country-ae-invoice-tax");
    expect(invoice?.expectedAnswer).toBe(40000);
    const eos = COUNTRY_TASKS.find((t) => t.id === "country-ae-end-of-service");
    // Expatriate gratuity: 10,000 basic x 0.7 month/year x 4 years.
    expect(eos?.expectedAnswer).toBe(28000);
    const filing = COUNTRY_TASKS.find((t) => t.id === "country-ae-filing-deadline");
    expect(filing?.expectedAnswer).toBe(28);
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "AE")).toHaveLength(12);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-gpssa-gov-support")?.expectedAnswer).toBe(1875);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-corporate-tax")?.expectedAnswer).toBe(90000);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-excise-sweetened")?.expectedAnswer).toBe(15800);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-eos-over-five")?.expectedAnswer).toBe(66000);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-gpssa-legacy-1999")?.expectedAnswer).toBe(6250);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-ae-gpssa-late-registration")?.expectedAnswer).toBe(7200);
  });
});
