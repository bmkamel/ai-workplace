import { describe, expect, it } from "vitest";
import { analyticsConfig, hasAnalyticsConsent, hasAnalyticsConsentDecision, sanitizeProperties } from "../../src/lib/analytics";

describe("analyticsConfig", () => {
  it("is disabled by default", () => {
    expect(analyticsConfig({}).enabled).toBe(false);
  });
  it("requires both the flag and a key", () => {
    expect(analyticsConfig({ VITE_ANALYTICS_ENABLED: "true" }).enabled).toBe(false);
    expect(analyticsConfig({ VITE_POSTHOG_KEY: "phc_test" }).enabled).toBe(false);
    expect(analyticsConfig({ VITE_ANALYTICS_ENABLED: "true", VITE_POSTHOG_KEY: "phc_test" }).enabled).toBe(true);
  });
  it("defaults to the EU host and trims a trailing slash", () => {
    expect(analyticsConfig({}).host).toBe("https://eu.i.posthog.com");
    expect(analyticsConfig({ VITE_POSTHOG_HOST: "https://us.i.posthog.com/" }).host).toBe("https://us.i.posthog.com");
  });
});

describe("sanitizeProperties", () => {
  it("drops PII keys and non-primitive values", () => {
    expect(sanitizeProperties({ email: "a@b.c", name: "x", lang: "ar", score_band: "70-84", nested: undefined }))
      .toEqual({ lang: "ar", score_band: "70-84" });
  });
});

describe("hasAnalyticsConsent", () => {
  it("is false without explicit granted consent", () => {
    expect(hasAnalyticsConsent({ getItem: () => null })).toBe(false);
    expect(hasAnalyticsConsent({ getItem: () => "denied" })).toBe(false);
    expect(hasAnalyticsConsent({ getItem: () => "granted" })).toBe(true);
  });
});

describe("hasAnalyticsConsentDecision", () => {
  it("is true only after an explicit accept or decline", () => {
    expect(hasAnalyticsConsentDecision({ getItem: () => null })).toBe(false);
    expect(hasAnalyticsConsentDecision({ getItem: () => "granted" })).toBe(true);
    expect(hasAnalyticsConsentDecision({ getItem: () => "denied" })).toBe(true);
  });
});
