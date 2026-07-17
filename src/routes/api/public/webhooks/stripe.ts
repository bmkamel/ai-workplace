import { createFileRoute } from "@tanstack/react-router";
import { verifyStripeSignature } from "@/lib/payment-gateway.server";

/**
 * Stripe webhook — fulfills paid subscriptions.
 * Configure in Stripe Dashboard:
 *   URL:    https://<domain>/api/public/webhooks/stripe
 *   Events: checkout.session.completed, invoice.paid
 *   Copy the signing secret to STRIPE_WEBHOOK_SECRET.
 */
export const Route = createFileRoute("/api/public/webhooks/stripe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!secret) return new Response("Webhook not configured", { status: 503 });
        const signature = request.headers.get("stripe-signature") ?? "";
        const rawBody = await request.text();
        if (!verifyStripeSignature(rawBody, signature, secret)) {
          return new Response("Invalid signature", { status: 401 });
        }
        const event = JSON.parse(rawBody) as { type: string; data: { object: Record<string, unknown> } };
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        if (event.type === "checkout.session.completed") {
          const s = event.data.object as {
            id?: string;
            client_reference_id?: string;
            customer?: string;
            subscription?: string;
            amount_total?: number;
            currency?: string;
            metadata?: { user_id?: string; plan_code?: string };
          };
          const userId = s.metadata?.user_id ?? s.client_reference_id ?? null;
          const planCode = s.metadata?.plan_code ?? null;
          if (!userId || !planCode) return new Response("ok", { status: 200 });

          const { data: plan } = await supabaseAdmin
            .from("subscription_plans")
            .select("id, features")
            .eq("code", planCode)
            .maybeSingle();
          if (!plan) return new Response("plan_missing", { status: 200 });

          // Upsert active subscription (per user + plan)
          const { data: existing } = await supabaseAdmin
            .from("user_subscriptions")
            .select("id")
            .eq("user_id", userId)
            .eq("plan_id", plan.id)
            .maybeSingle();
          const subRow = {
            user_id: userId,
            plan_id: plan.id,
            status: "active",
            gateway: "stripe",
            gateway_customer_id: s.customer ?? null,
            gateway_subscription_id: s.subscription ?? null,
          };
          if (existing) {
            await supabaseAdmin.from("user_subscriptions").update(subRow).eq("id", existing.id);
          } else {
            await supabaseAdmin.from("user_subscriptions").insert(subRow);
          }

          // Grant entitlements for every feature on the plan
          const features = Array.isArray(plan.features) ? (plan.features as string[]) : [];
          if (features.length) {
            await supabaseAdmin.from("entitlements").upsert(
              features.map((code) => ({ user_id: userId, resource_code: code, source: `stripe:${planCode}` })),
              { onConflict: "user_id,resource_code" },
            );
          }

          // Record the payment
          await supabaseAdmin.from("payment_transactions").insert({
            user_id: userId,
            gateway: "stripe",
            gateway_txn_id: s.id ?? null,
            amount_cents: s.amount_total ?? 0,
            currency: (s.currency ?? "usd").toUpperCase(),
            status: "succeeded",
            metadata: { plan_code: planCode, event: event.type },
          });
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});
