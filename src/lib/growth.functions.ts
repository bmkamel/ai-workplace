import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type GrowthStats = {
  users: number;
  newUsers30d: number;
  events30d: number;
  simulationStarts: number;
  simulationCompletions: number;
  certificates: number;
  applications: number;
  conversionRate: number;
  topEvents: Array<{ event_type: string; count: number }>;
};

export type GrowthAction = {
  key: string;
  title_ar: string;
  title_en: string;
  impact: "high" | "medium" | "low";
  effort: "low" | "medium" | "high";
  confidence: number;
};

async function assertAdmin(supabase: {
  rpc: (fn: "am_i_admin") => PromiseLike<{ data: unknown; error: unknown }>;
}) {
  const { data } = await supabase.rpc("am_i_admin");
  if (!data) throw new Error("Forbidden");
}

/** Deterministic funnel + engagement stats — no AI calls. */
export const getGrowthStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase } = context;
    const since = new Date(Date.now() - 30 * 864e5).toISOString();

    const count = async (table: string, apply?: (q: any) => any) => {
      let q = (supabase.from(table as never) as any).select("*", { count: "exact", head: true });
      if (apply) q = apply(q);
      const { count: c } = await q;
      return c ?? 0;
    };

    const [users, newUsers30d, certificates, applications] = await Promise.all([
      count("profiles"),
      count("profiles", (q) => q.gte("created_at", since)),
      count("certificates"),
      count("job_applications"),
    ]);

    const { data: events } = await supabase
      .from("analytics_events")
      .select("event_type")
      .gte("created_at", since)
      .limit(5000);

    const tally = new Map<string, number>();
    for (const e of (events ?? []) as Array<{ event_type: string }>) {
      tally.set(e.event_type, (tally.get(e.event_type) ?? 0) + 1);
    }
    const topEvents = [...tally.entries()]
      .map(([event_type, c]) => ({ event_type, count: c }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const simulationStarts = await count("workspace_sessions");
    const simulationCompletions = await count("workspace_sessions", (q) => q.eq("status", "completed"));

    const stats: GrowthStats = {
      users,
      newUsers30d,
      events30d: events?.length ?? 0,
      simulationStarts,
      simulationCompletions,
      certificates,
      applications,
      conversionRate: users > 0 ? Math.round((simulationStarts / users) * 1000) / 10 : 0,
      topEvents,
    };
    return stats;
  });

/** Rule-based weekly priorities derived from real signals (no AI spend). */
export const getTopActions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase as never);
    const { supabase } = context;
    const actions: GrowthAction[] = [];

    const { data: findings } = await supabase
      .from("seo_findings")
      .select("severity, issue_key, status")
      .eq("status", "open")
      .limit(500);
    const open = (findings ?? []) as Array<{ severity: string; issue_key: string }>;
    const bySeverity = (s: string) => open.filter((f) => f.severity === s).length;

    if (bySeverity("critical") + bySeverity("high") > 0) {
      actions.push({
        key: "fix_seo_high",
        title_ar: `عالج ${bySeverity("critical") + bySeverity("high")} مشكلة SEO حرجة/عالية`,
        title_en: `Fix ${bySeverity("critical") + bySeverity("high")} critical/high SEO issues`,
        impact: "high",
        effort: "low",
        confidence: 0.9,
      });
    }

    const { count: published } = await (supabase.from("content_items") as any)
      .select("*", { count: "exact", head: true })
      .eq("status", "published")
      .eq("search_index", true);
    if ((published ?? 0) < 10) {
      actions.push({
        key: "publish_public_content",
        title_ar: "انشر 5 دروس/مقالات عامة قابلة للأرشفة (IFRS/IPSAS/ERP)",
        title_en: "Publish 5 indexable public lessons/articles (IFRS/IPSAS/ERP)",
        impact: "high",
        effort: "medium",
        confidence: 0.8,
      });
    }

    const { count: pendingQueue } = await (supabase.from("update_queue") as any)
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    if ((pendingQueue ?? 0) > 0) {
      actions.push({
        key: "review_update_queue",
        title_ar: `راجع ${pendingQueue} عنصر في قائمة تحديث المعايير`,
        title_en: `Review ${pendingQueue} items in the standards update queue`,
        impact: "medium",
        effort: "low",
        confidence: 0.95,
      });
    }

    const { count: kwUntargeted } = await (supabase.from("seo_keywords") as any)
      .select("*", { count: "exact", head: true })
      .is("target_page", null);
    if ((kwUntargeted ?? 0) > 0) {
      actions.push({
        key: "map_keywords",
        title_ar: `اربط ${kwUntargeted} كلمة مفتاحية بصفحة هدف`,
        title_en: `Map ${kwUntargeted} keywords to a target page`,
        impact: "medium",
        effort: "low",
        confidence: 0.7,
      });
    }

    const { count: stale } = await (supabase.from("content_items") as any)
      .select("*", { count: "exact", head: true })
      .lt("freshness_score", 60)
      .neq("status", "archived");
    if ((stale ?? 0) > 0) {
      actions.push({
        key: "refresh_stale",
        title_ar: `حدّث ${stale} عنصر محتوى منخفض النضارة`,
        title_en: `Refresh ${stale} low-freshness content items`,
        impact: "medium",
        effort: "medium",
        confidence: 0.75,
      });
    }

    const order = { high: 0, medium: 1, low: 2 } as const;
    return actions.sort((a, b) => order[a.impact] - order[b.impact]).slice(0, 10);
  });
