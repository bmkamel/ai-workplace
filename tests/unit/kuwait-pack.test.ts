import { describe, it, expect } from "vitest";
import {
  KUWAIT_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import {
  COUNTRY_TASKS,
  gradeCountryTask,
} from "../../src/data/country-tasks";

// Kuwait is next in the Arab/Gulf order after Egypt/Saudi/UAE. This
// test is the stabilisation proof: pack figures, simulator injection
// and graded-task answers must agree, with the common traps failing.
describe("Kuwait country pack (KW) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official sources, 3-decimal KWD", () => {
    expect(KUWAIT_PACK.code).toBe("KW");
    expect(getCountryPack("الكويت")?.currency.code).toBe("KWD");
    expect(KUWAIT_PACK.sections).toHaveLength(6);
    expect(KUWAIT_PACK.filingCalendar.length).toBeGreaterThanOrEqual(4);
    expect(KUWAIT_PACK.sources.some((s) => s.url.includes("mof.gov.kw"))).toBe(true);
    expect(KUWAIT_PACK.sources.some((s) => s.url.includes("pifss.gov.kw"))).toBe(true);
    expect(KUWAIT_PACK.simulation?.currencyDecimals).toBe(3);
  });

  it("simulator injection: no VAT in force, nothing posts to 1150/2050", () => {
    expect(KUWAIT_PACK.simulation).toMatchObject({
      vatRatePercent: 0,
      vatInForce: false,
      inputVatAccount: null,
      outputVatAccount: null,
      corporateTaxRatePercent: 15,
    });
    expect(simulationTaxForInvoice("KW", 10000)).toMatchObject({
      tax: 0,
      gross: 10000,
    });
    expect(gradeCountryTask("country-kw-no-vat-invoice", 0)?.correct).toBe(true);
    expect(gradeCountryTask("country-kw-no-vat-invoice", 500)?.correct).toBe(false); // GCC 5% trap
  });

  it("deep-focus extras: PIFSS ceiling/tier, foreign tax, levies, retention, EOS", () => {
    const byId = (id: string) => COUNTRY_TASKS.find((t) => t.id === id);
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "KW")).toHaveLength(12);
    // PIFSS ceiling: 2,750 x 11.5% = 316.250, not 3,500 x 11.5% = 402.500.
    expect(byId("country-kw-pifss-ceiling")?.expectedAnswer).toBe(316.25);
    expect(gradeCountryTask("country-kw-pifss-ceiling", 402.5)?.correct).toBe(false);
    // Employee tiers: 1,500 x 10.5% + 500 x 8% = 197.500, not 210.
    expect(byId("country-kw-pifss-employee-tier")?.expectedAnswer).toBe(197.5);
    expect(gradeCountryTask("country-kw-pifss-employee-tier", 210)?.correct).toBe(false);
    // Foreign entity 15%; listed levies 1% + 2.5% + 1% = 4.5% of base.
    expect(byId("country-kw-foreign-entity-tax")?.expectedAnswer).toBe(60000);
    expect(byId("country-kw-zakat-nlst-kfas")?.expectedAnswer).toBe(90000);
    expect(gradeCountryTask("country-kw-zakat-nlst-kfas", 40000)?.correct).toBe(false); // NLST omitted
    // Contractor retention 5% until tax clearance.
    expect(byId("country-kw-contractor-retention")?.expectedAnswer).toBe(40000);
    // EOS resignation 7 years: full 6,750 x 2/3 = 4,500 (Art. 53).
    expect(byId("country-kw-eos-resignation")?.expectedAnswer).toBe(4500);
    expect(gradeCountryTask("country-kw-eos-resignation", 6750)?.correct).toBe(false);
    // EOS cap: 18 x 1,300 = 23,400, not uncapped 29,250 (Art. 51).
    expect(byId("country-kw-eos-cap")?.expectedAnswer).toBe(23400);
    expect(gradeCountryTask("country-kw-eos-cap", 29250)?.correct).toBe(false);
  });
});
