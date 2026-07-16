/**
 * Payment gateway abstraction. Only imported inside server function handlers.
 * Wraps Stripe (global cards) and Paymob (MENA) behind a unified API.
 */
export type CheckoutInput = {
  userId: string;
  planCode: string;
  billing: "month" | "year";
  amountCents: number;
  currency: string;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutResult = { url: string; sessionId: string; gateway: "stripe" | "paymob" };

async function stripeCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe not configured. Set STRIPE_SECRET_KEY.");
  const body = new URLSearchParams({
    "mode": "subscription",
    "success_url": input.successUrl,
    "cancel_url": input.cancelUrl,
    "client_reference_id": input.userId,
    "line_items[0][price_data][currency]": input.currency.toLowerCase(),
    "line_items[0][price_data][product_data][name]": `BMK ${input.planCode} (${input.billing})`,
    "line_items[0][price_data][unit_amount]": String(input.amountCents),
    "line_items[0][price_data][recurring][interval]": input.billing,
    "line_items[0][quantity]": "1",
    "metadata[user_id]": input.userId,
    "metadata[plan_code]": input.planCode,
  });
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) throw new Error(`Stripe checkout failed [${res.status}]: ${await res.text()}`);
  const json = await res.json();
  return { url: json.url, sessionId: json.id, gateway: "stripe" };
}

async function paymobCheckout(input: CheckoutInput): Promise<CheckoutResult> {
  const key = process.env.PAYMOB_API_KEY;
  if (!key) throw new Error("Paymob not configured. Set PAYMOB_API_KEY.");
  // Paymob 3-step flow abbreviated — implementers should complete with iframe id.
  throw new Error("Paymob checkout: implementation pending — needs integration_id + iframe_id secrets.");
}

export async function createCheckoutSession(
  input: CheckoutInput,
  gateway: "stripe" | "paymob" = "stripe",
): Promise<CheckoutResult> {
  if (gateway === "paymob") return paymobCheckout(input);
  return stripeCheckout(input);
}

/** Verify Stripe webhook signature (raw body + header). */
export function verifyStripeSignature(rawBody: string, signature: string, secret: string): boolean {
  // Stripe format: t=timestamp,v1=hex,v0=...
  const parts = Object.fromEntries(signature.split(",").map((p) => p.split("=") as [string, string]));
  const timestamp = parts.t;
  const v1 = parts.v1;
  if (!timestamp || !v1) return false;
  const crypto = require("node:crypto") as typeof import("node:crypto");
  const payload = `${timestamp}.${rawBody}`;
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
  } catch {
    return false;
  }
}
