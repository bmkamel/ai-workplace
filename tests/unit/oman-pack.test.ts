import { describe, it, expect } from "vitest";
import {
  OMAN_PACK,
  getCountryPack,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import {
  COUNTRY_TASKS,
  gradeCountryTask,
} from "../../src/data/country-tasks";

// Oman is next in the Arab/Gulf order after Qatar. This test is the
// stabilisation proof: pack figures, simulator injection and
// graded-task answers must agree, with the common traps failing.
describe("Oman country pack (OM) stabilisation", () => {
  it("is deep: 6 sections, filing calendar, official sources", () => {
    expect(OMAN_PACK.code).toBe("OM");
    expect(getCountryPack("عُمان")?.currency.code).toBe("OMR");
    expect(OMAN_PACK.sections).toHaveLength(6);
    expect(OMAN_PACK.filingCalendar.length).toBeGreaterThanOrEqual(4);
    expect(OMAN_PACK.sources.some((s) => s.url.includes("taxoman.gov.om"))).toBe(true);
    expect(OMAN_PACK.sources.some((s) => s.url.includes("spf.gov.om"))).toBe(true);
    expect(OMAN_PACK.reviewedAt >= "2026-12-17").toBe(true); // deepen layer stamps shared review date
  });

  it("simulator injection: VAT 5% in force to 1150/2050, 3-decimal OMR", () => {
    expect(OMAN_PACK.simulation).toMatchObject({
      vatRatePercent: 5,
      vatInForce: true,
      inputVatAccount: "1150",
      outputVatAccount: "2050",
      corporateTaxRatePercent: 15,
      currencyDecimals: 3,
    });
    expect(simulationTaxForInvoice("OM", 10000)).toMatchObject({
      tax: 500,
      gross: 10500,
    });
    expect(gradeCountryTask("country-om-vat-reverse-charge", 1000)?.correct).toBe(true);
    expect(gradeCountryTask("country-om-vat-reverse-charge", 0)?.correct).toBe(false);
  });

  it("deep-focus extras: SPF ceiling/non-Omani, small tax, WHT, excise, PIT, EOS", () => {
    const byId = (id: string) => COUNTRY_TASKS.find((t) => t.id === id);
    expect(COUNTRY_TASKS.filter((t) => t.countryCode === "OM")).toHaveLength(12);
    // SPF ceiling: capped (11+1)% x 3,000 + uncapped 2.5% x 4,000 = 460,
    // not flat 14.5% x 4,000 = 580.
    expect(byId("country-om-spf-ceiling")?.expectedAnswer).toBe(460);
    expect(gradeCountryTask("country-om-spf-ceiling", 580)?.correct).toBe(false);
    // Non-Omani: maternity + sick leave 2% x 2,000 = 40; the 9% savings
    // scheme has not started (by 19 Jul 2027), so 220 is wrong.
    expect(byId("country-om-spf-non-omani")?.expectedAnswer).toBe(40);
    expect(gradeCountryTask("country-om-spf-non-omani", 220)?.correct).toBe(false);
    // Qualifying small establishment 3%, not the standard 15%.
    expect(byId("country-om-small-establishment-tax")?.expectedAnswer).toBe(1200);
    expect(gradeCountryTask("country-om-small-establishment-tax", 6000)?.correct).toBe(false);
    // Withholding 10% of gross non-resident management fees.
    expect(byId("country-om-withholding-services")?.expectedAnswer).toBe(8000);
    // Excise carbonated drinks 50% of retail price, not wholesale.
    expect(byId("country-om-excise-carbonated")?.expectedAnswer).toBe(5000);
    expect(gradeCountryTask("country-om-excise-carbonated", 3000)?.correct).toBe(false);
    // Personal income tax applies from 2028, so 2027 is zero.
    expect(byId("country-om-pit-not-yet")?.expectedAnswer).toBe(0);
    expect(gradeCountryTask("country-om-pit-not-yet", 900)?.correct).toBe(false);
    // Base EOS corrected to Art. 61 one month/year: 1,000 x 4 = 4,000,
    // not the old half-month scale (2,000).
    expect(byId("country-om-end-of-service")?.expectedAnswer).toBe(4000);
    expect(gradeCountryTask("country-om-end-of-service", 2000)?.correct).toBe(false);
    // EOS split: 2 x 0.5 x 600 + 3 x 1 x 600 = 2,400, not 3,000.
    expect(byId("country-om-eos-split")?.expectedAnswer).toBe(2400);
    expect(gradeCountryTask("country-om-eos-split", 3000)?.correct).toBe(false);
  });
});
