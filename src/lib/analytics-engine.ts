/**
 * G11 S11-08 — Analytics engine: learner engagement, funnel metrics,
 * content effectiveness, and platform health tracking.
 */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface PlatformMetrics {
  total_users: number;
  active_users_7d: number;
  total_sessions: number;
  total_certificates: number;
  total_lessons_completed: number;
  avg_score: number;
  top_academies: Array<{ slug: string; enrollments: number }>;
}

export interface LearnerMetrics {
  user_id: string;
  total_sessions: number;
  total_tasks_completed: number;
  total_certificates: number;
  average_score: number;
  streak_days: number;
  academies_enrolled: number;
  academies_completed: number;
}

export interface FunnelStep {
  name: string;
  count: number;
  percentage: number;
}

export const getPlatformMetrics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PlatformMetrics> => {
    const { supabase } = context;

    const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString();

    const [
      { count: totalUsers },
      { count: activeUsers },
      { count: totalSessions },
      { count: totalCerts },
      { data: progressData },
    ] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("workspace_sessions").select("id", { count: "exact", head: true }).gte("started_at", sevenDaysAgo),
      supabase.from("workspace_sessions").select("id", { count: "exact", head: true }),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase.from("academy_progress").select("score, total, academy_lessons!inner(academy_slug)").limit(2000),
    ]);

    const academyMap = new Map<string, number>();
    let totalScore = 0;
    let scoreCount = 0;
    for (const p of progressData ?? []) {
      const slug = (p.academy_lessons as unknown as { academy_slug: string }).academy_slug;
      academyMap.set(slug, (academyMap.get(slug) ?? 0) + 1);
      if (p.total > 0) {
        totalScore += (p.score / p.total) * 100;
        scoreCount++;
      }
    }

    return {
      total_users: totalUsers ?? 0,
      active_users_7d: activeUsers ?? 0,
      total_sessions: totalSessions ?? 0,
      total_certificates: totalCerts ?? 0,
      total_lessons_completed: scoreCount,
      avg_score: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0,
      top_academies: [...academyMap.entries()]
        .map(([slug, enrollments]) => ({ slug, enrollments }))
        .sort((a, b) => b.enrollments - a.enrollments)
        .slice(0, 5),
    };
  });

export const getLearnerMetrics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LearnerMetrics> => {
    const { supabase, userId } = context;

    const [
      { count: sessions },
      { count: tasks },
      { count: certs },
      { data: progress },
      { data: streakData },
    ] = await Promise.all([
      supabase.from("workspace_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase.from("work_tasks").select("id, workspace_sessions!inner(user_id)", { count: "exact", head: true })
        .eq("workspace_sessions.user_id", userId).eq("status", "approved" as never),
      supabase.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase.from("academy_progress").select("score, total, lesson_id, academy_lessons!inner(academy_slug)").eq("user_id", userId),
      (supabase.from("user_streaks" as any).select("current_streak").eq("user_id", userId).maybeSingle() as any),
    ]);

    const academySlugs = new Set<string>();
    const completedSlugs = new Map<string, { passed: number; total: number }>();
    let totalScore = 0;
    let scoreCount = 0;

    for (const p of progress ?? []) {
      const slug = (p.academy_lessons as unknown as { academy_slug: string }).academy_slug;
      academySlugs.add(slug);
      const entry = completedSlugs.get(slug) ?? { passed: 0, total: 0 };
      entry.total++;
      if (p.total > 0 && p.score / p.total >= 0.7) entry.passed++;
      completedSlugs.set(slug, entry);
      if (p.total > 0) {
        totalScore += (p.score / p.total) * 100;
        scoreCount++;
      }
    }

    const academiesCompleted = [...completedSlugs.values()].filter((e) => e.passed === e.total && e.total > 0).length;

    return {
      user_id: userId,
      total_sessions: sessions ?? 0,
      total_tasks_completed: tasks ?? 0,
      total_certificates: certs ?? 0,
      average_score: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0,
      streak_days: (streakData as any)?.current_streak ?? 0,
      academies_enrolled: academySlugs.size,
      academies_completed: academiesCompleted,
    };
  });

export function computeFunnel(steps: Array<{ name: string; count: number }>): FunnelStep[] {
  if (steps.length === 0) return [];
  const first = steps[0].count || 1;
  return steps.map((s) => ({
    ...s,
    percentage: Math.round((s.count / first) * 100),
  }));
}
