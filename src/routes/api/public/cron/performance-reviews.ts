import { createFileRoute } from "@tanstack/react-router";
import { requireCronSecret } from "@/lib/cron-auth.server";

/**
 * Monthly auto-generated AI performance reviews for active employment contracts.
 * Idempotent per (user_id, period) — skips if a review already exists.
 * Auth: requires `x-cron-secret` header matching the server-only `CRON_SECRET`.
 */
export const Route = createFileRoute("/api/public/cron/performance-reviews")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const unauthorized = requireCronSecret(request);
        if (unauthorized) return unauthorized;
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const now = new Date();
          const periodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);
          const periodEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);

          const { data: contracts } = await supabaseAdmin
            .from("employment_contracts")
            .select("user_id")
            .eq("status", "active");

          let created = 0;
          for (const c of contracts ?? []) {
            const userId = c.user_id;
            if (!userId) continue;

            const { data: existing } = await supabaseAdmin
              .from("performance_reviews")
              .select("id")
              .eq("user_id", userId)
              .eq("period_start", periodStart)
              .maybeSingle();
            if (existing) continue;

            const { data: xpRows } = await supabaseAdmin
              .from("points_ledger")
              .select("delta")
              .eq("user_id", userId)
              .gte("created_at", periodStart)
              .lte("created_at", periodEnd + "T23:59:59");
            const totalXp = (xpRows ?? []).reduce(
              (s: number, r: { delta: number | null }) => s + (r.delta ?? 0),
              0,
            );

            const score = Math.min(100, Math.round((totalXp / 500) * 100));
            const assessment = `مراجعة آلية للفترة ${periodStart} → ${periodEnd}. إجمالي النقاط: ${totalXp}. التقدير: ${score}/100.`;

            await supabaseAdmin.from("performance_reviews").insert({
              user_id: userId,
              period_start: periodStart,
              period_end: periodEnd,
              overall_score: score,
              ai_assessment: assessment,
              promotion_recommended: score >= 80,
            });
            created++;
          }

          return Response.json({ ok: true, created, period: { periodStart, periodEnd } });
        } catch (err) {
          return Response.json({ ok: false, error: (err as Error).message }, { status: 500 });
        }
      },
    },
  },
});
