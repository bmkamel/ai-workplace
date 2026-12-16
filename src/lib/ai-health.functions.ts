import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Admin AI health status: which providers are configured (presence only,
 * never key values), the effective free-first fallback chain, and the daily
 * cap. Empty chain = every AI surface is honestly disabled (missing_key).
 */
export const getAIHealth = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await (context.supabase as never as {
      rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown }>;
    }).rpc("am_i_admin");
    if (!data) throw new Error("Forbidden");
    const { getAIHealthStatus } = await import("./ai-gateway.server");
    return getAIHealthStatus();
  });
