import { createFileRoute } from "@tanstack/react-router";

/**
 * Monthly auto-generated AI performance reviews for active employment contracts.
 * Idempotent per (user_id, period) — skips if a review already exists this month.
 */
export const Route = createFileRoute("/api/public/cron/performance-reviews")({
  server: {
    handlers: {
      POST: async () => {
        try {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const now = new Date();
          const periodStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);
          const periodEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().slice(0, 10);

          const { data: contracts } = await supabaseAdmin
            .from("employment_contracts")
            .select("user_id, job_title")
            .eq("status", "active");

          let created = 0;
          for (const c of contracts ?? []) {
            const { data: existing } = await supabaseAdmin
              .from("performance_reviews")
              .select("id")
              .eq("user_id", c.user_id)
              .eq("period_start", periodStart)
              .maybeSingle();
            if (existing) continue;

            // Aggregate XP and tasks in the period
            const { data: xp } = await supabaseAdmin
              .from("points_ledger")
              .select("points")
              .eq("user_id", c.user_id)
              .gte("created_at", periodStart)
              .lte("created_at", periodEnd + "T23:59:59");
            const totalXp = (xp ?? []).reduce((s, r) => s + (r.points ?? 0), 0);

            const rating = totalXp > 500 ? 5 : totalXp > 300 ? 4 : totalXp > 150 ? 3 : 2;
            const summary = `مراجعة آلية للفترة ${periodStart} → ${periodEnd}. إجمالي النقاط: ${totalXp}. التقييم: ${rating}/5.`;

            await supabaseAdmin.from("performance_reviews").insert({
              user_id: c.user_id,
              period_start: periodStart,
              period_end: periodEnd,
              overall_rating: rating,
              summary,
              strengths: totalXp > 300 ? ["انتظام في إنجاز المهام", "تطبيق معايير IFRS"] : ["الالتزام بالحضور"],
              improvements: totalXp < 300 ? ["زيادة معدل إنجاز المهام اليومية", "إكمال مزيد من الأكاديميات"] : ["تطوير مهارات قيادية"],
              reviewer: "AI Manager",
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
