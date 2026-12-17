import { describe, it, expect } from "vitest";
import {
  COUNTRY_PACKS,
  COUNTRY_PACK_ORDER,
  REMAINING_ARAB_PACKS,
  getCountryPack,
  getCountrySimulationProfile,
  simulationTaxForInvoice,
} from "../../src/data/country-packs";
import {
  vendorInvoiceJournal,
  vendorInvoiceTotalsForCountry,
  withCountryTaxRate,
} from "../../src/lib/erp-vat";
import {
  countryAccess,
  countryLocaleDefaults,
} from "../../src/lib/country-entitlement";

// Remaining-Arab batch after Egypt/Saudi/UAE/Gulf; Europe, USA, Canada next.
const CODES = [
  "JO",
  "LB",
  "SY",
  "IQ",
  "YE",
  "PS",
  "LY",
  "TN",
  "DZ",
  "MA",
  "SD",
];

describe("remaining Arab country packs", () => {
  it("registers all eleven in rollout order after the Gulf", () => {
    expect(REMAINING_ARAB_PACKS.map((p) => p.code)).toEqual(CODES);
    expect([...COUNTRY_PACK_ORDER]).toEqual([
      "EG",
      "SA",
      "AE",
      "KW",
      "QA",
      "OM",
      "BH",
      ...CODES,
      "DE",
      "GB",
      "FR",
      "NL",
      "ES",
      "IT",
      "IE",
    ]);
    expect(COUNTRY_PACKS.map((p) => p.code)).toEqual([...COUNTRY_PACK_ORDER]);
    for (const code of CODES) expect(getCountryPack(code)?.code).toBe(code);
  });

  it("resolves by Arabic name and ISO3 alias with the right currency", () => {
    expect(getCountryPack("الأردن")?.currency.code).toBe("JOD");
    expect(getCountryPack("lbn")?.currency.code).toBe("LBP");
    expect(getCountryPack("سوريا")?.currency.code).toBe("SYP");
    expect(getCountryPack("العراق")?.currency.code).toBe("IQD");
    expect(getCountryPack("yem")?.currency.code).toBe("YER");
    expect(getCountryPack("فلسطين")?.currency.code).toBe("ILS");
    expect(getCountryPack("ليبيا")?.currency.code).toBe("LYD");
    expect(getCountryPack("tun")?.currency.code).toBe("TND");
    expect(getCountryPack("الجزائر")?.currency.code).toBe("DZD");
    expect(getCountryPack("المغرب")?.currency.code).toBe("MAD");
    expect(getCountryPack("sdn")?.currency.code).toBe("SDG");
  });

  it("every pack is deep: 6 sections, COA, filing calendar, sources, review date", () => {
    for (const pack of REMAINING_ARAB_PACKS) {
      expect(pack.sections).toHaveLength(6);
      expect(pack.sections.map((s) => s.id)).toContain("accounting-records-audit");
      expect(pack.sections.map((s) => s.id)).toContain("work-language");
      expect(pack.sections[0].id).toBe("vat");
      expect(pack.coaNotes.length).toBeGreaterThanOrEqual(3);
      expect(pack.filingCalendar.length).toBeGreaterThanOrEqual(5);
      expect(pack.sources.length).toBeGreaterThanOrEqual(3);
      expect(pack.sources.every((s) => s.url.startsWith("https://"))).toBe(
        true,
      );
      expect(pack.reviewedAt).toBe("2026-12-17");
      for (const s of pack.sections) {
        expect(s.points.length).toBeGreaterThanOrEqual(3);
        for (const point of s.points) {
          expect(point.ar.length).toBeGreaterThan(10);
          expect(point.en.length).toBeGreaterThan(10);
        }
      }
    }
  });

  it("VAT/sales-tax simulation rates; SY/IQ/LY have no general VAT", () => {
    const vat: Record<string, number> = {
      JO: 16,
      LB: 11,
      SY: 0,
      IQ: 0,
      YE: 5,
      PS: 16,
      LY: 0,
      TN: 19,
      DZ: 19,
      MA: 20,
      SD: 17,
    };
    for (const code of CODES) {
      const profile = getCountrySimulationProfile(code);
      expect(profile?.vatRatePercent).toBe(vat[code]);
      if (vat[code] === 0) {
        expect(profile).toMatchObject({
          vatInForce: false,
          inputVatAccount: null,
          outputVatAccount: null,
        });
      } else {
        expect(profile).toMatchObject({
          vatInForce: true,
          inputVatAccount: "1150",
          outputVatAccount: "2050",
        });
      }
    }
  });

  it("corporate tax and currency decimals per country", () => {
    const cit: Record<string, number> = {
      JO: 20,
      LB: 17,
      SY: 20,
      IQ: 15,
      YE: 20,
      PS: 15,
      LY: 20,
      TN: 20,
      DZ: 26,
      MA: 20,
      SD: 35,
    };
    for (const code of CODES) {
      expect(getCountrySimulationProfile(code)?.corporateTaxRatePercent).toBe(
        cit[code],
      );
      expect(
        getCountrySimulationProfile(code)?.corporateTaxNote.ar.length,
      ).toBeGreaterThan(5);
    }
    expect(getCountrySimulationProfile("JO")?.currencyDecimals).toBe(3);
    expect(getCountrySimulationProfile("TN")?.currencyDecimals).toBe(3);
    expect(getCountrySimulationProfile("LY")?.currencyDecimals).toBe(3);
    expect(getCountrySimulationProfile("MA")?.currencyDecimals).toBe(2);
  });

  it("simulationTaxForInvoice never posts VAT accounts where no VAT is in force", () => {
    for (const code of ["SY", "IQ", "LY"]) {
      expect(simulationTaxForInvoice(code, 1000)).toEqual({
        ratePercent: 0,
        tax: 0,
        gross: 1000,
        inputVatAccount: null,
        outputVatAccount: null,
      });
    }
    expect(simulationTaxForInvoice("JO", 1000)).toMatchObject({
      ratePercent: 16,
      tax: 160,
      gross: 1160,
      inputVatAccount: "1150",
    });
    expect(simulationTaxForInvoice("MA", 1000)).toMatchObject({
      ratePercent: 20,
      tax: 200,
      gross: 1200,
      outputVatAccount: "2050",
    });
    expect(simulationTaxForInvoice("YE", 1000)?.tax).toBe(50);
  });

  it("ERP injection: country rate fills missing tax_rate, explicit rate wins", () => {
    const lines = [{ account_code: "5100", amount: 1000 }];
    expect(vendorInvoiceTotalsForCountry(lines, "LB")).toMatchObject({
      net: 1000,
      tax: 110,
      gross: 1110,
    });
    expect(vendorInvoiceTotalsForCountry(lines, "TN")).toMatchObject({
      tax: 190,
      gross: 1190,
    });
    expect(vendorInvoiceTotalsForCountry(lines, "IQ")).toMatchObject({
      tax: 0,
      gross: 1000,
    });
    const explicit = [{ account_code: "5100", amount: 1000, tax_rate: 5 }];
    expect(withCountryTaxRate(explicit, "MA")[0].tax_rate).toBe(5);
  });

  it("journal balanced, VAT-free for SY/IQ/LY, posts 1150 (never 2100) where taxed", () => {
    for (const code of ["SY", "IQ", "LY"]) {
      const j = vendorInvoiceJournal(
        withCountryTaxRate([{ account_code: "5100", amount: 1000 }], code),
      );
      expect(j.balanced).toBe(true);
      expect(j.journal.some((l) => l.account_code === "1150")).toBe(false);
    }
    for (const code of ["JO", "LB", "YE", "PS", "TN", "DZ", "MA", "SD"]) {
      const j = vendorInvoiceJournal(
        withCountryTaxRate([{ account_code: "5100", amount: 1000 }], code),
      );
      expect(j.balanced).toBe(true);
      expect(j.journal.some((l) => l.account_code === "1150")).toBe(true);
      expect(j.journal.some((l) => l.account_code === "2100")).toBe(false);
    }
  });

  it("entitlement: free during launch, primary/add-on gate when paid, dialect defaults", () => {
    const joOnly = { primaryCountryCode: "JO", addonCountryCodes: [] };
    expect(countryAccess(joOnly, "MA", false)).toEqual({
      allowed: true,
      reason: "launch_free",
    });
    expect(countryAccess(joOnly, "JO", true)).toEqual({
      allowed: true,
      reason: "primary",
    });
    expect(countryAccess(joOnly, "MA", true)).toEqual({
      allowed: false,
      reason: "addon_required",
    });
    const withMa = { primaryCountryCode: "JO", addonCountryCodes: ["المغرب"] };
    expect(countryAccess(withMa, "MA", true)).toEqual({
      allowed: true,
      reason: "addon",
    });
    for (const code of CODES) {
      expect(countryLocaleDefaults(code)?.voiceLocale).toBe(`ar-${code}`);
      expect(countryLocaleDefaults(code)?.dialect.ar.length).toBeGreaterThan(2);
    }
    expect(countryLocaleDefaults("MA")?.dialect.en).toContain("Darija");
  });
});
