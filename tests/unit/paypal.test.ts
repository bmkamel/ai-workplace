import { describe, expect, it } from "vitest";
import { amountToCents, ConsentSchema, PAYPAL_TERMS_VERSION, paypalReadiness, planPaypalEvent, PricingInputSchema, subscriptionMatches, buildCustomId } from "@/lib/paypal";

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
    expect(ConsentSchema.safeParse({ billing: "month", acceptedTerms: false, termsVersion: PAYPAL_TERMS_VERSION, origin: "https://x.org" }).success).toBe(false);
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
});
