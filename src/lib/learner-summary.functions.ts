import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { OPEN_TASK_STATUSES, nextLearnerStep, countJourneyChecklist, countPassedLessons } from "@/lib/learning-rules";
import { JOURNEY_QUESTS } from "@/data/journey-quests";
import { deriveQuestTasks } from "@/lib/graduate-journey";

export const getLearnerSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [onboarding, cv, skills, lessons, tasks, contracts, certificates, questProgress, practice, interviews, offers, workspace] = await Promise.all([
      supabase.from("user_onboarding").select("completed,target_role,country_id,industry_id,job_level_id").eq("user_id", userId).maybeSingle(),
      supabase.from("cv_analyses").select("id").eq("user_id", userId).limit(1),
      supabase.from("user_competency_scores").select("current_level,evidence_count,accuracy_score,competencies(name_ar,name_en)").eq("user_id", userId),
      supabase.from("academy_progress").select("score,total").eq("user_id", userId),
      supabase.from("work_tasks").select("id,title,status,session_id,score").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("employment_contracts").select("training_path,job_title,status,signed_at").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", userId),
      supabase.from("journey_quest_progress").select("stage_key,task_key").eq("user_id", userId),
      supabase.from("mini_challenge_attempts").select("challenge_key,passed").eq("user_id", userId),
      supabase.from("interviews").select("status,completed_at,training_plan").eq("user_id", userId),
      supabase.from("virtual_offers").select("status").eq("user_id", userId),
      supabase.from("workspace_sessions").select("tasks_completed").eq("user_id", userId),
    ]);
    for (const r of [onboarding, cv, skills, lessons, tasks, contracts, certificates, questProgress, practice, interviews, offers, workspace]) if (r.error) throw new Error(r.error.message);
    const task = tasks.data?.find((t) => OPEN_TASK_STATUSES.includes(t.status) && t.session_id) ?? null;
    const contractRows = contracts.data ?? [];
    const derived = deriveQuestTasks({
      onboarding: onboarding.data ? { completed: onboarding.data.completed === true, countryId: onboarding.data.country_id, industryId: onboarding.data.industry_id, jobLevelId: onboarding.data.job_level_id } : null,
      cvAnalysisCount: cv.data?.length ?? 0,
      interviews: (interviews.data ?? []).map((r: any) => ({ status: r.status ?? null, completedAt: r.completed_at ?? null, hasTrainingPlan: !!r.training_plan && Object.keys(r.training_plan).length > 0 })),
      contracts: contractRows.map((r: any) => ({ status: r.status ?? null, signedAt: r.signed_at ?? null, hasTrainingPath: Array.isArray(r.training_path) && r.training_path.length > 0 })),
      offers: (offers.data ?? []).map((r: any) => ({ status: r.status ?? null })),
      workspaceSessions: (workspace.data ?? []).map((r: any) => ({ tasksCompleted: r.tasks_completed ?? null })),
      certificateCount: certificates.count ?? 0,
    });
    // Top stats agree with checklist (16/30) and transcript evidence, not
    // only work_tasks/academy rows which read 0 for evidence-based learners.
    const tasksDone = countJourneyChecklist(JOURNEY_QUESTS, questProgress.data ?? [], derived);
    const passed = countPassedLessons(lessons.data ?? [], practice.data ?? []);
    const path = contractRows[0]?.training_path;
    const hasPlan = Array.isArray(path) && path.length > 0;
    const assessed = (cv.data?.length ?? 0) > 0 || (skills.data?.length ?? 0) > 0;
    return {
      target: onboarding.data?.target_role || contractRows[0]?.job_title || null,
      task, tasksDone, lessonsPassed: passed, certificates: certificates.count ?? 0,
      skills: skills.data ?? [], hasPlan,
      step: nextLearnerStep({ onboarded: onboarding.data?.completed === true, assessed, hasPlan, hasTask: !!task, tasksDone, lessonsPassed: passed }),
    };
  });

/** Raw aggregates for the career-readiness report; scoring happens client-side via computeReadiness. */
export const getReadinessData = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [onboarding, cv, skills, lessons, tasks, certificates] = await Promise.all([
      supabase.from("user_onboarding").select("target_role").eq("user_id", userId).maybeSingle(),
      supabase.from("cv_analyses").select("id").eq("user_id", userId).limit(1),
      supabase.from("user_competency_scores").select("id").eq("user_id", userId),
      supabase.from("academy_progress").select("score,total").eq("user_id", userId),
      supabase.from("work_tasks").select("status").eq("user_id", userId),
      supabase.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", userId),
    ]);
    for (const r of [onboarding, cv, skills, lessons, tasks, certificates]) if (r.error) throw new Error(r.error.message);
    return {
      target: onboarding.data?.target_role ?? null,
      lessons: lessons.data ?? [],
      tasks: tasks.data ?? [],
      certificates: certificates.count ?? 0,
      hasCvAnalysis: (cv.data?.length ?? 0) > 0,
      competencyCount: skills.data?.length ?? 0,
    };
  });