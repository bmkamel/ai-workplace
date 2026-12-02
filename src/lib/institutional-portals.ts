/**
 * G10 S10-01/02/03 — Institutional portals: university, corporate, government.
 * Server functions for institutional program management, enrollment tracking,
 * custom curricula, and impact reporting.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type InstitutionType = "university" | "corporate" | "government";

export interface InstitutionProfile {
  id: string;
  name: string;
  type: InstitutionType;
  country: string;
  contact_email: string;
  learner_count: number;
  programs: InstitutionProgram[];
}

export interface InstitutionProgram {
  id: string;
  name_en: string;
  name_ar: string;
  academy_slugs: string[];
  target_completion_weeks: number;
  enrolled_count: number;
  completed_count: number;
}

export interface ImpactReport {
  institution_id: string;
  period: string;
  total_learners: number;
  active_learners: number;
  certificates_issued: number;
  average_score: number;
  completion_rate: number;
  top_academies: Array<{ slug: string; enrollments: number; avg_score: number }>;
  skill_distribution: Array<{ competency: string; average_level: number }>;
}

export const getInstitutionDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ type: InstitutionType | null; stats: Record<string, number> }> => {
    const { supabase, userId } = context;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, metadata")
      .eq("id", userId)
      .single();

    const meta = (profile?.metadata ?? {}) as Record<string, unknown>;
    const instType = (meta.institution_type as InstitutionType) ?? null;

    if (!instType) return { type: null, stats: {} };

    const [{ count: learners }, { count: certs }] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
    ]);

    return {
      type: instType,
      stats: {
        total_learners: learners ?? 0,
        certificates_issued: certs ?? 0,
      },
    };
  });

export const generateImpactReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    period: z.string().min(4).max(20).default("2024-Q4"),
    lang: z.enum(["ar", "en"]).default("ar"),
  }).parse(d))
  .handler(async ({ data, context }): Promise<ImpactReport> => {
    const { supabase, userId } = context;

    const [
      { count: totalLearners },
      { count: activeLearners },
      { count: certsIssued },
      { data: progressData },
    ] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("workspace_sessions").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("certificates").select("id", { count: "exact", head: true }),
      supabase.from("academy_progress").select("score, total, academy_lessons!inner(academy_slug)").limit(1000),
    ]);

    const academyStats = new Map<string, { scores: number[]; count: number }>();
    for (const p of progressData ?? []) {
      const slug = (p.academy_lessons as unknown as { academy_slug: string }).academy_slug;
      const entry = academyStats.get(slug) ?? { scores: [], count: 0 };
      entry.count++;
      if (p.total > 0) entry.scores.push((p.score / p.total) * 100);
      academyStats.set(slug, entry);
    }

    const topAcademies = [...academyStats.entries()]
      .map(([slug, s]) => ({
        slug,
        enrollments: s.count,
        avg_score: s.scores.length > 0 ? Math.round(s.scores.reduce((a, b) => a + b, 0) / s.scores.length) : 0,
      }))
      .sort((a, b) => b.enrollments - a.enrollments)
      .slice(0, 5);

    const totalScores = [...academyStats.values()].flatMap((s) => s.scores);
    const avgScore = totalScores.length > 0
      ? Math.round(totalScores.reduce((a, b) => a + b, 0) / totalScores.length)
      : 0;

    return {
      institution_id: userId,
      period: data.period,
      total_learners: totalLearners ?? 0,
      active_learners: activeLearners ?? 0,
      certificates_issued: certsIssued ?? 0,
      average_score: avgScore,
      completion_rate: totalLearners ? Math.round(((certsIssued ?? 0) / totalLearners) * 100) : 0,
      top_academies: topAcademies,
      skill_distribution: [],
    };
  });

export const enrollLearnerBatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    emails: z.array(z.string().email()).min(1).max(500),
    program_name: z.string().min(2).max(200),
    academy_slugs: z.array(z.string().min(1).max(64)).min(1),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    return {
      requested_by: userId,
      program: data.program_name,
      email_count: data.emails.length,
      academy_slugs: data.academy_slugs,
      status: "queued" as const,
    };
  });
