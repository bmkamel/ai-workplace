import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  MINI_CHALLENGES,
  type InterviewChallenge,
  type JournalChallenge,
  type MCQChallenge,
  type MiniChallenge,
} from "@/data/mini-challenges";
import { gradeJournal, notGradedResult, parseAiScore, type GradeResult } from "@/lib/mini-challenge-grading";

const submitSchema = z.object({
  challengeKey: z.string().min(1).max(120),
  challengeType: z.enum(["mcq", "journal", "interview"]),
  stage: z.string().min(1).max(60),
  // MCQ — only the user's selection comes from the client
  selectedOptionKey: z.string().max(20).optional(),
  // Journal — only the user's submitted lines come from the client
  journalLines: z
    .array(
      z.object({
        account: z.string().max(120),
        debit: z.number().nonnegative(),
        credit: z.number().nonnegative(),
      }),
    )
    .max(20)
    .optional(),
  // Interview
  answer: z.string().max(8000).optional(),
  lang: z.enum(["ar", "en"]).default("ar"),
});

function gradeMcq(selected?: string, correct?: string, lang: "ar" | "en" = "ar"): GradeResult {
  const isCorrect = !!selected && selected === correct;
  return {
    status: "graded",
    score: isCorrect ? 100 : 0,
    maxScore: 100,
    passed: isCorrect,
    feedback: isCorrect
      ? lang === "ar"
        ? "إجابة صحيحة. أحسنت!"
        : "Correct answer. Well done!"
      : lang === "ar"
      ? "إجابة غير صحيحة — راجع شرح المعيار."
      : "Incorrect — review the standard's explanation.",
    strengths: isCorrect ? [lang === "ar" ? "فهم سليم للمفهوم" : "Solid concept grasp"] : [],
    weakAreas: isCorrect ? [] : [lang === "ar" ? "تطبيق المعيار" : "Standard application"],
  };
}

async function gradeInterview(userId: string, 
  question: string,
  answer: string,
  rubric: string[],
  topic: string,
  lang: "ar" | "en",
): Promise<GradeResult> {
  if (!answer.trim() || answer.trim().length < 10) {
    return {
      status: "graded",
      score: 0,
      maxScore: 100,
      passed: false,
      feedback: lang === "ar" ? "الإجابة قصيرة جداً." : "Answer too short.",
      strengths: [],
      weakAreas: [lang === "ar" ? "تفصيل غير كافٍ" : "Insufficient detail"],
    };
  }
  const { aiJSON } = await import("./ai-gateway.server");
  const sys =
    lang === "ar"
      ? `أنت مقيّم مقابلات BMK. قيّم إجابة المرشح وفق المعايير. أعد JSON فقط بهذا الشكل: {"score":0-100,"strengths":["..."],"weaknesses":["..."],"feedback":"..."}. لغة الردود: العربية. كن دقيقاً وموجزاً.`
      : `You are a BMK interview evaluator. Grade the answer against the rubric. Return JSON ONLY: {"score":0-100,"strengths":["..."],"weaknesses":["..."],"feedback":"..."}. Be concise and precise.`;
  const user = [
    lang === "ar" ? `الموضوع: ${topic}` : `Topic: ${topic}`,
    lang === "ar" ? `السؤال: ${question}` : `Question: ${question}`,
    lang === "ar" ? `معايير التقييم:\n- ${rubric.join("\n- ")}` : `Rubric:\n- ${rubric.join("\n- ")}`,
    lang === "ar" ? `إجابة المرشح:\n${answer}` : `Candidate answer:\n${answer}`,
  ].join("\n\n");

  try {
    const { data } = await aiJSON<{
      score: number;
      strengths?: string[];
      weaknesses?: string[];
      feedback?: string;
    }>({
      operation: "mini_challenge_interview",
      userId,
      agentCode: "interview",
      messages: [
        { role: "system", content: sys },
        { role: "user", content: user },
      ],
      temperature: 0.2,
    });
    const score = parseAiScore(data?.score);
    if (score === null) return notGradedResult(lang, "invalid AI score");
    return {
      status: "graded",
      score,
      maxScore: 100,
      passed: score >= 70,
      feedback: data?.feedback ?? "",
      strengths: Array.isArray(data?.strengths) ? data!.strengths!.slice(0, 6) : [],
      weakAreas: Array.isArray(data?.weaknesses) ? data!.weaknesses!.slice(0, 6) : [],
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "AI grading failed";
    return notGradedResult(lang, msg);
  }
}


/**
 * Public challenge shape: answer keys, expected journal lines,
 * explanations and interview rubrics never leave the server. The
 * catalog data file is imported only by server functions, so it is
 * not part of the client bundle.
 */
export type PublicMiniChallenge =
  | Omit<MCQChallenge, "correctKey" | "explanationAr" | "explanationEn">
  | Omit<JournalChallenge, "expected">
  | InterviewChallenge;

function toPublicChallenge(c: MiniChallenge): PublicMiniChallenge {
  if (c.type === "mcq") {
    const { correctKey: _k, explanationAr: _a, explanationEn: _e, ...pub } = c;
    return pub;
  }
  if (c.type === "journal") {
    const { expected: _x, ...pub } = c;
    return pub;
  }
  // Interview rubric is shown to the learner as guidance (not an answer).
  return c;
}

export const getChallengeCatalog = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async (): Promise<PublicMiniChallenge[]> => MINI_CHALLENGES.map(toPublicChallenge));

