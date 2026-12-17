import { describe, expect, it } from "vitest";
import {
  accessibleCountryPacks, countryAccess, countryAccessLabel,
  countryLocaleDefaults, COUNTRY_ADDON_PRICING,
} from "../../src/lib/country-entitlement";

const egOnly = { primaryCountryCode: "EG", addonCountryCodes: [] };

describe("country entitlement", () => {
  it("launch: everything free while subscriptions off", () => {
    expect(countryAccess(egOnly, "SA", false)).toEqual({ allowed: true, reason: "launch_free" });
    expect(accessibleCountryPacks(egOnly, false).map((p) => p.code)).toEqual(["EG","SA","AE","KW","QA","OM","BH","JO","LB","SY","IQ","YE","PS","LY","TN","DZ","MA","SD","DE","GB","FR","NL","ES","IT","IE"]);
    expect(countryAccessLabel(egOnly, "AE", false).en).toContain("Free during launch");
  });
  it("paid: primary included, others need add-on, purchased add-on opens", () => {
    expect(countryAccess(egOnly, "EG", true).allowed).toBe(true);
    expect(countryAccess(egOnly, "SA", true)).toEqual({ allowed: false, reason: "addon_required" });
    const withSa = { primaryCountryCode: "EG", addonCountryCodes: ["SA"] };
    expect(countryAccess(withSa, "Saudi", true).allowed).toBe(true); // alias resolves
    expect(countryAccess(withSa, "SA", true)).toEqual({ allowed: true, reason: "addon" });
    expect(accessibleCountryPacks(withSa, true).map((p) => p.code)).toEqual(["EG","SA"]);
  });
  it("unknown pack never allowed", () => {
    expect(countryAccess(egOnly, "XX", false).allowed).toBe(false);
  });
  it("dialect/language defaults differ by country", () => {
    expect(countryLocaleDefaults("EG")?.voiceLocale).toBe("ar-EG");
    expect(countryLocaleDefaults("SA")?.dialect.en).toBe("Saudi");
    expect(countryLocaleDefaults("AE")?.voiceLocale).toBe("ar-AE");
  });
  it("pricing model: one included, add-ons priced, annual discount", () => {
    expect(COUNTRY_ADDON_PRICING.includedCountriesPerSubscription).toBe(1);
    expect(COUNTRY_ADDON_PRICING.annualPerAdditionalCountry).toBeLessThan(COUNTRY_ADDON_PRICING.monthlyPerAdditionalCountry * 12);
  });
});
