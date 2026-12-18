import { createFileRoute } from "@tanstack/react-router";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { sanitizeTelemetryEvent } from "@/lib/security-warnings-6";

// Public, unauthenticated, log-only endpoint. Only an allowlisted event
// kind and a query-free route template are logged; raw caller payloads
// (messages, stacks, URLs, user agents) are dropped, so personal data
// cannot be planted in diagnostic logs.
export const Route = createFileRoute("/api/public/client-telemetry")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!rateLimit(`telemetry:${clientIp(request.headers)}`, 30, 60 * 1000)) {
          return new Response(null, { status: 429 });
        }
        try {
          const body = await request.text();
          if (body.length > 8192) return new Response(null, { status: 413 });
          const safe = sanitizeTelemetryEvent(JSON.parse(body) as unknown);
          if (safe) {
            // eslint-disable-next-line no-console
            console.error("[client-telemetry]", safe.kind, safe.route);
          }
        } catch {
          /* ignore malformed payloads; never log them */
        }
        return new Response(null, { status: 204 });
      },
    },
  },
});
