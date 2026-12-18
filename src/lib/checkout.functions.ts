import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { trustedCheckoutOrigin } from "@/lib/security-warnings-6";

/** Grant every feature listed on a plan as an entitlement row. */
async function grantPlanEntitlements(
  supabaseAdmin: { from: (t: string) => { upsert: (rows: unknown, opts?: unknown) => Promise<{ error: unknown }> } },
  userId: string,
  features: string[],
  source: string,
) {
  if (!features?.length) return;
  const rows = features.map((code) => ({
    user_id: userId,
    resource_code: code,
    source,
  }));
  await supabaseAdmin.from("entitlements").upsert(rows, { onConflict: "user_id,resource_code" });
}

/** Start a checkout session for a plan. */
export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ planCode: z.string().min(1).max(64), billing: z.enum(["month", "year"]), origin: z.string().max(200) }).strict().parse(d))
  .handler(async ({ data, context }) => {
    // Never trust a caller-supplied origin for redirect URLs.
    const origin = trustedCheckoutOrigin(data.origin);
    const { data: plan, error } = await context.supabase
      .from("subscription_plans")
      .select("id, code, price_month_cents, price_year_cents, currency, features")
      .eq("code", data.planCode)
      .single();
    if (error || !plan) throw new Error("Plan not found");

    const amount = data.billing === "year" ? plan.price_year_cents : plan.price_month_cents;
    if (!PAID_SUBSCRIPTIONS_ENABLED && (plan.code !== "free" || amount > 0)) {
      throw new Error("Paid subscriptions are not available during the free launch.");
    }

    // Enterprise = talk to sales, never charge on the checkout page.
    if (plan.code === "enterprise") {
      return { url: `${origin}/contact?plan=enterprise`, gateway: "contact" as const };
    }

    if (amount <= 0) {
      // Free plan — grant every advertised feature as an entitlement.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const features = Array.isArray(plan.features) ? (plan.features as string[]) : [];
      await grantPlanEntitlements(
        supabaseAdmin as unknown as Parameters<typeof grantPlanEntitlements>[0],
        context.userId,
        features.length ? features : ["stage_1_training"],
        "free_plan",
      );
      // Record the free-tier subscription so downstream reads see an active plan.
      const { data: existingSub } = await supabaseAdmin
        .from("user_subscriptions")
        .select("id")
        .eq("user_id", context.userId)
        .eq("plan_id", plan.id)
        .maybeSingle();
      if (!existingSub) {
        await supabaseAdmin.from("user_subscriptions").insert({
          user_id: context.userId,
          plan_id: plan.id,
          status: "active",
          gateway: "free",
        });
      }
      return { url: `${origin}/dashboard?activated=free`, gateway: "free" as const };
    }
    const { createCheckoutSession, isStripeCheckoutReady } = await import("./payment-gateway.server");
    // Never start a card payment that cannot be fulfilled (missing keys/webhook secret).
    if (!isStripeCheckoutReady()) {
      return { url: `${origin}/contact?plan=${encodeURIComponent(plan.code)}`, gateway: "unavailable" as const };
    }
    const session = await createCheckoutSession({
      userId: context.userId,
      planCode: plan.code,
      billing: data.billing,
      amountCents: amount,
      currency: plan.currency,
      successUrl: `${origin}/dashboard?checkout=success`,
      cancelUrl: `${origin}/pricing?checkout=cancel`,
    });
    return { url: session.url, gateway: session.gateway };
  });
