/**
 * Pure PayPal subscription rules (no network, no secrets) — shared by server
 * functions, the webhook route and unit tests.
 */
import { z } from "zod";

/** Bump whenever the checkout notice text changes; stored with every consent. */
export const PAYPAL_TERMS_VERSION = "2026-10-20.v1";

/** PayPal-supported currencies with two decimal places (SAR/AED/EGP are not supported by PayPal). */
export const PAYPAL_CURRENCIES = [
  "USD", "EUR", "GBP", "CAD", "AUD", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK",
  "SGD", "HKD", "NZD", "MXN", "BRL", "ILS", "MYR", "PHP", "THB",
] as const;

export const MAX_PRICE_CENTS = 10_000_000; // 100,000.00

export const PricingInputSchema = z
  .object({
    monthCents: z.number().int().min(100).max(MAX_PRICE_CENTS),
    yearCents: z.number().int().min(100).max(MAX_PRICE_CENTS),
    currency: z.enum(PAYPAL_CURRENCIES),
  })
  .strict();
export type PricingInput = z.infer<typeof PricingInputSchema>;

/** Parse a user-typed amount ("19.99") into integer cents, or null when invalid. */
export function amountToCents(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

export function centsToAmount(cents: number): string {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

export const ConsentSchema = z
  .object({
    billing: z.enum(["month", "year"]),
    acceptedTerms: z.literal(true),
    termsVersion: z.literal(PAYPAL_TERMS_VERSION),
    origin: z.string().url().max(200),
    expectedPriceCents: z.number().int().min(100).max(MAX_PRICE_CENTS),
    expectedCurrency: z.enum(PAYPAL_CURRENCIES),
  })
  .strict();
export type ConsentInput = z.infer<typeof ConsentSchema>;

export type PaypalSettingsRow = {
  enabled: boolean;
  plan_id_month: string | null;
  plan_id_year: string | null;
  synced_month_cents: number | null;
  synced_year_cents: number | null;
  synced_currency: string | null;
};

export type PlanPrices = { price_month_cents: number; price_year_cents: number; currency: string };

export type ReadinessReason =
  | "missing_credentials"
  | "disabled"
  | "not_synced"
  | "price_changed"
  | "ready";

/**
 * Checkout may start only when credentials exist, the admin enabled PayPal, and
 * the PayPal billing plans were created for exactly the prices shown to users.
 */
export function paypalReadiness(
  hasCredentials: boolean,
  settings: PaypalSettingsRow | null,
  plan: PlanPrices | null,
): ReadinessReason {
  if (!hasCredentials) return "missing_credentials";
  if (!settings || !plan) return "not_synced";
  if (!settings.plan_id_month || !settings.plan_id_year) return "not_synced";
  if (
    settings.synced_month_cents !== plan.price_month_cents ||
    settings.synced_year_cents !== plan.price_year_cents ||
    settings.synced_currency !== plan.currency
  )
    return "price_changed";
  if (!settings.enabled) return "disabled";
  return "ready";
}

/**
 * Single checkout guard: the price the user accepted, the saved plan price and the
 * PayPal plan synced for that price must all agree, otherwise no checkout starts.
 */
export function selectPaypalCheckout(
  hasCredentials: boolean,
  settings: PaypalSettingsRow | null,
  plan: PlanPrices | null,
  billing: "month" | "year",
  expectedCents: number,
  expectedCurrency: string,
): { price: number; currency: string; remotePlanId: string } {
  const reason = paypalReadiness(hasCredentials, settings, plan);
  if (reason !== "ready" || !settings || !plan) throw new Error("PayPal payment is disabled / الدفع عبر PayPal غير مفعّل");
  const price = billing === "year" ? plan.price_year_cents : plan.price_month_cents;
  if (price !== expectedCents || plan.currency !== expectedCurrency) throw new Error("Price changed; refresh and accept again / تغير السعر؛ حدّث الصفحة ووافق مجددًا");
  const remotePlanId = billing === "year" ? settings.plan_id_year : settings.plan_id_month;
  if (!remotePlanId || !/^P-[A-Z0-9]+$/.test(remotePlanId)) throw new Error("Remote plan unavailable");
  return { price, currency: plan.currency, remotePlanId };
}

/** custom_id sent to PayPal so webhooks can map the subscription to our user. */
export function buildCustomId(userId: string, billing: "month" | "year", consentId: string) {
  return `${userId}|${billing}|${consentId}`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseCustomId(v: unknown): { userId: string; billing: "month" | "year"; consentId: string } | null {
  if (typeof v !== "string") return null;
  if (v.split("|").length !== 3) return null;
  const [userId, billing, consentId] = v.split("|");
  if (!UUID.test(userId ?? "") || !UUID.test(consentId ?? "")) return null;
  if (billing !== "month" && billing !== "year") return null;
  return { userId, billing, consentId };
}

export type PaypalAction =
  | { kind: "activate"; eventId: string; subscriptionId: string }
  | { kind: "payment"; eventId: string; subscriptionId: string; amountCents: number; currency: string }
  | { kind: "cancel"; eventId: string; subscriptionId: string }
  | { kind: "deactivate"; eventId: string; subscriptionId: string; status: "suspended" | "expired" }
  | { kind: "ignore"; reason: string };

type AnyObj = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" && v.length > 0 ? v : null);

/**
 * Map a *signature-verified* PayPal webhook event to an action. Activation is
 * never trusted from the event alone: the handler re-reads the subscription
 * from PayPal before granting anything.
 */
export function planPaypalEvent(event: unknown): PaypalAction {
  const e = (event ?? {}) as AnyObj;
  const eventId = str(e.id);
  const type = str(e.event_type);
  const r = (e.resource ?? {}) as AnyObj;
  if (!eventId || !type) return { kind: "ignore", reason: "malformed" };

  if (type.startsWith("BILLING.SUBSCRIPTION.")) {
    const subscriptionId = str(r.id);
    if (!subscriptionId) return { kind: "ignore", reason: "missing_subscription" };
    if (type === "BILLING.SUBSCRIPTION.ACTIVATED") return { kind: "activate", eventId, subscriptionId };
    if (type === "BILLING.SUBSCRIPTION.CANCELLED") return { kind: "cancel", eventId, subscriptionId };
    if (type === "BILLING.SUBSCRIPTION.SUSPENDED") return { kind: "deactivate", eventId, subscriptionId, status: "suspended" };
    if (type === "BILLING.SUBSCRIPTION.EXPIRED") return { kind: "deactivate", eventId, subscriptionId, status: "expired" };
    return { kind: "ignore", reason: "unhandled_type" };
  }

  if (type === "PAYMENT.SALE.COMPLETED") {
    const subscriptionId = str(r.billing_agreement_id);
    const amount = (r.amount ?? {}) as AnyObj;
    const cents = amountToCents(String(amount.total ?? ""));
    const currency = str(amount.currency);
    if (!subscriptionId || cents === null || !currency) return { kind: "ignore", reason: "missing_payment_fields" };
    return { kind: "payment", eventId, subscriptionId, amountCents: cents, currency: currency.toUpperCase() };
  }

  return { kind: "ignore", reason: "unhandled_type" };
}

/** Verified subscription details from PayPal's API must match what we sold. */
export function subscriptionMatches(
  remote: { status?: unknown; plan_id?: unknown; custom_id?: unknown },
  expectedPlanIds: { month: string | null; year: string | null },
): { ok: true; userId: string; billing: "month" | "year"; consentId: string } | { ok: false; reason: string } {
  if (remote.status !== "ACTIVE") return { ok: false, reason: "not_active" };
  const custom = parseCustomId(remote.custom_id);
  if (!custom) return { ok: false, reason: "bad_custom_id" };
  const expected = custom.billing === "year" ? expectedPlanIds.year : expectedPlanIds.month;
  if (!expected || remote.plan_id !== expected) return { ok: false, reason: "plan_mismatch" };
  return { ok: true, ...custom };
}

/** Only paid access, never ACTIVE status alone or an unverified browser return. */
export function verifiedPaidPeriod(remote: any, cents: number, currency: string, billing: "month" | "year", now = Date.now()): string | null {
  const payment = remote.billing_info?.last_payment;
  if (amountToCents(String(payment?.amount?.value ?? "")) !== cents || payment?.amount?.currency_code !== currency) return null;
  const start = Date.parse(payment?.time ?? "");
  if (!Number.isFinite(start) || start > now + 300000) return null;
  const end = new Date(start);
  // Calendar period with end-of-month clamping, not a fixed 30/365 day guess.
  const day = end.getUTCDate();
  end.setUTCDate(1);
  end.setUTCMonth(end.getUTCMonth() + (billing === "year" ? 12 : 1));
  const last = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0)).getUTCDate();
  end.setUTCDate(Math.min(day, last));
  return end.getTime() > now ? end.toISOString() : null;
}

export function validPaypalOrigin(origin: string) {
  const u = new URL(origin);
  if (u.username || u.password || u.pathname !== "/" || u.search || u.hash) throw new Error("Invalid return origin");
  if (u.origin === "http://localhost:8080") return u.origin;
  if (u.protocol !== "https:" || !["careersimulation.org", "www.careersimulation.org", "ai-workplace.lovable.app", "id-preview--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app"].includes(u.hostname)) throw new Error("Invalid return origin");
  return u.origin;
}
