import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  GULF_PACKS,
  KUWAIT_PACK,
  QATAR_PACK,
  OMAN_PACK,
  BAHRAIN_PACK,
  getCountryPack,
  getCountrySimulationProfile,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import { vendorInvoiceJournal, vendorInvoiceTotalsForCountry, withCountryTaxRate } from "../../src/lib/erp-vat";

// Gulf batch: Kuwait, Qatar, Oman, Bahrain — after Egypt/Saudi/UAE in
// Bassem's order; remaining Arab, then Europe, USA, Canada come next.
describe("Gulf country packs (KW, QA, OM, BH)", () => {
  it("registers all four in the shared registry (onboarding badge/preview)", () => {
    expect(GULF_PACKS.map((p) => p.code)).toEqual(["KW", "QA", "OM", "BH"]);
    for (const code of ["KW", "QA", "OM", "BH"]) {
      expect(COUNTRY_PACKS.some((p) => p.code === code)).toBe(true);
      expect(getCountryPack(code)?.code).toBe(code);
    }
  });

  it("resolves by Arabic name and ISO3 alias with the right currency", () => {
    expect(getCountryPack("الكويت")?.currency.code).toBe("KWD");
    expect(getCountryPack("qat")?.currency.code).toBe("QAR");
    expect(getCountryPack("سلطنة عُمان")?.currency.code).toBe("OMR");
    expect(getCountryPack("البحرين")?.currency.code).toBe("BHD");
  });

  it("every pack is deep: 6 sections, COA notes, filing calendar, sources, review date", () => {
    for (const pack of GULF_PACKS) {
      expect(pack.sections).toHaveLength(6);
      expect(pack.sections.map((s) => s.id)).toContain("e-invoicing");
      expect(pack.sections.map((s) => s.id)).toContain("accounting-records-audit");
      expect(pack.sections.map((s) => s.id)).toContain("work-language");
      expect(pack.reviewedAt).toBe("2026-12-17");
      expect(pack.sections[0].id).toBe("vat");
      expect(pack.coaNotes.length).toBeGreaterThanOrEqual(2);
      expect(pack.filingCalendar.length).toBeGreaterThanOrEqual(4);
      expect(pack.sources.length).toBeGreaterThanOrEqual(3);
      expect(pack.sources.every((s) => s.url.startsWith("https://"))).toBe(true);
      expect(pack.reviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const s of pack.sections) {
        expect(s.points.length).toBeGreaterThanOrEqual(3);
        for (const point of s.points) {
          expect(point.ar.length).toBeGreaterThan(10);
          expect(point.en.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it("VAT: KW/QA none in force, OM 5%, BH 10%", () => {
    expect(KUWAIT_PACK.simulation).toMatchObject({ vatRatePercent: 0, vatInForce: false, inputVatAccount: null, outputVatAccount: null });
    expect(QATAR_PACK.simulation).toMatchObject({ vatRatePercent: 0, vatInForce: false, inputVatAccount: null, outputVatAccount: null });
    expect(OMAN_PACK.simulation).toMatchObject({ vatRatePercent: 5, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050" });
    expect(BAHRAIN_PACK.simulation).toMatchObject({ vatRatePercent: 10, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050" });
    expect(KUWAIT_PACK.sections[0].points[0].en).toContain("No VAT in force");
    expect(QATAR_PACK.sections[0].points[0].en).toContain("No VAT in force");
    expect(OMAN_PACK.sections[0].points[0].en).toContain("5%");
    expect(BAHRAIN_PACK.sections[0].points[0].en).toContain("10%");
  });

  it("corporate tax and currency decimals per country", () => {
    expect(KUWAIT_PACK.simulation?.corporateTaxRatePercent).toBe(15); // foreign entities
    expect(QATAR_PACK.simulation?.corporateTaxRatePercent).toBe(10); // foreign-ownership share
    expect(OMAN_PACK.simulation?.corporateTaxRatePercent).toBe(15);
    expect(BAHRAIN_PACK.simulation?.corporateTaxRatePercent).toBe(0); // no general CIT
    expect(KUWAIT_PACK.simulation?.currencyDecimals).toBe(3);
    expect(OMAN_PACK.simulation?.currencyDecimals).toBe(3);
    expect(BAHRAIN_PACK.simulation?.currencyDecimals).toBe(3);
    expect(QATAR_PACK.simulation?.currencyDecimals).toBe(2);
  });

  it("simulationTaxForInvoice never posts VAT accounts where VAT is not in force", () => {
    expect(simulationTaxForInvoice("KW", 1000)).toEqual({
      ratePercent: 0, tax: 0, gross: 1000, inputVatAccount: null, outputVatAccount: null,
    });
    expect(simulationTaxForInvoice("QA", 1000)?.tax).toBe(0);
    expect(simulationTaxForInvoice("OM", 1000)).toMatchObject({ ratePercent: 5, tax: 50, gross: 1050, inputVatAccount: "1150" });
    expect(simulationTaxForInvoice("BH", 1000)).toMatchObject({ ratePercent: 10, tax: 100, gross: 1100, outputVatAccount: "2050" });
    expect(simulationTaxForInvoice("XX", 1000)).toBeNull();
    expect(getCountrySimulationProfile(null)).toBeNull();
  });

  it("ERP injection: country rate fills missing tax_rate, explicit rate wins", () => {
    const lines = [{ account_code: "5100", amount: 1000 }];
    expect(vendorInvoiceTotalsForCountry(lines, "OM")).toMatchObject({ net: 1000, tax: 50, gross: 1050 });
    expect(vendorInvoiceTotalsForCountry(lines, "BH")).toMatchObject({ tax: 100, gross: 1100 });
    expect(vendorInvoiceTotalsForCountry(lines, "KW")).toMatchObject({ tax: 0, gross: 1000 });
    expect(vendorInvoiceTotalsForCountry(lines, "QA")).toMatchObject({ tax: 0, gross: 1000 });
    const explicit = [{ account_code: "5100", amount: 1000, tax_rate: 5 }];
    expect(withCountryTaxRate(explicit, "BH")[0].tax_rate).toBe(5);
    expect(withCountryTaxRate(lines, "XX")).toEqual(lines);
  });

  it("journal stays balanced and VAT-free for KW/QA, posts 1150 for OM/BH", () => {
    for (const code of ["KW", "QA"]) {
      const j = vendorInvoiceJournal(withCountryTaxRate([{ account_code: "5100", amount: 1000 }], code));
      expect(j.balanced).toBe(true);
      expect(j.journal.some((l) => l.account_code === "1150")).toBe(false);
    }
    for (const code of ["OM", "BH"]) {
      const j = vendorInvoiceJournal(withCountryTaxRate([{ account_code: "5100", amount: 1000 }], code));
      expect(j.balanced).toBe(true);
      expect(j.journal.some((l) => l.account_code === "1150")).toBe(true);
      expect(j.journal.some((l) => l.account_code === "2100")).toBe(false);
    }
  });
});
