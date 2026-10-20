import { z } from "zod";

const score = z.number().finite().min(0).max(100).transform((n) => Math.round(n));
const bullets = z.array(z.string().trim().min(1).max(500)).max(10).default([]);

export const InterviewEvaluation = z.object({
  overall_score: score,
  technical_score: score,
  communication_score: score,
  strengths: bullets,
  weaknesses: bullets,
  training_plan: bullets,
  summary: z.string().trim().min(1).max(4000),
  decision: z.enum(["accepted", "needs_training", "rejected"]),
});
export type InterviewEvaluation = z.infer<typeof InterviewEvaluation>;

/** Parses AI output; returns null instead of inventing a grade when invalid. */
export function parseInterviewEvaluation(raw: string): InterviewEvaluation | null {
  let json: unknown;
  try {
    const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
    json = JSON.parse(trimmed);
  } catch {
    return null;
  }
  const r = InterviewEvaluation.safeParse(json);
  if (!r.success) return null;
  // "accepted" requires a passing overall score; downgrade otherwise.
  if (r.data.decision === "accepted" && r.data.overall_score < 70) {
    return { ...r.data, decision: "needs_training" };
  }
  return r.data;
}
