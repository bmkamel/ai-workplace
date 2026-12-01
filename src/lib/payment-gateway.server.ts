import { paidLaunchApproved, assertPaidLaunchApproved } from "./paid-launch-policy.server";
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

export type CheckoutResult = { url: string; sessionId: string; gateway: "stripe" };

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
    "metadata[billing]": input.billing,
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

/** True only when the server has the keys needed to take a card payment safely. */
export function isStripeCheckoutReady(): boolean {
  return paidLaunchApproved() && Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
}

export async function createCheckoutSession(input: CheckoutInput): Promise<CheckoutResult> {
  // Paymob is not implemented; only Stripe can be used, and only when fully configured.
  assertPaidLaunchApproved();
  return stripeCheckout(input);
}

export { verifyStripeSignature } from "./stripe-signature";
