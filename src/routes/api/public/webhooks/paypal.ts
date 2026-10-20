import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { planPaypalEvent } from "@/lib/paypal";

export const Route = createFileRoute("/api/public/webhooks/paypal")({
  server: { handlers: {
    // GET otherwise falls through to the HTML renderer; it is not a webhook test.
    GET: () => new Response("Method not allowed", { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } }),
    HEAD: () => new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } }),
    POST: async ({ request }) => {
    try {
      // Reject unsigned probes before loading payment configuration. A missing
      // signature is a caller error, not a temporary payment-service outage.
      const transmissionHeaders = ["paypal-auth-algo", "paypal-cert-url", "paypal-transmission-id", "paypal-transmission-sig", "paypal-transmission-time"];
      if (transmissionHeaders.some((name) => !request.headers.get(name))) return new Response("Invalid signature", { status: 401, headers: { "Cache-Control": "no-store" } });
      const { paypalCredentialsAvailable, paypalConfig, verifyPaypalWebhook, applyPaypalEvent } = await import("@/lib/paypal.server");
      if (!paypalCredentialsAvailable()) return new Response("PayPal not configured", { status: 503 });
      if (Number(request.headers.get("content-length") ?? 0) > 262144) return new Response("Too large", { status: 413 });
      const raw = await request.text();
      if (raw.length > 262144) return new Response("Too large", { status: 413 });
      let event: unknown;
      try { event = z.object({ id: z.string().min(1).max(200), event_type: z.string().min(1).max(150), resource: z.record(z.unknown()) }).passthrough().parse(JSON.parse(raw)); }
      catch { return new Response("Invalid payload", { status: 400 }); }
      const config = await paypalConfig();
      if (!config) return new Response("PayPal not configured", { status: 503 });
      if (!await verifyPaypalWebhook(request.headers, event, config.environment)) return new Response("Invalid signature", { status: 401 });
      const action = planPaypalEvent(event);
      if (action.kind === "ignore") return new Response("ignored");
      const result = await applyPaypalEvent(action, config.environment);
      return new Response(result, { headers: { "Cache-Control": "no-store" } });
    } catch {
      console.error("PayPal notification could not be verified or committed");
      return new Response("Retry later", { status: 503 });
    }
  } } },
});