import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { deriveJourneyProgress, deriveQuestTasks, nextJourneyStage, type JourneyStageKey as PureJourneyStageKey } from "@/lib/graduate-journey";

export type JourneyStageKey = PureJourneyStageKey;

export type JourneyProgress = Record<JourneyStageKey, boolean> & {
  activeInterviewId: string | null;
  nextStage: JourneyStageKey | null;
  questTasks: Record<string, string[]>;
};

export const getJourneyProgress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<JourneyProgress> => {
    const { supabase, userId } = context;

    const [cv, onboarding, interviews, contracts, offers, workspace, certs] =
      await Promise.all([
        supabase.from("cv_analyses").select("id").eq("user_id", userId).limit(1),
        supabase
          .from("user_onboarding")
          .select("completed,country_id,industry_id,job_level_id")
          .eq("user_id", userId)
          .maybeSingle(),
        supabase
          .from("interviews")
          .select("id,status,completed_at,training_plan")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .order("id", { ascending: false }),
        supabase
          .from("employment_contracts")
          .select("id,status,signed_at,training_path")
          .eq("user_id", userId),
        supabase.from("virtual_offers").select("id,status").eq("user_id", userId),
        supabase.from("workspace_sessions").select("id,tasks_completed").eq("user_id", userId),
        supabase.from("certificates").select("id").eq("user_id", userId).limit(1),
      ]);

    for (const result of [cv, onboarding, interviews, contracts, offers, workspace, certs]) {
      if (result.error) throw new Error(result.error.message);
    }

    const ivRows = interviews.data ?? [];
    const ctRows = contracts.data ?? [];
    const offRows = offers.data ?? [];
    const evidence = {
      onboarding: onboarding.data
        ? {
            completed: onboarding.data.completed === true,
            countryId: onboarding.data.country_id,
            industryId: onboarding.data.industry_id,
            jobLevelId: onboarding.data.job_level_id,
          }
        : null,
      cvAnalysisCount: cv.data?.length ?? 0,
      interviews: ivRows.map((r: any) => ({
        status: r.status ?? null,
        completedAt: r.completed_at ?? null,
        hasTrainingPlan: !!r.training_plan && Object.keys(r.training_plan).length > 0,
      })),
      contracts: ctRows.map((r: any) => ({
        status: r.status ?? null,
        signedAt: r.signed_at ?? null,
        hasTrainingPath: Array.isArray(r.training_path) && r.training_path.length > 0,
      })),
      offers: offRows.map((r: any) => ({ status: r.status ?? null })),
      workspaceSessions: (workspace.data ?? []).map((r: any) => ({
        tasksCompleted: r.tasks_completed ?? null,
      })),
      certificateCount: certs.data?.length ?? 0,
    };
    const progress = deriveJourneyProgress(evidence);

    return {
      ...progress,
      activeInterviewId: ivRows.find((row) => row.status === "in_progress")?.id ?? null,
      nextStage: nextJourneyStage(progress),
      questTasks: deriveQuestTasks(evidence),
    };
  });
