import { describe, expect, it } from "vitest";
import { stripePaidMatchesPlan, planStripeEvent } from "@/lib/stripe-webhook";
import { selectPaypalCheckout } from "@/lib/paypal";

const plan = { price_month_cents: 9900, price_year_cents: 99000, currency: "USD" };
const settings = { enabled: true, plan_id_month: "P-MONTH1", plan_id_year: "P-YEAR1", synced_month_cents: 9900, synced_year_cents: 99000, synced_currency: "USD" };

describe("Stripe paid amount must match the plan", () => {
  it("accepts the exact price for the sold billing period", () => {
    expect(stripePaidMatchesPlan({ amountCents: 9900, currency: "usd", billing: "month" }, plan)).toBe(true);
    expect(stripePaidMatchesPlan({ amountCents: 99000, currency: "USD", billing: "year" }, plan)).toBe(true);
  });
  it("rejects a monthly amount sold as yearly, a wrong currency or zero", () => {
    expect(stripePaidMatchesPlan({ amountCents: 9900, currency: "USD", billing: "year" }, plan)).toBe(false);
    expect(stripePaidMatchesPlan({ amountCents: 9900, currency: "EUR", billing: "month" }, plan)).toBe(false);
    expect(stripePaidMatchesPlan({ amountCents: 0, currency: "USD", billing: null }, plan)).toBe(false);
    expect(stripePaidMatchesPlan({ amountCents: 100, currency: "USD", billing: null }, plan)).toBe(false);
  });
  it("reads billing from session metadata", () => {
    const a = planStripeEvent({ id: "evt_1", type: "checkout.session.completed", data: { object: { payment_status: "paid", amount_total: 99000, currency: "usd", metadata: { user_id: "39d0100a-8684-47bb-b7b0-1025d41c03d8", plan_code: "pro", billing: "year" } } } });
    expect(a).toMatchObject({ kind: "activate", billing: "year", amountCents: 99000 });
  });
});

describe("PayPal checkout guard", () => {
  it("returns the synced remote plan for the accepted price", () => {
    expect(selectPaypalCheckout(true, settings, plan, "year", 99000, "USD")).toEqual({ price: 99000, currency: "USD", remotePlanId: "P-YEAR1" });
  });
  it("refuses when the accepted price differs from the saved price", () => {
    expect(() => selectPaypalCheckout(true, settings, plan, "month", 1900, "USD")).toThrow("Price changed");
    expect(() => selectPaypalCheckout(true, settings, plan, "month", 9900, "EUR")).toThrow("Price changed");
  });
  it("refuses when the PayPal plan was synced for a different price", () => {
    expect(() => selectPaypalCheckout(true, { ...settings, synced_year_cents: 50000 }, plan, "year", 99000, "USD")).toThrow("disabled");
  });
  it("refuses without credentials, when disabled, or with a malformed plan id", () => {
    expect(() => selectPaypalCheckout(false, settings, plan, "month", 9900, "USD")).toThrow("disabled");
    expect(() => selectPaypalCheckout(true, { ...settings, enabled: false }, plan, "month", 9900, "USD")).toThrow("disabled");
    expect(() => selectPaypalCheckout(true, { ...settings, plan_id_month: "bad" }, plan, "month", 9900, "USD")).toThrow("Remote plan");
  });
});
