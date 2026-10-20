import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ConsentSchema, PricingInputSchema, buildCustomId, paypalReadiness, validPaypalOrigin } from "./paypal";

async function admin(context: { supabase: { rpc: (name: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }> } }) {
  const r = await context.supabase.rpc("am_i_admin");
  if (r.error || r.data !== true) throw new Error("Admin required / للإدارة فقط");
}

export const getPaypalStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  const url = process.env['SUPABASE_URL'];
  if (!key || !url) throw new Error("Settings unavailable");
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const h = new Headers(init?.headers); if (h.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_")) h.delete("Authorization"); h.set("apikey", key); return fetch(input, { ...init, headers: h }); } } });
  const { data, error } = await client.rpc("paypal_public_status");
  if (error) throw new Error("Settings unavailable");
  const s = z.object({ planCode: z.string(), environment: z.string(), configured: z.boolean(), enabled: z.boolean(), synced: z.boolean() }).parse(data);
  const { paypalCredentialsAvailable } = await import("./paypal.server");
  return { ...s, ready: paypalCredentialsAvailable() && s.enabled && s.synced, hasCredentials: paypalCredentialsAvailable() };
});

export const getPaypalAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await admin(context);
  const { paypalConfig, paypalCredentialsAvailable } = await import("./paypal.server");
  const settings = await paypalConfig();
  const { data: plan, error } = await context.supabase.from("subscription_plans").select("price_month_cents,price_year_cents,currency").eq("code", "pro").single();
  if (error) throw new Error("Plan unavailable");
  return { settings, plan, hasCredentials: paypalCredentialsAvailable(), reason: paypalReadiness(paypalCredentialsAvailable(), settings, plan) };
});

export const savePaypalPrices = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => PricingInputSchema.extend({ environment: z.enum(["sandbox", "live"]) }).parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  const { error } = await context.supabase.rpc("paypal_save_prices", { p_month: data.monthCents, p_year: data.yearCents, p_currency: data.currency, p_environment: data.environment });
  if (error) throw new Error("Prices could not be saved / تعذر حفظ الأسعار");
  return { ok: true };
});

export const syncPaypal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  await admin(context);
  const { syncPaypalPlans } = await import("./paypal.server");
  return syncPaypalPlans(context.userId);
});

export const enablePaypal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ enabled: z.boolean() }).strict().parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  const { paypalConfig, paypalCredentialsAvailable } = await import("./paypal.server");
  const s = await paypalConfig();
  const { data: p } = await context.supabase.from("subscription_plans").select("*").eq("code", "pro").single();
  if (!s || (data.enabled && paypalReadiness(paypalCredentialsAvailable(), { ...s, enabled: true }, p) !== "ready")) throw new Error("Sync and credentials required / يلزم إعداد المفاتيح والمزامنة");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: saved, error } = await supabaseAdmin.from("paypal_settings").update({ enabled: data.enabled, updated_by: context.userId }).eq("id", 1).eq("updated_at", s.updated_at).select("id").maybeSingle();
  if (error || !saved) throw new Error("Settings changed; retry");
  return { ok: true };
});

