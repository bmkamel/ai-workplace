import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

export const Route = createFileRoute("/api/public/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.WEBHOOK_SECRET;
        if (!secret) return new Response("Webhook not configured", { status: 503 });

        const signature = request.headers.get("x-webhook-signature");
        const body = await request.text();

        if (!signature) return new Response("Missing signature", { status: 401 });
        const expected = createHmac("sha256", secret).update(body).digest("hex");
        const sigBuf = Buffer.from(signature);
        const expBuf = Buffer.from(expected);
        if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
          return new Response("Invalid signature", { status: 401 });
        }

        let payload: { event?: string; data?: unknown };
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        await supabaseAdmin.from("audit_logs").insert({
          action: `webhook:${payload.event ?? "unknown"}`,
          entity: "webhook",
          metadata: payload.data as never,
        });

        return Response.json({ ok: true, received: payload.event ?? "unknown" });
      },
    },
  },
});
