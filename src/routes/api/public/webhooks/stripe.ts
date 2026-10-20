import { createFileRoute } from "@tanstack/react-router";
import { verifyStripeSignature } from "@/lib/stripe-signature";
import { planStripeEvent, stripePaidMatchesPlan } from "@/lib/stripe-webhook";

/**
 * Stripe webhook — fulfills and cancels subscriptions.
 * Events: checkout.session.completed, customer.subscription.deleted
 * Requires STRIPE_WEBHOOK_SECRET. Each event id is processed once
 * (unique index on payment_transactions(gateway, gateway_txn_id)).
 */
export const Route = createFileRoute("/api/public/webhooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!secret) return new Response("Webhook not configured", { status: 503 });
        const signature = request.headers.get("stripe-signature") ?? "";
        const rawBody = await request.text();
        if (!(await verifyStripeSignature(rawBody, signature, secret))) {
          return new Response("Invalid signature", { status: 401 });
        }
        let event: unknown;
        try {
          event = JSON.parse(rawBody);
        } catch {
          return new Response("Bad payload", { status: 400 });
        }
        const action = planStripeEvent(event);
        if (action.kind === "ignore") return new Response("ok", { status: 200 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        if (action.kind === "activate") {
          const { data: plan } = await supabaseAdmin
            .from("subscription_plans")
            .select("id, features, price_month_cents, price_year_cents, currency")
            .eq("code", action.planCode)
            .maybeSingle();
          if (!plan) return new Response("plan_missing", { status: 200 });
          const priceOk = stripePaidMatchesPlan(action, plan);

          // Claim the event first: a duplicate delivery hits the unique index and stops here.
          const { data: claim, error: claimErr } = await supabaseAdmin
            .from("payment_transactions")
            .insert({
              user_id: action.userId,
              gateway: "stripe",
              gateway_txn_id: action.eventId,
              amount_cents: action.amountCents,
              currency: action.currency,
              status: priceOk ? "processing" : "failed",
              metadata: { plan_code: action.planCode, billing: action.billing, event: "checkout.session.completed", ...(priceOk ? {} : { reason: "price_mismatch" }) },
            })
            .select("id")
            .single();
          if (claimErr) {
            if ((claimErr as { code?: string }).code === "23505") return new Response("duplicate", { status: 200 });
            return new Response("db_error", { status: 500 });
          }
          // Paid amount differs from the plan price: record it for review, grant nothing.
          if (!priceOk) return new Response("price_mismatch", { status: 200 });

          const { data: existing } = await supabaseAdmin
            .from("user_subscriptions")
            .select("id")
            .eq("user_id", action.userId)
            .eq("plan_id", plan.id)
            .maybeSingle();
          const subRow = {
            user_id: action.userId,
            plan_id: plan.id,
            status: "active",
            gateway: "stripe",
            gateway_customer_id: action.customerId,
            gateway_subscription_id: action.subscriptionId,
          };
          const subRes = existing
            ? await supabaseAdmin.from("user_subscriptions").update(subRow).eq("id", existing.id)
            : await supabaseAdmin.from("user_subscriptions").insert(subRow);

          const features = Array.isArray(plan.features) ? (plan.features as string[]) : [];
          const entRes = features.length
            ? await supabaseAdmin.from("entitlements").upsert(
                features.map((code) => ({ user_id: action.userId, resource_code: code, source: `stripe:${action.planCode}` })),
                { onConflict: "user_id,resource_code" },
              )
            : { error: null };

          const ok = !subRes.error && !entRes.error;
          await supabaseAdmin.from("payment_transactions").update({ status: ok ? "succeeded" : "failed" }).eq("id", claim.id);
          return new Response(ok ? "ok" : "fulfil_failed", { status: ok ? 200 : 500 });
        }

        // cancel
        const { data: sub } = await supabaseAdmin
          .from("user_subscriptions")
          .select("id, user_id, plan_id, subscription_plans(code)")
          .eq("gateway", "stripe")
          .eq("gateway_subscription_id", action.subscriptionId)
          .maybeSingle();
        if (!sub) return new Response("ok", { status: 200 });
        await supabaseAdmin.from("user_subscriptions").update({ status: "canceled" }).eq("id", sub.id);
        const code = (sub as { subscription_plans?: { code?: string } | null }).subscription_plans?.code;
        if (code) {
          await supabaseAdmin.from("entitlements").delete().eq("user_id", sub.user_id).eq("source", `stripe:${code}`);
        }
        return new Response("ok", { status: 200 });
      },
    },
  },
});
