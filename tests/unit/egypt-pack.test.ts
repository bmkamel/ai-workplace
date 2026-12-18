import { describe, it, expect } from "vitest";
import {
  EGYPT_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASKS, COUNTRY_TASK_PARAMS } from "../../src/data/country-tasks";

// Egypt is first in Bassem's Arab/Gulf-first order. This test is the
// stabilisation proof for the pack: official figures, simulator
// injection and graded-task answers must agree with each other.
describe("Egypt country pack (EG) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official sources, review date", () => {
    expect(EGYPT_PACK.code).toBe("EG");
    expect(getCountryPack("مصر")?.currency.code).toBe("EGP");
    expect(EGYPT_PACK.sections).toHaveLength(6);
    expect(EGYPT_PACK.sections.map((s) => s.id)).toContain("accounting-records-audit");
    expect(EGYPT_PACK.sections.map((s) => s.id)).toContain("work-language");
    expect(EGYPT_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(EGYPT_PACK.sources.some((s) => s.url.includes("nosi.gov.eg"))).toBe(true);
    expect(EGYPT_PACK.sources.some((s) => s.url.includes("eta.gov.eg"))).toBe(true);
    expect(EGYPT_PACK.reviewedAt).toBe("2026-12-17");
  });

  it("simulator injection: VAT 14% to 1150/2050, corporate tax 22.5%", () => {
    expect(EGYPT_PACK.simulation).toMatchObject({
      vatRatePercent: 14,
      vatInForce: true,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
      corporateTaxRatePercent: 22.5,
    });
    expect(simulationTaxForInvoice("EG", 200000)).toMatchObject({
      tax: 28000,
      gross: 228000,
    });
  });

  it("NOSI 2026 insurable-wage band clamps the graded payroll task", () => {
    // Official NOSI announcement: EGP 2,700 min / 16,700 max from 2026-01-01.
    expect(COUNTRY_TASK_PARAMS.EG.insurableWageMinMonthly).toBe(2700);
    expect(COUNTRY_TASK_PARAMS.EG.insurableWageMaxMonthly).toBe(16700);
    expect(COUNTRY_TASK_PARAMS.EG.exampleSalary).toBeGreaterThan(16700);
    const payroll = COUNTRY_TASKS.find((t) => t.id === "country-eg-payroll-social");
    // 16,700 x 18.75% = 3,131.25 (not 20,000 x 18.75% = 3,750).
    expect(payroll?.expectedAnswer).toBe(3131.25);
    expect(payroll?.scenario.ar).toContain("16,700");
    expect(payroll?.explanation.ar).toContain("3,131.25");
    // Employee share also clamps: 16,700 x 11% = 1,837.
    expect(payroll?.scenario.ar).toContain("1,837");
    const invoice = COUNTRY_TASKS.find((t) => t.id === "country-eg-invoice-tax");
    expect(invoice?.expectedAnswer).toBe(28000);
    const eos = COUNTRY_TASKS.find((t) => t.id === "country-eg-end-of-service");
    // No separate Gulf gratuity: EOS reward sits inside NOSI rates.
    expect(eos?.expectedAnswer).toBe(0);
    const filing = COUNTRY_TASKS.find((t) => t.id === "country-eg-filing-deadline");
    expect(filing?.expectedAnswer).toBe(28); // Jan 2026 period -> due 28 Feb 2026 (calendar rule, IR-10)
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "EG")).toHaveLength(12);
    const floor = COUNTRY_TASKS.find((t) => t.id === "country-eg-nosi-floor");
    expect(floor?.expectedAnswer).toBe(506.25); // 2,700 floor x 18.75%
    expect(COUNTRY_TASKS.find((t) => t.id === "country-eg-machinery-vat")?.expectedAnswer).toBe(100000);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-eg-corporate-tax")?.expectedAnswer).toBe(900000);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-eg-withholding-nonresident")?.expectedAnswer).toBe(100000);
    expect(COUNTRY_TASKS.find((t) => t.id === "country-eg-credit-note-vat")?.expectedAnswer).toBe(7000);
    // Salary tax: base 300,000 after exemption; 0+1,500+2,250+26,000+22,500.
    const salaryTax = COUNTRY_TASKS.find((t) => t.id === "country-eg-salary-tax-bands");
    expect(salaryTax?.expectedAnswer).toBe(52250);
    expect(salaryTax?.explanation.ar).toContain("52,250");
  });
});
