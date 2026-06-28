import { createFileRoute } from "@tanstack/react-router";

/**
 * Public BMK Platform Stats API
 * GET /api/public/stats — returns aggregate platform metrics (no PII)
 */
export const Route = createFileRoute("/api/public/stats")({
  server: {
    handlers: {
      GET: async () => {
        const { createClient } = await import("@supabase/supabase-js");
        const client = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_PUBLISHABLE_KEY!,
          { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
        );

        const [{ count: modules }, { count: agents }, { count: skills }] = await Promise.all([
          client.from("bmk_modules").select("*", { count: "exact", head: true }),
          client.from("ai_agents").select("*", { count: "exact", head: true }),
          client.from("ai_skills").select("*", { count: "exact", head: true }),
        ]);

        return Response.json({
          platform: "BMK Enterprise Career Simulation",
          modules: modules ?? 0,
          ai_agents: agents ?? 0,
          ai_skills: skills ?? 0,
          standards: ["IFRS", "IAS", "IPSAS", "ISA", "COSO", "GAAP"],
          version: "2.0",
          updated_at: new Date().toISOString(),
        }, { headers: { "Cache-Control": "public, max-age=300" } });
      },
    },
  },
});
