import { createFileRoute } from "@tanstack/react-router";

type CountResult = { count: number | null; error: unknown };

/** Builds the public stats response. Never reports a count it could not read. */
export function buildStatsResponse(results: { modules: CountResult; agents: CountResult; skills: CountResult }) {
  const ok = Object.values(results).every((r) => !r.error && typeof r.count === "number");
  if (!ok) {
    return Response.json(
      { platform: "BMK Enterprise Career Simulation", available: false, updated_at: new Date().toISOString() },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(
    {
      platform: "BMK Enterprise Career Simulation",
      available: true,
      modules: results.modules.count,
      ai_agents: results.agents.count,
      ai_skills: results.skills.count,
      standards: ["IFRS", "IAS", "IPSAS", "ISA", "COSO", "GAAP"],
      version: "2.0",
      updated_at: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}

/**
 * Public BMK Platform Stats API
 * GET /api/public/stats — aggregate counts only (no PII), read with the publishable key under RLS.
 */
export const Route = createFileRoute("/api/public/stats")({
  server: {
    handlers: {
      GET: async () => {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_PUBLISHABLE_KEY;
        const fail = { count: null, error: "unconfigured" };
        if (!url || !key) return buildStatsResponse({ modules: fail, agents: fail, skills: fail });
        try {
          const { createClient } = await import("@supabase/supabase-js");
          const client = createClient(url, key, { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } });
          const [modules, agents, skills] = await Promise.all([
            client.from("bmk_modules").select("*", { count: "exact", head: true }),
            client.from("ai_agents").select("*", { count: "exact", head: true }),
            client.from("ai_skills").select("*", { count: "exact", head: true }),
          ]);
          return buildStatsResponse({ modules, agents, skills });
        } catch (error) {
          return buildStatsResponse({ modules: { count: null, error }, agents: fail, skills: fail });
        }
      },
    },
  },
});
