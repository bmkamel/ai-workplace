import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  gradeCaseStudy,
  rankLeaderboard,
  type LeaderboardRow,
} from "@/lib/thin-routes";

/**
 * Server side of the thin-route deepening (batch 1). No new schema:
 * - cohort seat counts / weekly leaderboard need rows RLS hides from
 *   other learners (cohort_enrollments SELECT is owner-only), so counts
 *   are aggregated here and the leaderboard is anonymised (rank + XP +
 *   "you", never names or user ids).
 * - leaving a cohort has no client DELETE policy, so it runs here,
 *   scoped to the caller's own enrollment.
 * - mentor profiles are own-only under RLS; only profiles the mentor
 *   marked public are returned.
 * - case-study attempts are re-graded here with the same deterministic
 *   rubric and stored in mini_challenge_attempts (client INSERT is
 *   revoked there, exactly like practice evidence).
 */

const CohortStatsInput = z.object({
  cohortIds: z.array(z.string().uuid()).max(50),
});

export const getCohortStats = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CohortStatsInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    if (data.cohortIds.length === 0) return { stats: [] };
    // Weekly results are shown only for cohorts the caller has joined (read
    // through their own access); other cohorts return the seat count alone.
    const { data: mineRows, error: mineError } = await context.supabase
      .from("cohort_enrollments")
      .select("cohort_id")
      .eq("user_id", context.userId)
      .in("cohort_id", data.cohortIds);
    if (mineError) throw mineError;
    const joined = new Set((mineRows ?? []).map((r) => r.cohort_id));
    const { data: rows, error } = await supabaseAdmin
      .from("cohort_enrollments")
      .select("cohort_id, user_id, weekly_xp")
      .in("cohort_id", data.cohortIds);
    if (error) throw error;
    const stats = data.cohortIds.map((cohortId) => {
      const mine = (rows ?? []).filter((r) => r.cohort_id === cohortId);
      const board: LeaderboardRow[] = mine.map((r) => ({
        weeklyXp: Number(r.weekly_xp ?? 0),
        isMe: r.user_id === context.userId,
      }));
      if (!joined.has(cohortId)) {
        return { cohortId, enrolled: mine.length, leaderboard: [], myRank: null };
      }
      const ranked = rankLeaderboard(board);
      return {
        cohortId,
        enrolled: mine.length,
        leaderboard: ranked.slice(0, 5),
        myRank: ranked.find((r) => r.isMe)?.rank ?? null,
      };
    });
    return { stats };
  });

/** Enroll with server-side capacity + schedule checks (client insert cannot
 * overfill a cohort or join one that already ended). */
export const enrollCohort = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ cohortId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cohort } = await supabaseAdmin.from("live_cohorts")
      .select("id,capacity,ends_at").eq("id", data.cohortId).maybeSingle();
    if (!cohort) throw new Error("Cohort not found");
    if (cohort.ends_at && new Date(cohort.ends_at).getTime() < Date.now()) throw new Error("Cohort has ended");
    const { count } = await supabaseAdmin.from("cohort_enrollments")
      .select("id", { count: "exact", head: true }).eq("cohort_id", data.cohortId);
    if (cohort.capacity != null && (count ?? 0) >= cohort.capacity) throw new Error("Cohort is full");
    const { error } = await supabaseAdmin.from("cohort_enrollments")
      .insert({ cohort_id: data.cohortId, user_id: context.userId, weekly_xp: 0 });
    if (error) throw new Error(error.message);
    return { enrolled: true };
  });

/** Book/cancel a mentor session server-side: only mentee_id/status change,
 * never price, mentor, topic or schedule (client UPDATE could rewrite all). */
export const bookMentorSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ sessionId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("mentor_sessions")
      .update({ mentee_id: context.userId, status: "booked" })
      .eq("id", data.sessionId).eq("status", "open").is("mentee_id", null)
      .neq("mentor_id", context.userId).select("id");
    if (error) throw new Error(error.message);
    return { booked: (rows ?? []).length > 0 };
  });

export const cancelMentorSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ sessionId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin.from("mentor_sessions")
      .update({ mentee_id: null, status: "open" })
      .eq("id", data.sessionId).eq("mentee_id", context.userId).select("id");
    if (error) throw new Error(error.message);
    return { cancelled: (rows ?? []).length > 0 };
  });

const LeaveCohortInput = z.object({ cohortId: z.string().uuid() });

export const leaveCohort = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => LeaveCohortInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { error } = await supabaseAdmin
      .from("cohort_enrollments")
      .delete()
      .eq("cohort_id", data.cohortId)
      .eq("user_id", context.userId);
    if (error) throw error;
    return { left: true };
  });

const MentorProfilesInput = z.object({
  mentorIds: z.array(z.string().uuid()).max(50),
});

export const getMentorProfiles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => MentorProfilesInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    if (data.mentorIds.length === 0) return { profiles: [] };
    const { data: rows, error } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, professional_title, bio, is_public")
      .in("id", data.mentorIds);
    if (error) throw error;
    return {
      profiles: (rows ?? [])
        .filter((p) => p.is_public)
        .map((p) => ({
          id: p.id,
          fullName: p.full_name,
          professionalTitle: p.professional_title,
          bio: p.bio,
        })),
    };
  });

const CaseStudyInput = z.object({
  caseId: z.string().uuid(),
  answers: z.array(z.string().max(8000)).min(1).max(20),
});

export const submitCaseStudyAttempt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => CaseStudyInput.parse(input))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data: row, error: caseError } = await supabaseAdmin
      .from("daily_case_studies")
      .select("id, title, questions, ifrs_topics")
      .eq("id", data.caseId)
      .single();
    if (caseError || !row) throw new Error("Unknown case study");
    const questions = Array.isArray(row.questions)
      ? (row.questions as unknown[]).filter(
          (q): q is string => typeof q === "string",
        )
      : [];
    const topics = row.ifrs_topics ?? [];
    const grade = gradeCaseStudy(questions, data.answers, topics);

    const { data: attempt, error } = await supabaseAdmin
      .from("mini_challenge_attempts")
      .insert({
        user_id: context.userId,
        challenge_key: `case-study:${row.id}`,
        challenge_type: "case-study",
        stage_key: "case-study",
        score: grade.score,
        max_score: 100,
        passed: grade.passed,
        strengths: grade.coveredTopics.slice(0, 12),
        weak_areas: grade.missedTopics.slice(0, 12),
        feedback: grade.feedback.en,
        payload: {
          title_ar: row.title,
          title_en: row.title,
          source: "case-study",
          answered: grade.answeredCount,
          questions: grade.questionCount,
          // Metadata only — the learner's answer text is not stored.
          answer_chars: data.answers.map((a) => a.trim().length),
        } as never,
      })
      .select("id, created_at")
      .single();
    if (error) throw error;

    return {
      attemptId: attempt?.id as string,
      score: grade.score,
      passed: grade.passed,
      answeredCount: grade.answeredCount,
      questionCount: grade.questionCount,
      coveredTopics: grade.coveredTopics,
      missedTopics: grade.missedTopics,
      feedback: grade.feedback,
    };
  });
