import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { amountToCents, centsToAmount, parseCustomId, paypalReadiness, type PaypalAction } from "./paypal";
import { requireLivePaypalSettings } from "./paypal-sandbox-settings.server";

export type PaypalEnvironment = "sandbox" | "live";

/** Each environment has its own variables and API host; there is no fallback between them. */
const PAYPAL_ENVIRONMENTS = {
  sandbox: { prefix: "PAYPAL_SANDBOX_", base: "https://api-m.sandbox.paypal.com" },
  live: { prefix: "PAYPAL_LIVE_", base: "https://api-m.paypal.com" },
} as const;

export function parsePaypalEnvironment(environment: unknown): PaypalEnvironment {
  if (environment === "sandbox" || environment === "live") return environment;
  throw new Error("Unknown PayPal environment / بيئة PayPal غير معروفة");
}

export function paypalEnvironmentConfig(environment: unknown) {
  const env = parsePaypalEnvironment(environment);
  const { prefix, base } = PAYPAL_ENVIRONMENTS[env];
  const clientId = process.env[`${prefix}CLIENT_ID`];
  const clientSecret = process.env[`${prefix}CLIENT_SECRET`];
  const webhookId = process.env[`${prefix}WEBHOOK_ID`];
  if (!clientId || !clientSecret || !webhookId) return null;
  return { environment: env, base, clientId, clientSecret, webhookId };
}

/** With an environment: that environment is fully configured. Without: at least one is (webhook pre-check only). */
export function paypalCredentialsAvailable(environment?: unknown) {
  if (environment === undefined) return paypalEnvironmentConfig("sandbox") !== null || paypalEnvironmentConfig("live") !== null;
  try { return paypalEnvironmentConfig(environment) !== null; } catch { return false; }
}

function requirePaypalEnvironment(environment: unknown) {
  const cfg = paypalEnvironmentConfig(environment);
  if (!cfg) throw new Error("PayPal is not configured for the selected environment / PayPal غير مفعّل لهذه البيئة");
  return cfg;
}

