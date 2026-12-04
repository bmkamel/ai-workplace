import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type JourneyStageKey =
  | "discover"
  | "jobs"
  | "interview"
  | "training"
  | "contract"
  | "workspace"
  | "certificate";

export type JourneyProgress = Record<JourneyStageKey, boolean> & { activeInterviewId: string | null };

export const getJourneyProgress = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<JourneyProgress> => {
    const { supabase, userId } = context;

    const [cv, onboarding, interviews, contracts, offers, workspace, certs] =
      await Promise.all([
        supabase.from("cv_analyses").select("id").eq("user_id", userId).limit(1),
        supabase
          .from("user_onboarding")
          .select("completed")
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
        supabase.from("workspace_sessions").select("id").eq("user_id", userId).limit(1),
        supabase.from("certificates").select("id").eq("user_id", userId).limit(1),
      ]);

    for (const result of [cv, onboarding, interviews, contracts, offers, workspace, certs]) {
      if (result.error) throw new Error(result.error.message);
    }

    const ivRows = interviews.data ?? [];
    const ctRows = contracts.data ?? [];
    const offRows = offers.data ?? [];

    const interviewCompleted = ivRows.some(
      (r: any) => r.status === "completed" || !!r.completed_at,
    );
    const trainingPicked =
      ivRows.some((r: any) => r.training_plan && Object.keys(r.training_plan).length > 0) ||
      ctRows.some((r: any) => Array.isArray(r.training_path) && r.training_path.length > 0);
    const offerAccepted = offRows.some((r: any) =>
      ["accepted", "signed", "active"].includes(r.status),
    );
    const contractSigned = ctRows.some(
      (r: any) => !!r.signed_at || ["signed", "active"].includes(r.status),
    );

    return {
      activeInterviewId: ivRows.find((row) => row.status === "in_progress")?.id ?? null,
      discover:
        (cv.data?.length ?? 0) > 0 || onboarding.data?.completed === true,
      jobs: ivRows.length > 0 || offRows.length > 0,
      interview: interviewCompleted,
      training: trainingPicked,
      contract: offerAccepted || contractSigned,
      workspace: (workspace.data?.length ?? 0) > 0,
      certificate: (certs.data?.length ?? 0) > 0,
    };
  });
