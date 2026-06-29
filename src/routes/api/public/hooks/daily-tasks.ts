import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "crypto";

/**
 * Daily auto-generation of work tasks for every active workspace session.
 * Triggered by pg_cron once a day; idempotent because the helper only tops
 * each session up to the daily target.
 *
 * Auth: requires a long random shared secret in the `x-cron-secret` header,
 * matching the server-only `CRON_SECRET` env var. The Supabase publishable
 * key is NOT acceptable here — it ships in every client bundle.
 */
export const Route = createFileRoute("/api/public/hooks/daily-tasks")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const provided = request.headers.get("x-cron-secret") ?? "";
        const expected = process.env.CRON_SECRET ?? "";
        const ok = (() => {
          if (!provided || !expected) return false;
          const a = Buffer.from(provided);
          const b = Buffer.from(expected);
          if (a.length !== b.length) return false;
          try {
            return timingSafeEqual(a, b);
          } catch {
            return false;
          }
        })();
        if (!ok) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }

        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { runDailyTaskGenerationForAll } = await import("@/lib/workspace-daily.server");
          const result = await runDailyTaskGenerationForAll(supabaseAdmin);
          return new Response(
            JSON.stringify({ success: true, ...result, at: new Date().toISOString() }),
            { headers: { "Content-Type": "application/json" } },
          );
        } catch (err) {
          return new Response(
            JSON.stringify({ success: false, error: (err as Error).message }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
