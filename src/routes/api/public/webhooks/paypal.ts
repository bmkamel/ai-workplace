import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { planPaypalEvent } from "@/lib/paypal";

export const Route = createFileRoute("/api/public/webhooks/paypal")({
  server: { handlers: { POST: async ({ request }) => {
    try {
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