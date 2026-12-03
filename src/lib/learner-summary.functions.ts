import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { lessonPassed, FINAL_TASK_STATUSES, OPEN_TASK_STATUSES, nextLearnerStep } from "@/lib/learning-rules";

export const getLearnerSummary = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [onboarding, cv, skills, lessons, tasks, contracts, certificates] = await Promise.all([
      supabase.from("user_onboarding").select("completed,target_role").eq("user_id", userId).maybeSingle(),
      supabase.from("cv_analyses").select("id").eq("user_id", userId).limit(1),
      supabase.from("user_competency_scores").select("current_level,evidence_count,accuracy_score,competencies(name_ar,name_en)").eq("user_id", userId),
      supabase.from("academy_progress").select("score,total").eq("user_id", userId),
      supabase.from("work_tasks").select("id,title,title_ar,title_en,status,session_id,score").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("employment_contracts").select("training_path,job_title").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("certificates").select("id", { count: "exact", head: true }).eq("user_id", userId),
    ]);
    for (const r of [onboarding, cv, skills, lessons, tasks, contracts, certificates]) if (r.error) throw new Error(r.error.message);
    const task = tasks.data?.find((t) => OPEN_TASK_STATUSES.includes(t.status) && t.session_id) ?? null;
    const tasksDone = tasks.data?.filter((t) => FINAL_TASK_STATUSES.includes(t.status)).length ?? 0;
    const passed = lessons.data?.filter(lessonPassed).length ?? 0;
    const path = contracts.data?.training_path;
    const hasPlan = Array.isArray(path) && path.length > 0;
    const assessed = (cv.data?.length ?? 0) > 0 || (skills.data?.length ?? 0) > 0;
    return {
      target: onboarding.data?.target_role || contracts.data?.job_title || null,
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