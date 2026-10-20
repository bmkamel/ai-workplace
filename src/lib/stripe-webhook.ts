/** Pure mapping from a verified Stripe event to the action the app should take. */
export type StripeAction =
  | { kind: "activate"; eventId: string; userId: string; planCode: string; billing: "month" | "year" | null; customerId: string | null; subscriptionId: string | null; amountCents: number; currency: string }
  | { kind: "cancel"; eventId: string; subscriptionId: string }
  | { kind: "ignore"; reason: string };

type AnyObj = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function planStripeEvent(event: unknown): StripeAction {
  const e = (event ?? {}) as AnyObj;
  const eventId = str(e.id);
  const type = str(e.type);
  const obj = (((e.data ?? {}) as AnyObj).object ?? {}) as AnyObj;
  if (!eventId || !type) return { kind: "ignore", reason: "malformed" };

  if (type === "checkout.session.completed") {
    if (obj.payment_status !== undefined && obj.payment_status !== "paid") return { kind: "ignore", reason: "unpaid" };
    const meta = (obj.metadata ?? {}) as AnyObj;
    const userId = str(meta.user_id) ?? str(obj.client_reference_id);
    const planCode = str(meta.plan_code);
    if (!userId || !UUID.test(userId) || !planCode) return { kind: "ignore", reason: "missing_metadata" };
    return {
      kind: "activate",
      eventId,
      userId,
      planCode,
      billing: meta.billing === "month" || meta.billing === "year" ? meta.billing : null,
      customerId: str(obj.customer),
      subscriptionId: str(obj.subscription),
      amountCents: typeof obj.amount_total === "number" ? Math.max(0, Math.round(obj.amount_total)) : 0,
      currency: (str(obj.currency) ?? "usd").toUpperCase(),
    };
  }

  if (type === "customer.subscription.deleted") {
    const subscriptionId = str(obj.id);
    if (!subscriptionId) return { kind: "ignore", reason: "missing_subscription" };
    return { kind: "cancel", eventId, subscriptionId };
  }

  return { kind: "ignore", reason: "unhandled_type" };
}

/**
 * The paid amount/currency must equal the plan's current price for the billing
 * period that was sold. Unknown billing (older sessions) must match one of the two.
 */
export function stripePaidMatchesPlan(
  action: { amountCents: number; currency: string; billing: "month" | "year" | null },
  plan: { price_month_cents: number; price_year_cents: number; currency: string },
): boolean {
  if (action.currency.toUpperCase() !== String(plan.currency).toUpperCase()) return false;
  const allowed = action.billing === "month" ? [plan.price_month_cents]
    : action.billing === "year" ? [plan.price_year_cents]
    : [plan.price_month_cents, plan.price_year_cents];
  return action.amountCents > 0 && allowed.includes(action.amountCents);
}
