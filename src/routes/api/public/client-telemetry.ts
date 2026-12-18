import { createFileRoute } from "@tanstack/react-router";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { redactPii } from "@/lib/ai-guard";

// Public, unauthenticated, log-only endpoint. Echoes the event to the
// server logs so we can inspect module-load + hydration failures in
// production worker logs without storing any user PII.
export const Route = createFileRoute("/api/public/client-telemetry")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!rateLimit(`telemetry:${clientIp(request.headers)}`, 60, 60 * 1000)) {
          return new Response(null, { status: 429 });
        }
        try {
          const body = await request.text();
          // Cap at 8 KB to avoid log abuse
          const safe = redactPii(body.length > 8192 ? body.slice(0, 8192) + "…[truncated]" : body);
          // eslint-disable-next-line no-console
          console.error("[client-telemetry]", safe);
        } catch {
          /* ignore */
        }
        return new Response(null, { status: 204 });
      },
      OPTIONS: () =>
        new Response(null, {
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "POST, OPTIONS",
            "access-control-allow-headers": "content-type",
          },
        }),
    },
  },
});
