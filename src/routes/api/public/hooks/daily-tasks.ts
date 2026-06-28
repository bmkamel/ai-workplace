import { createFileRoute } from "@tanstack/react-router";

/**
 * Daily auto-generation of work tasks for every active workspace session.
 * Triggered by pg_cron once a day; idempotent because the helper only tops
 * each session up to the daily target.
 */
export const Route = createFileRoute("/api/public/hooks/daily-tasks")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Light validation: require Supabase anon apikey header (set by pg_cron).
        const anon = request.headers.get("apikey");
        const expected = process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
        if (!anon || !expected || anon !== expected) {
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