export const startPaypalSubscription = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => ConsentSchema.parse(v)).handler(async ({ data, context }) => {
  const origin = validPaypalOrigin(data.origin);
  const { requirePaypalReady, paypalApi } = await import("./paypal.server");
  const { settings, plan } = await requirePaypalReady();
  const price = data.billing === "year" ? plan.price_year_cents : plan.price_month_cents;
  if (price !== data.expectedPriceCents || plan.currency !== data.expectedCurrency) throw new Error("Price changed; refresh and accept again / تغير السعر؛ حدّث الصفحة ووافق مجددًا");
  const remotePlan = data.billing === "year" ? settings.plan_id_year : settings.plan_id_month;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: prior, error: priorError } = await supabaseAdmin.from("subscription_consents").select("id,gateway_subscription_id").eq("user_id", context.userId).eq("gateway", "paypal").order("created_at", { ascending: false }).limit(20);
  if (priorError) throw new Error("Subscription lookup failed");
  for (const c of prior ?? []) {
    if (!c.gateway_subscription_id) continue;
    const r = await paypalApi(settings.environment, `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}`);
    if (["ACTIVE", "APPROVAL_PENDING", "APPROVED", "SUSPENDED"].includes(r.status)) throw new Error("An existing PayPal subscription must be managed or cancelled first / لديك اشتراك PayPal؛ أدره أو ألغِه أولاً");
  }
  const { data: consent, error } = await supabaseAdmin.from("subscription_consents").insert({ user_id: context.userId, plan_code: plan.code, billing: data.billing, price_cents: price, currency: plan.currency, terms_version: data.termsVersion, accepted_auto_renew: true, accepted_no_refund: true, paypal_plan_id: remotePlan, paypal_environment: settings.environment, user_agent: getRequestHeader("user-agent")?.slice(0, 500) ?? null }).select("id").single();
  if (error || !consent) throw new Error("Consent could not be recorded");
  const remote = await paypalApi(settings.environment, "/v1/billing/subscriptions", { plan_id: remotePlan, custom_id: buildCustomId(context.userId, data.billing, consent.id), application_context: { brand_name: "BMK", user_action: "SUBSCRIBE_NOW", return_url: `${origin}/pricing?paypal=return`, cancel_url: `${origin}/pricing?paypal=cancel` } }, consent.id);
  const subscriptionId = z.string().regex(/^I-[A-Z0-9]+$/).parse(remote.id);
  const approval = z.string().url().parse(remote.links?.find((l: any) => l.rel === "approve")?.href);
  const approvalUrl = new URL(approval);
  if (approvalUrl.protocol !== "https:" || approvalUrl.hostname !== (settings.environment === "live" ? "www.paypal.com" : "www.sandbox.paypal.com")) throw new Error("Invalid PayPal approval URL");
  const { error: bindError } = await supabaseAdmin.from("subscription_consents").update({ gateway_subscription_id: subscriptionId }).eq("id", consent.id).eq("user_id", context.userId);
  if (bindError) throw new Error("Subscription not bound; do not approve");
  return { url: approval };
});

export const listMyPaypal = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("subscription_consents").select("id,billing,price_cents,currency,created_at,gateway_subscription_id,paypal_environment").eq("user_id", context.userId).eq("gateway", "paypal").not("gateway_subscription_id", "is", null).order("created_at", { ascending: false }).limit(20);
  if (error) throw new Error("Subscriptions unavailable");
  const { data: subscriptions, error: subError } = await context.supabase.from("user_subscriptions").select("gateway_subscription_id,status,current_period_end,cancel_at_period_end").eq("user_id", context.userId).eq("gateway", "paypal");
  if (subError) throw new Error("Subscriptions unavailable");
  return (data ?? []).map((c) => ({ ...c, subscription: subscriptions?.find((s) => s.gateway_subscription_id === c.gateway_subscription_id) ?? null }));
});

export const reconcileMyPaypal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => z.object({ consentId: z.string().uuid(), cancel: z.boolean().default(false) }).strict().parse(v)).handler(async ({ data, context }) => {
  const { data: c, error } = await context.supabase.from("subscription_consents").select("*").eq("id", data.consentId).eq("user_id", context.userId).single();
  if (error || !c?.gateway_subscription_id || !c.paypal_environment) throw new Error("Subscription not owned / الاشتراك غير موجود");
  const { paypalApi, applyPaypalEvent } = await import("./paypal.server");
  if (data.cancel) {
    const remote = await paypalApi(c.paypal_environment, `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}`);
    if (remote.status !== "CANCELLED") await paypalApi(c.paypal_environment, `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}/cancel`, { reason: "Customer cancelled automatic renewal from BMK" }, `cancel-${c.id}`);
  }
  const r = await paypalApi(c.paypal_environment, `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}`);
  const kind = r.status === "CANCELLED" ? "cancel" : ["SUSPENDED", "EXPIRED"].includes(r.status) ? "deactivate" : "activate";
  if (kind === "activate" && r.status !== "ACTIVE") return { result: "pending" };
  const result = await applyPaypalEvent({ kind, eventId: `reconcile:${c.gateway_subscription_id}:${r.status}:${r.billing_info?.last_payment?.time ?? "none"}`, subscriptionId: c.gateway_subscription_id, ...(kind === "deactivate" ? { status: r.status === "EXPIRED" ? "expired" as const : "suspended" as const } : {}) } as any, c.paypal_environment);
  return { result };
});