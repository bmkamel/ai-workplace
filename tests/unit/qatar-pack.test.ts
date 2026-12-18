import { describe, it, expect } from "vitest";
import {
  QATAR_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import {
  COUNTRY_TASKS,
  gradeCountryTask,
} from "../../src/data/country-tasks";

// Qatar is next in the Arab/Gulf order after Kuwait. This test is the
// stabilisation proof: pack figures, simulator injection and
// graded-task answers must agree, with the common traps failing.
describe("Qatar country pack (QA) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official sources", () => {
    expect(QATAR_PACK.code).toBe("QA");
    expect(getCountryPack("قطر")?.currency.code).toBe("QAR");
    expect(QATAR_PACK.sections).toHaveLength(6);
    expect(QATAR_PACK.filingCalendar.length).toBeGreaterThanOrEqual(4);
    expect(QATAR_PACK.sources.some((s) => s.url.includes("gta.gov.qa"))).toBe(true);
    expect(QATAR_PACK.sources.some((s) => s.url.includes("grsia.gov.qa"))).toBe(true);
    expect(QATAR_PACK.reviewedAt >= "2026-12-17").toBe(true); // deepen layer stamps shared review date
  });

  it("simulator injection: no VAT in force, nothing posts to 1150/2050", () => {
    expect(QATAR_PACK.simulation).toMatchObject({
      vatRatePercent: 0,
      vatInForce: false,
      inputVatAccount: null,
      outputVatAccount: null,
      corporateTaxRatePercent: 10,
    });
    expect(simulationTaxForInvoice("QA", 10000)).toMatchObject({
      tax: 0,
      gross: 10000,
    });
    expect(gradeCountryTask("country-qa-no-vat-invoice", 0)?.correct).toBe(true);
    expect(gradeCountryTask("country-qa-no-vat-invoice", 500)?.correct).toBe(false); // GCC 5% trap
  });

  it("deep-focus extras: GRSIA ceiling/housing, mixed tax, WHT, excise, EOS", () => {
    const byId = (id: string) => COUNTRY_TASKS.find((t) => t.id === id);
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "QA")).toHaveLength(12);
    // GRSIA ceiling: 100,000 x 14% = 14,000, not 120,000 x 14% = 16,800.
    expect(byId("country-qa-grsia-ceiling")?.expectedAnswer).toBe(14000);
    expect(gradeCountryTask("country-qa-grsia-ceiling", 16800)?.correct).toBe(false);
    // Housing cap: (15,000 + 1,000 + 6,000) x 7% = 1,540, not 1,750.
    expect(byId("country-qa-grsia-housing-cap")?.expectedAnswer).toBe(1540);
    expect(gradeCountryTask("country-qa-grsia-housing-cap", 1750)?.correct).toBe(false);
    // Mixed ownership: 49% of 2,000,000 x 10% = 98,000, not 200,000.
    expect(byId("country-qa-mixed-ownership-tax")?.expectedAnswer).toBe(98000);
    expect(gradeCountryTask("country-qa-mixed-ownership-tax", 200000)?.correct).toBe(false);
    // Final withholding 5% of gross technical-service fees.
    expect(byId("country-qa-withholding-services")?.expectedAnswer).toBe(20000);
    // Excise: energy drinks 100%; sweetened volumetric 1.06/litre.
    expect(byId("country-qa-excise-energy")?.expectedAnswer).toBe(50000);
    expect(gradeCountryTask("country-qa-excise-energy", 25000)?.correct).toBe(false);
    expect(byId("country-qa-excise-sweetened")?.expectedAnswer).toBe(10600);
    // EOS on basic alone: weekly 3,000 x 3 x 6 = 54,000 (Art. 54).
    expect(byId("country-qa-eos-basic")?.expectedAnswer).toBe(54000);
    expect(gradeCountryTask("country-qa-eos-basic", 66462)?.correct).toBe(false);
  });
});
