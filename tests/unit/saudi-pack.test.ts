import { describe, it, expect } from "vitest";
import {
  SAUDI_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { COUNTRY_TASKS, COUNTRY_TASK_PARAMS } from "../../src/data/country-tasks";

// Saudi is second in Bassem's Arab/Gulf-first order, after Egypt. This
// test is the stabilisation proof for the pack: official figures,
// simulator injection and graded-task answers must agree.
describe("Saudi country pack (SA) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official sources, review date", () => {
    expect(SAUDI_PACK.code).toBe("SA");
    expect(getCountryPack("السعودية")?.currency.code).toBe("SAR");
    expect(SAUDI_PACK.sections).toHaveLength(6);
    expect(SAUDI_PACK.sections.map((s) => s.id)).toContain("accounting-records-audit");
    expect(SAUDI_PACK.sections.map((s) => s.id)).toContain("work-language");
    expect(SAUDI_PACK.filingCalendar.length).toBeGreaterThanOrEqual(5);
    expect(SAUDI_PACK.sources.some((s) => s.url.includes("zatca.gov.sa"))).toBe(true);
    expect(SAUDI_PACK.sources.some((s) => s.url.includes("gosi.gov.sa"))).toBe(true);
    expect(SAUDI_PACK.reviewedAt).toBe("2026-12-17");
  });

  it("simulator injection: VAT 15% to 1150/2050, never 2100", () => {
    expect(SAUDI_PACK.simulation).toMatchObject({
      vatRatePercent: 15,
      vatInForce: true,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
    });
    expect(simulationTaxForInvoice("SA", 500000)).toMatchObject({
      tax: 75000,
      gross: 575000,
    });
  });

  it("GOSI contributory-wage band clamps the graded payroll task", () => {
    // GOSI band for Saudis: SAR 1,500 min / 45,000 max (basic + housing).
    expect(COUNTRY_TASK_PARAMS.SA.insurableWageMinMonthly).toBe(1500);
    expect(COUNTRY_TASK_PARAMS.SA.insurableWageMaxMonthly).toBe(45000);
    expect(COUNTRY_TASK_PARAMS.SA.exampleSalary).toBeGreaterThan(45000);
    const payroll = COUNTRY_TASKS.find((t) => t.id === "country-sa-payroll-social");
    // 45,000 x 11.75% = 5,287.50 (not 50,000 x 11.75% = 5,875).
    expect(payroll?.expectedAnswer).toBe(5287.5);
    expect(payroll?.scenario.ar).toContain("45,000");
    expect(payroll?.scenario.ar).toContain("4,387.5");
    expect(payroll?.explanation.ar).toContain("5,287.5");
    const invoice = COUNTRY_TASKS.find((t) => t.id === "country-sa-invoice-tax");
    expect(invoice?.expectedAnswer).toBe(75000);
    const eos = COUNTRY_TASKS.find((t) => t.id === "country-sa-end-of-service");
    // Half month per year x 4 years on SAR 50,000 last wage.
    expect(eos?.expectedAnswer).toBe(100000);
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "SA")).toHaveLength(12);
  });

  it("deep-focus extras: GOSI cohorts, zakat, mixed ownership, WHT, ZATCA notes", () => {
    const byId = (id: string) => COUNTRY_TASKS.find((t) => t.id === id);
    // New entrant Jul 2026: employer 12.75% of 10,000; legacy trap 1,175 fails.
    expect(byId("country-sa-gosi-new-entrant")?.expectedAnswer).toBe(1275);
    expect(byId("country-sa-gosi-non-saudi")?.expectedAnswer).toBe(200);
    // Zakat on base 4,000,000 x 2.5%, not on profit 1,000,000.
    expect(byId("country-sa-zakat-base")?.expectedAnswer).toBe(100000);
    // Mixed: 120,000 income tax + 40,000 zakat.
    expect(byId("country-sa-mixed-ownership")?.expectedAnswer).toBe(160000);
    expect(byId("country-sa-withholding-management")?.expectedAnswer).toBe(100000);
    expect(byId("country-sa-zatca-credit-note")?.expectedAnswer).toBe(30000);
    // 300,000 output - 30,000 credit note - 120,000 input.
    expect(byId("country-sa-vat-return-reconciliation")?.expectedAnswer).toBe(150000);
    // Full award 54,000, resignation at 7 years takes two-thirds.
    expect(byId("country-sa-eos-resignation")?.expectedAnswer).toBe(36000);
  });
});
