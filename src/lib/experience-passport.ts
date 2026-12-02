/**
 * G8 S08-07 — Digital Experience Passport: aggregates a learner's achievements,
 * completed tasks, certifications and skills into a verifiable portfolio.
 */
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface PassportEntry {
  category: "certification" | "task" | "achievement" | "skill" | "academy" | "interview";
  title_en: string;
  title_ar: string;
  date: string;
  score?: number;
  details?: string;
}

export interface ExperiencePassport {
  userId: string;
  generatedAt: string;
  entries: PassportEntry[];
  summary: {
    totalCertifications: number;
    totalTasks: number;
    totalAchievements: number;
    totalSkills: number;
    academiesCompleted: number;
    interviewsPassed: number;
  };
}

export const getExperiencePassport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ExperiencePassport> => {
    const { supabase, userId } = context;

    const [certs, tasks, achievements, skills, academyProgress, interviews] = await Promise.all([
      supabase.from("certificates").select("kind, title, issued_at, metadata").eq("user_id", userId).order("issued_at", { ascending: false }),
      supabase.from("work_tasks").select("title, status, score, completed_at, workspace_sessions!inner(user_id)").eq("workspace_sessions.user_id", userId).eq("status", "approved" as never).order("completed_at", { ascending: false }).limit(100),
      supabase.from("user_achievements").select("achievement_id, earned_at, achievements!inner(name_en, name_ar)").eq("user_id", userId).order("earned_at", { ascending: false }),
      supabase.from("user_competency_scores").select("competency_id, current_level, competencies!inner(name_en, name_ar)").eq("user_id", userId),
      supabase.from("academy_progress").select("lesson_id, score, total, academy_lessons!inner(academy_slug, title_en, title_ar)").eq("user_id", userId),
      supabase.from("interviews").select("id, status, decision, overall_score, completed_at").eq("user_id", userId).eq("status", "completed").eq("decision", "accepted"),
    ]);

    const entries: PassportEntry[] = [];

    for (const c of certs.data ?? []) {
      entries.push({ category: "certification", title_en: c.title ?? c.kind, title_ar: c.title ?? c.kind, date: c.issued_at });
    }
    for (const t of tasks.data ?? []) {
      entries.push({ category: "task", title_en: t.title ?? "Task", title_ar: t.title ?? "مهمة", date: t.completed_at ?? "", score: t.score ?? undefined });
    }
    for (const a of achievements.data ?? []) {
      const ach = a.achievements as unknown as { name_en: string; name_ar: string };
      entries.push({ category: "achievement", title_en: ach.name_en, title_ar: ach.name_ar, date: a.earned_at });
    }
    for (const s of skills.data ?? []) {
      const comp = s.competencies as unknown as { name_en: string; name_ar: string };
      entries.push({ category: "skill", title_en: `${comp.name_en} (Level ${s.current_level})`, title_ar: `${comp.name_ar} (المستوى ${s.current_level})`, date: "", score: s.current_level });
    }
    for (const i of interviews.data ?? []) {
      entries.push({ category: "interview", title_en: "Interview Passed", title_ar: "مقابلة ناجحة", date: i.completed_at ?? "", score: i.overall_score ?? undefined });
    }

    const academySlugs = new Set<string>();
    for (const p of academyProgress.data ?? []) {
      const lesson = p.academy_lessons as unknown as { academy_slug: string; title_en: string; title_ar: string };
      if (p.score != null && p.total != null && p.score >= p.total * 0.7) {
        academySlugs.add(lesson.academy_slug);
        entries.push({ category: "academy", title_en: lesson.title_en, title_ar: lesson.title_ar, date: "", score: p.score });
      }
    }

    return {
      userId,
      generatedAt: new Date().toISOString(),
      entries,
      summary: {
        totalCertifications: certs.data?.length ?? 0,
        totalTasks: tasks.data?.length ?? 0,
        totalAchievements: achievements.data?.length ?? 0,
        totalSkills: skills.data?.length ?? 0,
        academiesCompleted: academySlugs.size,
        interviewsPassed: interviews.data?.length ?? 0,
      },
    };
  });
