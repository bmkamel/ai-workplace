import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getRequest, getRequestHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ConsentSchema, PricingInputSchema, buildCustomId, paypalReadiness, selectPaypalCheckout, validPaypalOrigin } from "./paypal";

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
  const live = s.environment === "live";
  const newSubscriptionsEnabled = PAID_SUBSCRIPTIONS_ENABLED && live && s.enabled;
  return { ...s, configured: live && s.configured, enabled: newSubscriptionsEnabled, synced: live && s.synced, ready: newSubscriptionsEnabled && paypalCredentialsAvailable("live") && s.synced, hasCredentials: live && paypalCredentialsAvailable("live") };
});

const AdminEnvironmentSchema = z.object({ environment: z.enum(["sandbox", "live"]) }).strict();

export const getPaypalAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => AdminEnvironmentSchema.parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  const { paypalConfig, paypalCredentialsAvailable } = await import("./paypal.server");
  if (data.environment === "sandbox") {
    const { paypalSandboxDrafts } = await import("./paypal-sandbox-settings.server");
    const draft = paypalSandboxDrafts.read(context.userId, getRequest().url);
    const plan = draft ? { price_month_cents: draft.monthCents, price_year_cents: draft.yearCents, currency: draft.currency } : null;
    return { settings: null, plan, hasCredentials: paypalCredentialsAvailable("sandbox"), reason: "not_synced" as const, storage: "development_draft" as const };
  }
  const settings = await paypalConfig();
  const { data: plan, error } = await context.supabase.from("subscription_plans").select("price_month_cents,price_year_cents,currency").eq("code", "pro").single();
  if (error) throw new Error("Plan unavailable");
  return { settings, plan, hasCredentials: paypalCredentialsAvailable("live"), reason: paypalReadiness(paypalCredentialsAvailable("live"), settings, plan), storage: "shared_live" as const };
});

export const savePaypalPrices = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => PricingInputSchema.extend({ environment: z.enum(["sandbox", "live"]) }).parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  if (data.environment === "sandbox") {
    const { paypalSandboxDrafts } = await import("./paypal-sandbox-settings.server");
    paypalSandboxDrafts.save(context.userId, getRequest().url, { monthCents: data.monthCents, yearCents: data.yearCents, currency: data.currency });
    return { ok: true };
  }
  const { error } = await context.supabase.rpc("paypal_save_prices", { p_month: data.monthCents, p_year: data.yearCents, p_currency: data.currency, p_environment: data.environment });
  if (error) throw new Error("Prices could not be saved / تعذر حفظ الأسعار");
  return { ok: true };
});

export const syncPaypal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => AdminEnvironmentSchema.parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  const { requireLivePaypalSettings } = await import("./paypal-sandbox-settings.server");
  requireLivePaypalSettings(data.environment);
  const { syncPaypalPlans } = await import("./paypal.server");
  return syncPaypalPlans(context.userId);
});

export const enablePaypal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => AdminEnvironmentSchema.extend({ enabled: z.boolean() }).strict().parse(v)).handler(async ({ data, context }) => {
  await admin(context);
  const { requireLivePaypalSettings } = await import("./paypal-sandbox-settings.server");
  requireLivePaypalSettings(data.environment);
  const { paypalConfig, paypalCredentialsAvailable } = await import("./paypal.server");
  const s = await paypalConfig();
  requireLivePaypalSettings(s?.environment);
  const { data: p } = await context.supabase.from("subscription_plans").select("*").eq("code", s?.plan_code ?? "pro").single();
  if (!s || (data.enabled && paypalReadiness(paypalCredentialsAvailable(s.environment), { ...s, enabled: true }, p) !== "ready")) throw new Error("Sync and credentials required / يلزم إعداد المفاتيح والمزامنة");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: saved, error } = await supabaseAdmin.from("paypal_settings").update({ enabled: data.enabled, updated_by: context.userId }).eq("id", 1).eq("updated_at", s.updated_at).select("id").maybeSingle();
  if (error || !saved) throw new Error("Settings changed; retry");
  return { ok: true };
});

export const startPaypalSubscription = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((v: unknown) => ConsentSchema.parse(v)).handler(async ({ data, context }) => {
  if (!PAID_SUBSCRIPTIONS_ENABLED) {
    throw new Error("Paid subscriptions are not available during the free launch.");
  }
  const origin = validPaypalOrigin(data.origin);
  const { requirePaypalReady, paypalApi, paypalCredentialsAvailable } = await import("./paypal.server");
  const { settings, plan } = await requirePaypalReady();
  const { price, remotePlanId: remotePlan } = selectPaypalCheckout(paypalCredentialsAvailable(settings.environment), settings, plan, data.billing, data.expectedPriceCents, data.expectedCurrency);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const cleared: string[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data: prior, error: priorError } = await supabaseAdmin.from("subscription_consents").select("id,gateway_subscription_id,paypal_environment").eq("user_id", context.userId).eq("gateway", "paypal").not("gateway_subscription_id", "is", null).order("created_at").range(offset, offset + 999);
    if (priorError) throw new Error("Subscription lookup failed");
    for (const c of prior ?? []) {
      if (!c.gateway_subscription_id || !c.paypal_environment) throw new Error("Existing subscription needs verification");
      const r = await paypalApi(c.paypal_environment, `/v1/billing/subscriptions/${encodeURIComponent(c.gateway_subscription_id)}`);
      if (!["CANCELLED", "EXPIRED"].includes(r.status)) throw new Error("An existing PayPal subscription must be managed or cancelled first / لديك اشتراك PayPal؛ أدره أو ألغِه أولاً");
      cleared.push(c.id);
    }
    if (!prior || prior.length < 1000) break;
  }
  if (!remotePlan) throw new Error("Remote plan unavailable");
  const { data: consentId, error } = await supabaseAdmin.rpc("paypal_reserve_consent", { p_user: context.userId, p_billing: data.billing, p_price: price, p_currency: plan.currency, p_terms: data.termsVersion, p_plan: remotePlan, p_environment: settings.environment, p_cleared: cleared, p_agent: getRequestHeader("user-agent")?.slice(0, 500) ?? "" });
  const consent = consentId ? { id: consentId } : null;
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
  const { managePaypalConsent } = await import("./paypal.server");
  return managePaypalConsent(c, context.userId, data.cancel);
});