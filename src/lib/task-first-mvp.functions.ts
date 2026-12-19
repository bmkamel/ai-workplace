import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  DIAGNOSIS_TEXT,
  HINT_LADDER,
  TASK_FIRST_CASES,
  TASK_FIRST_SKILLS,
  TASK_FIRST_UNIT_ID,
  fsrsSchedule,
  gradeExplanation,
  gradeTaskSubmission,
  ratingFromPerformance,
  type FsrsCard,
  type TaskStage,
} from "@/lib/task-first-mvp";

/**
 * Server boundary for the task-first MVP unit. Evidence persists in the
 * existing `mini_challenge_attempts` table under `task-first:*` keys —
 * no new schema, no production DDL. Scores are always recomputed here
 * with the deterministic grader; a client-supplied score is never read.
 * Hints are served strictly in ladder order for the guided stage only,
 * counted as assistance evidence, and refused for the unaided transfer
 * and review stages. The Socratic tutor may rephrase a hint through the
 * AI gateway under a constrained prompt; any provider failure or any
 * output containing this case's amounts falls back to the deterministic
 * hint, labelled honestly (`aiUsed: false`).
 */

const keyFor = (stage: TaskStage | "hint" | "explanation") =>
  `task-first:${TASK_FIRST_UNIT_ID}:${stage}`;

interface StoredRow {
  id: string;
  challenge_key: string;
  score: number;
  passed: boolean;
  created_at: string;
  payload: Record<string, unknown> | null;
}

async function loadRows(userId: string): Promise<StoredRow[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("mini_challenge_attempts")
    .select("id, challenge_key, score, passed, created_at, payload")
    .eq("user_id", userId)
    .like("challenge_key", `task-first:${TASK_FIRST_UNIT_ID}:%`)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw error;
  return (data ?? []) as StoredRow[];
}

function latestFsrs(rows: StoredRow[]): FsrsCard | null {
  for (let i = rows.length - 1; i >= 0; i--) {
    const card = rows[i].payload?.fsrs_card as FsrsCard | undefined;
    if (card?.dueAt) return card;
  }
  return null;
}

export const getTaskFirstState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const rows = await loadRows(context.userId);
    const byStage = (stage: string) =>
      rows.filter((r) => r.challenge_key === keyFor(stage as TaskStage));
    const best = (stage: string) => byStage(stage).reduce((m, r) => Math.max(m, r.score), 0);
    const passedStage = (stage: string) => byStage(stage).some((r) => r.passed);
    const hintsUsed = byStage("hint").length;
    const fsrs = latestFsrs(rows);
    const explanation = byStage("explanation").at(-1);
    return {
      unitId: TASK_FIRST_UNIT_ID,
      cases: TASK_FIRST_CASES,
      skills: [...TASK_FIRST_SKILLS],
      hintsUsed,
      guided: {
        attempts: byStage("guided").length,
        best: best("guided"),
        passed: passedStage("guided"),
      },
      transfer: {
        attempts: byStage("transfer").length,
        best: best("transfer"),
        passed: passedStage("transfer"),
      },
      review: {
        attempts: byStage("review").length,
        best: best("review"),
        passed: passedStage("review"),
      },
      explanation: explanation ? { score: explanation.score, passed: explanation.passed } : null,
      fsrs,
      reviewDue: fsrs ? new Date(fsrs.dueAt).getTime() <= Date.now() : false,
      evidenceCount: rows.length,
    };
  });

const SubmissionInput = z.object({
  stage: z.enum(["guided", "transfer", "review"]),
  lines: z
    .array(
      z.object({
        account: z.string().min(1).max(10),
        debit: z.number().finite().min(0).max(10_000_000),
        credit: z.number().finite().min(0).max(10_000_000),
      }),
    )
    .min(1)
    .max(8),
  sheet: z
    .record(z.string().max(8), z.string().max(200))
    .refine((v) => Object.keys(v).length <= 32, "sheet too large"),
  approval: z.enum(["route_to_manager", "approve_own_payment", "reject_invoice"]),
});

export const submitTaskFirstStage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => SubmissionInput.parse(d))
  .handler(async ({ data, context }) => {
    const rows = await loadRows(context.userId);
    const hintsUsed = rows.filter((r) => r.challenge_key === keyFor("hint")).length;
    const guidedPassed = rows.some((r) => r.challenge_key === keyFor("guided") && r.passed);
    if (data.stage === "transfer" && !guidedPassed) {
      throw new Error("Complete the guided task before the unaided transfer case");
    }
    const previousCard = latestFsrs(rows);
    if (data.stage === "review") {
      if (!previousCard) throw new Error("No FSRS review is scheduled yet");
      if (new Date(previousCard.dueAt).getTime() > Date.now()) {
        throw new Error(`Review is scheduled for ${previousCard.dueAt}; it is not due yet`);
      }
    }

    const graded = gradeTaskSubmission(data.stage, data);
    // Assistance counts only against the guided stage; transfer/review are
    // unaided by construction (hints are refused there).
    const assistance = data.stage === "guided" ? hintsUsed : 0;
    const rating = ratingFromPerformance(graded.score, assistance);
    // FSRS card advances on transfer/review evidence (unaided), and is
    // first scheduled when the guided task is passed.
    const advanceCard =
      data.stage !== "guided" || graded.passed
        ? fsrsSchedule(rating, new Date(), data.stage === "guided" ? null : previousCard)
        : previousCard;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: attempt, error } = await supabaseAdmin
      .from("mini_challenge_attempts")
      .insert({
        user_id: context.userId,
        challenge_key: keyFor(data.stage),
        challenge_type: "task-first-mvp",
        stage_key: "task-first",
        score: graded.score,
        max_score: 100,
        passed: graded.passed,
        strengths: graded.checks.filter((c) => c.passed).map((c) => c.id),
        weak_areas: graded.diagnoses,
        feedback: graded.diagnoses
          .map((d) => DIAGNOSIS_TEXT[d].en)
          .join(" ")
          .slice(0, 1000),
        payload: {
          source: "task-first-mvp",
          unit_id: TASK_FIRST_UNIT_ID,
          stage: data.stage,
          country: "AE",
          skills: [...TASK_FIRST_SKILLS],
          checks: graded.checks.map((c) => ({ id: c.id, passed: c.passed, weight: c.weight })),
          diagnoses: graded.diagnoses,
          hints_used: assistance,
          unaided: data.stage !== "guided",
          fsrs_rating: rating,
          fsrs_card: advanceCard,
          credential_eligible: false,
          purpose: "practice",
          title_ar: "مهمة أولاً: فاتورة مورد وضريبة قيمة مضافة (الإمارات)",
          title_en: "Task-first: supplier invoice and VAT (UAE)",
        } as never,
      })
      .select("id, created_at")
      .single();
    if (error) throw error;

    return {
      attemptId: attempt?.id as string,
      savedAt: attempt?.created_at as string,
      stage: data.stage,
      score: graded.score,
      passed: graded.passed,
      checks: graded.checks,
      diagnoses: graded.diagnoses.map((code) => ({ code, text: DIAGNOSIS_TEXT[code] })),
      expected: graded.passed ? graded.expected : null,
      hintsUsed: assistance,
      fsrs: advanceCard,
    };
  });

