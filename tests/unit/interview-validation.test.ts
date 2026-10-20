import { describe, expect, it } from "vitest";
import { parseInterviewEvaluation } from "@/lib/interview-validation";

const valid = {
  overall_score: 82, technical_score: 80, communication_score: 85,
  strengths: ["a"], weaknesses: ["b"], training_plan: ["c"], summary: "ok", decision: "accepted",
};

describe("interview evaluation parsing", () => {
  it("accepts valid output", () => {
    expect(parseInterviewEvaluation(JSON.stringify(valid))?.decision).toBe("accepted");
  });
  it("returns null for non-JSON instead of inventing a grade", () => {
    expect(parseInterviewEvaluation("sorry, I cannot")).toBeNull();
  });
  it("rejects out-of-range scores", () => {
    expect(parseInterviewEvaluation(JSON.stringify({ ...valid, overall_score: 150 }))).toBeNull();
  });
  it("rejects unknown decisions", () => {
    expect(parseInterviewEvaluation(JSON.stringify({ ...valid, decision: "hired" }))).toBeNull();
  });
  it("downgrades 'accepted' below 70 to needs_training", () => {
    expect(parseInterviewEvaluation(JSON.stringify({ ...valid, overall_score: 60 }))?.decision).toBe("needs_training");
  });
});