export async function paypalConfig() {
  const { data, error } = await supabaseAdmin.from("paypal_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error("PayPal settings unavailable");
  // Legacy shared Sandbox rows must never drive admin sync or public checkout.
  if (data && data.environment !== "live") return null;
  return data;
}

export async function paypalApi(environment: string, path: string, body?: unknown, requestId?: string): Promise<any> {
  const { base, clientId: client, clientSecret: secret } = requirePaypalEnvironment(environment);
  const tokenResponse = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST", headers: { Authorization: `Basic ${btoa(`${client}:${secret}`)}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials", signal: AbortSignal.timeout(15000),
  });
  if (!tokenResponse.ok) throw new Error("PayPal credentials could not be verified / تعذر التحقق من بيانات PayPal");
  const token = z.object({ access_token: z.string().min(1) }).parse(await tokenResponse.json());
  const response = await fetch(`${base}${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json", ...(requestId ? { "PayPal-Request-Id": requestId } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    console.error("PayPal API failure", path, response.status);
    throw new Error("PayPal request failed; no activation confirmed / تعذر تأكيد العملية لدى PayPal");
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function syncPaypalPlans(userId: string) {
  const s = await paypalConfig();
  requireLivePaypalSettings(s?.environment);
  if (!s?.updated_by) throw new Error("Save prices first / احفظ الأسعار أولاً");
  const { data: p, error } = await supabaseAdmin.from("subscription_plans").select("*").eq("code", s.plan_code).single();
  if (error || !p) throw new Error("Plan unavailable");
  const { PricingInputSchema } = await import("./paypal");
  PricingInputSchema.parse({ monthCents: p.price_month_cents, yearCents: p.price_year_cents, currency: p.currency });
  // Check that the configured webhook really belongs to this REST app/environment.
  const hook = await paypalApi(s.environment, `/v1/notifications/webhooks/${encodeURIComponent(requirePaypalEnvironment(s.environment).webhookId)}`);
  if (hook.url !== "https://careersimulation.org/api/public/webhooks/paypal") throw new Error("Webhook URL must be https://careersimulation.org/api/public/webhooks/paypal");
  const requiredEvents = ["BILLING.SUBSCRIPTION.ACTIVATED", "BILLING.SUBSCRIPTION.CANCELLED", "BILLING.SUBSCRIPTION.SUSPENDED", "BILLING.SUBSCRIPTION.EXPIRED", "PAYMENT.SALE.COMPLETED"];
  const events = Array.isArray(hook.event_types) ? hook.event_types.map((e: any) => e.name) : [];
  if (!events.includes("*") && requiredEvents.some((e) => !events.includes(e))) throw new Error("Configure all subscription and payment webhook events / أكمل أحداث الاشتراك والدفع");
  const seed = `bmk-${s.environment}-${s.updated_at}`;
  const product = s.product_id ? { id: s.product_id } : await paypalApi(s.environment, "/v1/catalogs/products", { name: "BMK Professional Subscription", type: "SERVICE", category: "EDUCATIONAL_AND_TEXTBOOKS" }, `${seed}-product`);
  const productId = z.string().min(1).parse(product.id);
  const environment = s.environment;
  async function create(billing: "month" | "year", cents: number) {
    const plan = await paypalApi(environment, "/v1/billing/plans", {
      product_id: productId, name: `BMK ${billing} ${centsToAmount(cents)} ${p?.currency}`, status: "ACTIVE",
      billing_cycles: [{ frequency: { interval_unit: billing === "month" ? "MONTH" : "YEAR", interval_count: 1 }, tenure_type: "REGULAR", sequence: 1, total_cycles: 0, pricing_scheme: { fixed_price: { value: centsToAmount(cents), currency_code: p?.currency } } }],
      payment_preferences: { auto_bill_outstanding: false, payment_failure_threshold: 1 },
    }, `${seed}-${billing}`);
    return z.string().regex(/^P-[A-Z0-9]+$/).parse(plan.id);
  }
  const month = await create("month", p.price_month_cents);
  const year = await create("year", p.price_year_cents);
  const { data: saved, error: saveError } = await supabaseAdmin.from("paypal_settings").update({ product_id: productId, plan_id_month: month, plan_id_year: year, synced_month_cents: p.price_month_cents, synced_year_cents: p.price_year_cents, synced_currency: p.currency, last_sync_error: null, enabled: false, updated_by: userId }).eq("id", 1).eq("environment", "live").eq("updated_at", s.updated_at).select("id").maybeSingle();
  if (saveError || !saved) throw new Error("Prices changed during sync. Retry / تغيرت الأسعار؛ أعد المزامنة");
  return { ok: true };
}

export async function requirePaypalReady() {
  const settings = await paypalConfig();
  requireLivePaypalSettings(settings?.environment);
  const { data: plan, error } = await supabaseAdmin.from("subscription_plans").select("*").eq("code", settings?.plan_code ?? "pro").eq("is_active", true).single();
  if (error || !plan || !settings || paypalReadiness(paypalCredentialsAvailable(settings.environment), settings, plan) !== "ready") throw new Error("PayPal payment is disabled / الدفع عبر PayPal غير مفعّل");
  return { settings, plan };
}

export async function verifyPaypalWebhook(headers: Headers, event: unknown, environment: string) {
  const names = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"];
  if (names.some((name) => !headers.get(name))) return false;
  // We never fetch cert_url ourselves; only PayPal's verification endpoint receives it.
  const result = await paypalApi(environment, "/v1/notifications/verify-webhook-signature", {
    auth_algo: headers.get(names[0]), cert_url: headers.get(names[1]), transmission_id: headers.get(names[2]), transmission_sig: headers.get(names[3]), transmission_time: headers.get(names[4]), webhook_id: requirePaypalEnvironment(environment).webhookId, webhook_event: event,
  });
  return result.verification_status === "SUCCESS";
}

/** Read/cancel only: never turn a browser status check into a fulfillment event. */
export async function managePaypalConsent(c: { id: string; user_id: string; billing: string; paypal_plan_id: string | null; paypal_environment: string | null; gateway_subscription_id: string | null }, userId: string, cancel: boolean) {
  if (c.user_id !== userId || !c.gateway_subscription_id || !c.paypal_environment) throw new Error("Subscription not owned");
  const path = `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}`;
  const remote = await paypalApi(c.paypal_environment, path);
  const owner = parseCustomId(remote.custom_id);
  if (!owner || owner.userId !== userId || owner.consentId !== c.id || owner.billing !== c.billing || remote.plan_id !== c.paypal_plan_id) throw new Error("Subscription owner not verified");
  if (cancel) {
    if (remote.status !== "CANCELLED") await paypalApi(c.paypal_environment, `${path}/cancel`, { reason: "Customer cancelled automatic renewal from BMK" }, `cancel-${c.id}`);
    return { result: "cancel_requested" };
  }
  return { result: "pending" };
}

export async function applyPaypalEvent(action: Exclude<PaypalAction, { kind: "ignore" }>, environment: string) {
  const remote = await paypalApi(environment, `/v1/billing/subscriptions/${encodeURIComponent(action.subscriptionId)}`);
  const custom = parseCustomId(remote.custom_id);
  if (!custom) throw new Error("Subscription owner not verified");
  const { data: consent, error } = await supabaseAdmin.from("subscription_consents").select("*").eq("id", custom.consentId).eq("user_id", custom.userId).single();
  if (error || !consent || consent.billing !== custom.billing || consent.paypal_plan_id !== remote.plan_id || consent.paypal_environment !== environment || consent.gateway_subscription_id !== action.subscriptionId) throw new Error("Consent mismatch");
  // Verify the sold price against PayPal, not today's editable price.
  const remotePlan = await paypalApi(environment, `/v1/billing/plans/${encodeURIComponent(remote.plan_id)}`);
  const cycle = remotePlan.billing_cycles?.find((c: any) => c.tenure_type === "REGULAR");
  if (amountToCents(String(cycle?.pricing_scheme?.fixed_price?.value ?? "")) !== consent.price_cents || cycle?.pricing_scheme?.fixed_price?.currency_code !== consent.currency || cycle?.frequency?.interval_unit !== (custom.billing === "year" ? "YEAR" : "MONTH") || cycle?.frequency?.interval_count !== 1) throw new Error("Remote price mismatch");
  let paidEnd: string | null = null;
  if (action.kind === "activate" || action.kind === "payment") {
    const { verifiedPaidPeriod } = await import("./paypal");
    paidEnd = verifiedPaidPeriod(remote, consent.price_cents, consent.currency, custom.billing);
    if (!paidEnd) throw new Error("No verified paid period");
    if (remote.status !== "ACTIVE") return "inactive_ignored";
  } else {
    if (!["CANCELLED", "SUSPENDED", "EXPIRED"].includes(remote.status)) return "stale_ignored";
  }
  const { data: result, error: applyError } = await supabaseAdmin.rpc("paypal_apply_event", {
    p_event: action.eventId, p_subscription: action.subscriptionId, p_consent: custom.consentId, p_remote_plan: remote.plan_id, p_kind: remote.status === "CANCELLED" ? "cancel" : action.kind,
    p_status: remote.status, p_paid_end: paidEnd ?? "1970-01-01T00:00:00Z", p_amount: action.kind === "payment" ? action.amountCents : 0, p_currency: action.kind === "payment" ? action.currency : consent.currency, p_environment: environment,
  });
  if (applyError) throw new Error("PayPal fulfillment not committed");
  return result;
}