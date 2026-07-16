import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Start a checkout session for a plan. */
export const startCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { planCode: string; billing: "month" | "year"; origin: string }) => d)
  .handler(async ({ data, context }) => {
    const { data: plan, error } = await context.supabase
      .from("subscription_plans")
      .select("code, price_month_cents, price_year_cents, currency")
      .eq("code", data.planCode)
      .single();
    if (error || !plan) throw new Error("Plan not found");
    const amount = data.billing === "year" ? plan.price_year_cents : plan.price_month_cents;
    if (amount <= 0) {
      // Free plan — grant entitlements directly
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("entitlements").upsert(
        { user_id: context.userId, resource_code: "stage_1_training", source: "free_plan" },
        { onConflict: "user_id,resource_code" },
      );
      return { url: `${data.origin}/dashboard?activated=free`, gateway: "free" as const };
    }
    const { createCheckoutSession } = await import("./payment-gateway.server");
    const session = await createCheckoutSession({
      userId: context.userId,
      planCode: plan.code,
      billing: data.billing,
      amountCents: amount,
      currency: plan.currency,
      successUrl: `${data.origin}/dashboard?checkout=success`,
      cancelUrl: `${data.origin}/pricing?checkout=cancel`,
    });
    return { url: session.url, gateway: session.gateway };
  });
