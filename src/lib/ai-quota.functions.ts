import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { resolveDailyLimit } from "@/lib/ai-usage";
import { PAID_SUBSCRIPTIONS_ENABLED } from "@/lib/subscription-launch";
import { buildAiQuotaStatus } from "@/lib/ai-quota-status";

/** The caller's own AI allowance: enforced daily limit, usage today/this month and usage per AI surface. */
export const getAiQuotaStatus = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    const monthStart = `${day.slice(0, 7)}-01`;
    const [daily, calls] = await Promise.all([
      supabaseAdmin.from("ai_usage_daily").select("day,call_count").eq("user_id", userId).gte("day", monthStart),
      supabaseAdmin.from("ai_gateway_logs").select("agent_code,operation")
        .eq("user_id", userId).eq("status", "success").gte("created_at", `${day}T00:00:00Z`).limit(1000),
    ]);
    const rows = (daily.data ?? []) as { day: string; call_count: number }[];
    return buildAiQuotaStatus({
      tier: "free_launch",
      dailyLimit: resolveDailyLimit(process.env["AI_DAILY_CALL_LIMIT"]),
      usedToday: rows.find((r) => r.day === day)?.call_count ?? 0,
      usedThisMonth: rows.reduce((s, r) => s + (r.call_count ?? 0), 0),
      calls: (calls.data ?? []) as { agent_code: string | null; operation: string | null }[],
      // The per-plan credit model is informational until paid subscriptions launch.
      planEnforced: PAID_SUBSCRIPTIONS_ENABLED,
    });
  });