export const requestTaskFirstHint = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ lang: z.enum(["ar", "en"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const rows = await loadRows(context.userId);
    const used = rows.filter((r) => r.challenge_key === keyFor("hint")).length;
    if (used >= HINT_LADDER.length) {
      throw new Error("Hint ladder exhausted; attempt the task or review the rule inside it");
    }
    const level = used + 1;
    const deterministic = HINT_LADDER[used];
    let text = deterministic[data.lang];
    let aiUsed = false;

    // Constrained Socratic rephrase: the model may only turn the approved
    // hint into a guiding question. It never receives the case amounts,
    // and output containing them (or the account pattern) is rejected.
    try {
      const { aiChat } = await import("@/lib/ai-gateway.server");
      const result = await aiChat({
        messages: [
          {
            role: "system",
            content:
              "You are a Socratic accounting tutor. Rephrase the approved hint as one guiding question in the requested language. " +
              "Never give the answer, never state any amount, account code or journal entry, never add new rules. " +
              (data.lang === "ar"
                ? "Reply in refined formal Arabic only."
                : "Reply in English only."),
          },
          { role: "user", content: `Approved hint: ${deterministic[data.lang]}` },
        ],
        temperature: 0.3,
        maxRetries: 0,
        userId: context.userId,
        operation: "task_first_socratic_hint",
        metadata: { unit: TASK_FIRST_UNIT_ID, level },
      });
      const candidate = result.content.trim();
      const leaksAmount = /20,?000|1,?000|21,?000|1150|2010|1200/.test(candidate);
      if (candidate.length >= 20 && candidate.length <= 600 && !leaksAmount) {
        text = candidate;
        aiUsed = true;
      }
    } catch {
      // Honest fallback: no provider key / quota / upstream failure.
      aiUsed = false;
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("mini_challenge_attempts").insert({
      user_id: context.userId,
      challenge_key: keyFor("hint"),
      challenge_type: "task-first-hint",
      stage_key: "task-first",
      score: 0,
      max_score: 100,
      passed: false,
      strengths: [],
      weak_areas: [],
      feedback: `Hint level ${level} (${aiUsed ? "AI-rephrased" : "deterministic fallback"})`,
      payload: {
        source: "task-first-mvp",
        unit_id: TASK_FIRST_UNIT_ID,
        hint_level: level,
        ai_used: aiUsed,
        credential_eligible: false,
        purpose: "practice",
      } as never,
    });
    if (error) throw error;

    return { level, totalLevels: HINT_LADDER.length, text, aiUsed };
  });

export const submitTaskFirstExplanation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ text: z.string().min(20).max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const rows = await loadRows(context.userId);
    const transferPassed = rows.some((r) => r.challenge_key === keyFor("transfer") && r.passed);
    if (!transferPassed) {
      throw new Error("Pass the unaided transfer case before the explanation");
    }
    const graded = gradeExplanation(data.text);
    const passed = graded.score >= 80;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: attempt, error } = await supabaseAdmin
      .from("mini_challenge_attempts")
      .insert({
        user_id: context.userId,
        challenge_key: keyFor("explanation"),
        challenge_type: "task-first-explanation",
        stage_key: "task-first",
        score: graded.score,
        max_score: 100,
        passed,
        strengths: graded.covered,
        weak_areas: graded.missing,
        feedback: `Explanation concepts covered: ${graded.covered.join(", ") || "none"}`,
        payload: {
          source: "task-first-mvp",
          unit_id: TASK_FIRST_UNIT_ID,
          skills: [...TASK_FIRST_SKILLS],
          concepts_covered: graded.covered,
          concepts_missing: graded.missing,
          // The explanation text itself is learner work product; store a
          // bounded copy as competency evidence for transcript review.
          explanation: data.text.slice(0, 2000),
          credential_eligible: false,
          purpose: "practice",
          title_ar: "مهمة أولاً: تفسير مهني (الإمارات)",
          title_en: "Task-first: professional explanation (UAE)",
        } as never,
      })
      .select("id, created_at")
      .single();
    if (error) throw error;
    return {
      attemptId: attempt?.id as string,
      score: graded.score,
      passed,
      covered: graded.covered,
      missing: graded.missing,
    };
  });