export const getChallengePublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ key: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }): Promise<PublicMiniChallenge | null> => {
    const def = MINI_CHALLENGES.find((c) => c.key === data.key);
    return def ? toPublicChallenge(def) : null;
  });

export const submitMiniChallenge = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { userId } = context;

    // Look up the authoritative challenge definition server-side. Never trust the
    // client to ship the correct answer / expected lines / XP value.
    const def = MINI_CHALLENGES.find((c) => c.key === data.challengeKey);
    if (!def) throw new Error("Unknown challenge");
    if (def.type !== data.challengeType) throw new Error("Challenge type mismatch");

    let result: GradeResult;
    if (def.type === "mcq") {
      result = gradeMcq(data.selectedOptionKey, def.correctKey, data.lang);
    } else if (def.type === "journal") {
      result = gradeJournal(data.journalLines, def.expected, data.lang);
    } else {
      const rubric = data.lang === "ar" ? def.rubricAr : def.rubricEn;
      const question = data.lang === "ar" ? def.questionAr : def.questionEn;
      result = await gradeInterview(userId, question, data.answer ?? "", rubric, def.topic, data.lang);
    }

    // IR-08: an AI grading failure is NOT_GRADED — never persist it as an
    // attempt (it would pollute averages/best scores) and never award XP.
    if (result.status === "not_graded") {
      return { attemptId: undefined, ...result, xpAwarded: 0 };
    }

    // Privileged write — client-side INSERT/UPDATE on mini_challenge_attempts is locked down
    // so users can't backfill or alter score/passed values.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: attempt, error } = await supabaseAdmin
      .from("mini_challenge_attempts")
      .insert({
        user_id: userId,
        challenge_key: data.challengeKey,
        challenge_type: data.challengeType,
        stage_key: data.stage,
        score: result.score,
        max_score: result.maxScore,
        passed: result.passed,
        weak_areas: result.weakAreas,
        strengths: result.strengths,
        feedback: result.feedback,
        payload: {
          selectedOptionKey: data.selectedOptionKey,
          journalLines: data.journalLines,
          answer: data.answer,
        },
      })
      .select("id")
      .single();
    if (error) throw error;

    // Award XP only on pass and only once per challenge_key. XP value comes from the
    // server-side catalog and is capped so a malicious client can't farm points.
    const MAX_XP_PER_CHALLENGE = 50;
    let xpAwarded = 0;
    const { POINTS_SYSTEM_ENABLED } = await import("@/lib/feature-flags");
    const catalogXp = Number(def.xp) || 0;
    if (POINTS_SYSTEM_ENABLED && result.passed && catalogXp > 0) {

      const cappedXp = Math.max(1, Math.min(Math.floor(catalogXp), MAX_XP_PER_CHALLENGE));
      const reason = `mini_challenge:${data.challengeKey}`;
      const { data: existing } = await supabaseAdmin
        .from("points_ledger")
        .select("id")
        .eq("user_id", userId)
        .eq("reason", reason)
        .limit(1);
      if (!existing || existing.length === 0) {
        const { error: pErr } = await supabaseAdmin.from("points_ledger").insert({
          user_id: userId,
          delta: cappedXp,
          reason,
          metadata: { stage: data.stage, source: "mini_challenge", score: result.score },
        });
        if (!pErr) xpAwarded = cappedXp;
      }
    }

    return {
      attemptId: attempt?.id,
      ...result,
      xpAwarded,
      explanationAr: def.type === "mcq" ? def.explanationAr : undefined,
      explanationEn: def.type === "mcq" ? def.explanationEn : undefined,
    };
  });

export const getMyChallengeStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { userId, supabase } = context;
    const { data, error } = await supabase
      .from("mini_challenge_attempts")
      .select("challenge_key, challenge_type, stage_key, score, max_score, passed, weak_areas, strengths, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;

    const attempts = data ?? [];
    const weakCounts = new Map<string, number>();
    const byChallenge = new Map<string, { best: number; passed: boolean; attempts: number }>();
    let total = 0;
    let totalScore = 0;
    for (const a of attempts) {
      total += 1;
      totalScore += a.score;
      const c = byChallenge.get(a.challenge_key) ?? { best: 0, passed: false, attempts: 0 };
      c.best = Math.max(c.best, a.score);
      c.passed = c.passed || a.passed;
      c.attempts += 1;
      byChallenge.set(a.challenge_key, c);
      const weaks = (a.weak_areas as unknown as string[]) ?? [];
      for (const w of weaks) {
        const key = String(w).slice(0, 80);
        weakCounts.set(key, (weakCounts.get(key) ?? 0) + 1);
      }
    }
    const topWeaknesses = [...weakCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([label, count]) => ({ label, count }));

    return {
      totalAttempts: total,
      averageScore: total ? Math.round(totalScore / total) : 0,
      passedChallenges: [...byChallenge.values()].filter((c) => c.passed).length,
      perChallenge: Object.fromEntries(byChallenge),
      topWeaknesses,
      recent: attempts.slice(0, 10),
    };
  });
