import { describe, expect, it } from "vitest";
import { amountToCents, ConsentSchema, PAYPAL_TERMS_VERSION, paypalReadiness, planPaypalEvent, PricingInputSchema, subscriptionMatches, buildCustomId, verifiedPaidPeriod, validPaypalOrigin, parseCustomId } from "@/lib/paypal";

const U = "39d0100a-8684-47bb-b7b0-1025d41c03d8";
const C = "11111111-2222-4333-8444-555555555555";
const S = { enabled: true, plan_id_month: "P-M", plan_id_year: "P-Y", synced_month_cents: 1900, synced_year_cents: 18000, synced_currency: "USD" };
const P = { price_month_cents: 1900, price_year_cents: 18000, currency: "USD" };

describe("paypal rules", () => {
  it("parses amounts to cents", () => {
    expect(amountToCents("19.9")).toBe(1990);
    expect(amountToCents("-1")).toBeNull();
  });
  it("rejects unsupported currency like SAR", () => {
    expect(PricingInputSchema.safeParse({ monthCents: 1900, yearCents: 18000, currency: "SAR" }).success).toBe(false);
  });
  it("requires the consent checkbox", () => {
    const input = { billing: "month", acceptedTerms: true, termsVersion: PAYPAL_TERMS_VERSION, origin: "https://careersimulation.org", expectedPriceCents: 1900, expectedCurrency: "USD" };
    expect(ConsentSchema.safeParse(input).success).toBe(true);
    expect(ConsentSchema.safeParse({ ...input, acceptedTerms: false }).success).toBe(false);
    expect(ConsentSchema.safeParse({ ...input, termsVersion: "old" }).success).toBe(false);
  });
  it("blocks checkout without credentials or after a price change", () => {
    expect(paypalReadiness(false, S, P)).toBe("missing_credentials");
    expect(paypalReadiness(true, S, { ...P, price_month_cents: 2500 })).toBe("price_changed");
    expect(paypalReadiness(true, S, P)).toBe("ready");
  });
  it("does not grant on a non-active or mismatched subscription", () => {
    const custom = buildCustomId(U, "month", C);
    expect(subscriptionMatches({ status: "APPROVAL_PENDING", plan_id: "P-M", custom_id: custom }, { month: "P-M", year: "P-Y" }).ok).toBe(false);
    expect(subscriptionMatches({ status: "ACTIVE", plan_id: "P-Y", custom_id: custom }, { month: "P-M", year: "P-Y" }).ok).toBe(false);
    expect(subscriptionMatches({ status: "ACTIVE", plan_id: "P-M", custom_id: custom }, { month: "P-M", year: "P-Y" }).ok).toBe(true);
  });
  it("maps webhook events", () => {
    expect(planPaypalEvent({ id: "WH-1", event_type: "BILLING.SUBSCRIPTION.ACTIVATED", resource: { id: "I-1" } }).kind).toBe("activate");
    expect(planPaypalEvent({ id: "WH-2", event_type: "BILLING.SUBSCRIPTION.CANCELLED", resource: { id: "I-1" } }).kind).toBe("cancel");
  });
  it("requires both synced billing plans and explicit enablement", () => {
    expect(paypalReadiness(true, { ...S, enabled: false }, P)).toBe("disabled");
    expect(paypalReadiness(true, { ...S, plan_id_year: null }, P)).toBe("not_synced");
  });
  it("does not accept ACTIVE without a verified payment", () => {
    expect(verifiedPaidPeriod({ status: "ACTIVE" }, 1900, "USD", "month")).toBeNull();
  });
  it("verifies amount and currency, and limits monthly access to the paid calendar period", () => {
    const remote = { billing_info: { last_payment: { time: "2026-01-31T12:00:00Z", amount: { value: "19.00", currency_code: "USD" } } } };
    const now = Date.parse("2026-02-01T00:00:00Z");
    expect(verifiedPaidPeriod(remote, 1900, "USD", "month", now)).toBe("2026-02-28T12:00:00.000Z");
    expect(verifiedPaidPeriod(remote, 2000, "USD", "month", now)).toBeNull();
    expect(verifiedPaidPeriod(remote, 1900, "EUR", "month", now)).toBeNull();
    expect(verifiedPaidPeriod(remote, 1900, "USD", "month", Date.parse("2026-03-01"))).toBeNull();
  });
  it("limits annual access to one paid year and rejects future payments", () => {
    const remote = { billing_info: { last_payment: { time: "2024-02-29T12:00:00Z", amount: { value: "180.00", currency_code: "USD" } } } };
    expect(verifiedPaidPeriod(remote, 18000, "USD", "year", Date.parse("2024-03-01"))).toBe("2025-02-28T12:00:00.000Z");
    expect(verifiedPaidPeriod(remote, 18000, "USD", "year", Date.parse("2024-02-01"))).toBeNull();
  });
  it("rejects malformed owner bindings and malicious return origins", () => {
    expect(parseCustomId(`${buildCustomId(U, "month", C)}|extra`)).toBeNull();
    expect(parseCustomId("forged|month|forged")).toBeNull();
    expect(validPaypalOrigin("https://careersimulation.org")).toBe("https://careersimulation.org");
    expect(() => validPaypalOrigin("https://evil.org")).toThrow();
    expect(() => validPaypalOrigin("https://careersimulation.org.evil.org")).toThrow();
    expect(() => validPaypalOrigin("https://careersimulation.org/?redirect=evil")).toThrow();
  });
});
