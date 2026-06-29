import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Log a behavioral event from the client. */
export const trackEvent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    event_type: z.string().min(1).max(64),
    event_category: z.string().max(64).optional(),
    meta: z.record(z.string(), z.any()).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    await context.supabase.from("analytics_events").insert({
      user_id: context.userId,
      event_type: data.event_type,
      event_category: data.event_category ?? null,
      meta: data.meta ?? {},
    });
    return { ok: true };
  });

/** Build an insights dashboard payload for the current user. */
export const getMyInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const since30 = new Date(Date.now() - 30 * 86400_000).toISOString();

    const [evts, points, interviews, contracts, jeCount, kbAsked, lessons] = await Promise.all([
      supabase.from("analytics_events").select("event_type,event_category,created_at").eq("user_id", userId).gte("created_at", since30).order("created_at", { ascending: false }).limit(500),
      supabase.from("points_ledger").select("delta,reason,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(200),
      supabase.from("interviews").select("id,status,created_at").eq("user_id", userId),
      supabase.from("employment_contracts").select("id,status,created_at").eq("user_id", userId),
      supabase.from("erp_journal_entries").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "posted"),
      supabase.from("analytics_events").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("event_type", "kb_ask"),
      supabase.from("academy_progress").select("status").eq("user_id", userId),
    ]);

    // Aggregate XP by day (last 14 days)
    const xpByDay: Record<string, number> = {};
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
      xpByDay[d] = 0;
    }
    let totalXP = 0;
    for (const p of points.data ?? []) {
      totalXP += p.delta;
      const k = String(p.created_at).slice(0, 10);
      if (k in xpByDay) xpByDay[k] += p.delta;
    }

    // Event category breakdown
    const byCategory: Record<string, number> = {};
    for (const e of evts.data ?? []) {
      const k = e.event_category ?? e.event_type;
      byCategory[k] = (byCategory[k] ?? 0) + 1;
    }

    // Streak (consecutive days with any event)
    const days = new Set((evts.data ?? []).map((e) => String(e.created_at).slice(0, 10)));
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
      if (days.has(d)) streak++;
      else if (i > 0) break;
    }

    const lessonsList = lessons.data ?? [];
    const lessonsCompleted = lessonsList.filter((l) => l.status === "completed").length;

    // Heuristic insights
    const insights: Array<{ type: "tip" | "warn" | "win"; msg_en: string; msg_ar: string }> = [];
    if ((interviews.data ?? []).length === 0)
      insights.push({ type: "tip", msg_en: "You have not run a mock interview yet — try one to unlock job offers.", msg_ar: "لم تجرِ مقابلة وهمية بعد — جرّب واحدة لفتح عروض العمل." });
    if ((jeCount.count ?? 0) < 5)
      insights.push({ type: "tip", msg_en: "Post 5+ journal entries in the ERP simulator to strengthen accounting fundamentals.", msg_ar: "رحّل 5 قيود أو أكثر في محاكي ERP لتقوية الأساسيات المحاسبية." });
    if (lessonsCompleted >= 3)
      insights.push({ type: "win", msg_en: `You completed ${lessonsCompleted} lessons. Keep going!`, msg_ar: `أكملت ${lessonsCompleted} دروس. استمر!` });
    if (streak >= 3)
      insights.push({ type: "win", msg_en: `${streak}-day streak — your consistency is paying off.`, msg_ar: `سلسلة ${streak} أيام — مواظبتك تؤتي ثمارها.` });
    if ((kbAsked.count ?? 0) === 0)
      insights.push({ type: "tip", msg_en: "Try asking the IFRS/IPSAS knowledge base a question.", msg_ar: "جرّب طرح سؤال على قاعدة معرفة IFRS/IPSAS." });
    if ((contracts.data ?? []).length === 0)
      insights.push({ type: "tip", msg_en: "Sign your first employment contract to unlock the virtual workspace.", msg_ar: "وقّع أول عقد عمل لفتح بيئة العمل الافتراضية." });

    return {
      totals: {
        xp: totalXP,
        streak,
        interviews: (interviews.data ?? []).length,
        contracts: (contracts.data ?? []).length,
        journalEntries: jeCount.count ?? 0,
        lessonsCompleted,
        kbQuestions: kbAsked.count ?? 0,
        events: (evts.data ?? []).length,
      },
      xpByDay: Object.entries(xpByDay).sort(([a], [b]) => a.localeCompare(b)).map(([date, xp]) => ({ date, xp })),
      byCategory: Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 8),
      insights,
    };
  });
