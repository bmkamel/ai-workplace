import { describe, expect, it } from "vitest";
import { computeStripeSignature, verifyStripeSignature } from "@/lib/stripe-signature";
import { planStripeEvent } from "@/lib/stripe-webhook";

const SECRET = "whsec_test_secret";
const BODY = '{"id":"evt_1","type":"checkout.session.completed"}';
const NOW = 1_800_000_000;

async function header(ts: number, body = BODY, secret = SECRET) {
  return `t=${ts},v1=${await computeStripeSignature(`${ts}.${body}`, secret)}`;
}

describe("stripe signature (Web Crypto)", () => {
  it("accepts a valid signature", async () => {
    expect(await verifyStripeSignature(BODY, await header(NOW), SECRET, NOW)).toBe(true);
  });
  it("rejects a tampered body", async () => {
    expect(await verifyStripeSignature(BODY + " ", await header(NOW), SECRET, NOW)).toBe(false);
  });
  it("rejects the wrong secret", async () => {
    expect(await verifyStripeSignature(BODY, await header(NOW, BODY, "other"), SECRET, NOW)).toBe(false);
  });
  it("rejects replays older than 5 minutes", async () => {
    expect(await verifyStripeSignature(BODY, await header(NOW - 301), SECRET, NOW)).toBe(false);
  });
  it("rejects missing header parts", async () => {
    expect(await verifyStripeSignature(BODY, "v1=abc", SECRET, NOW)).toBe(false);
    expect(await verifyStripeSignature(BODY, "", SECRET, NOW)).toBe(false);
  });
});

const USER = "39d0100a-8684-47bb-b7b0-1025d41c03d8";

describe("stripe event planning", () => {
  it("activates a paid checkout with user + plan", () => {
    const a = planStripeEvent({
      id: "evt_1",
      type: "checkout.session.completed",
      data: { object: { payment_status: "paid", metadata: { user_id: USER, plan_code: "pro" }, amount_total: 1999, currency: "usd", subscription: "sub_1" } },
    });
    expect(a).toMatchObject({ kind: "activate", eventId: "evt_1", userId: USER, planCode: "pro", amountCents: 1999, currency: "USD", subscriptionId: "sub_1" });
  });
  it("ignores unpaid checkouts", () => {
    const a = planStripeEvent({ id: "e", type: "checkout.session.completed", data: { object: { payment_status: "unpaid", metadata: { user_id: USER, plan_code: "pro" } } } });
    expect(a.kind).toBe("ignore");
  });
  it("ignores checkouts without a valid user id", () => {
    const a = planStripeEvent({ id: "e", type: "checkout.session.completed", data: { object: { metadata: { user_id: "not-a-uuid", plan_code: "pro" } } } });
    expect(a.kind).toBe("ignore");
  });
  it("cancels on subscription deletion", () => {
    expect(planStripeEvent({ id: "e2", type: "customer.subscription.deleted", data: { object: { id: "sub_1" } } }))
      .toEqual({ kind: "cancel", eventId: "e2", subscriptionId: "sub_1" });
  });
  it("ignores events without an id (cannot be de-duplicated)", () => {
    expect(planStripeEvent({ type: "checkout.session.completed", data: { object: {} } }).kind).toBe("ignore");
  });
});
