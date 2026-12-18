import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  parsePracticeKey,
  practiceChallengeKey,
  summarizePracticeEvidence,
} from "@/lib/practice-evidence";
import { gradeCountryTask } from "@/data/country-tasks";

/**
 * IR-07: assessed country tasks are graded and stored server-side.
 * The browser submits only the numeric answer; correctness, score and the
 * evidence envelope are decided by submitPracticeEvidence.
 */
describe("country practice evidence keys", () => {
  it("round-trips practice:country keys and summarises them", () => {
    const key = practiceChallengeKey("country", "country-eg-nosi-floor");
    expect(key).toBe("practice:country:country-eg-nosi-floor");
    expect(parsePracticeKey(key)).toEqual({
      kind: "country",
      itemId: "country-eg-nosi-floor",
    });
    const summary = summarizePracticeEvidence([
      {
        challenge_key: key,
        score: 0,
        passed: false,
        created_at: "2026-12-18T00:00:00Z",
        payload: { title_ar: "حد التأمينات", title_en: "NOSI floor", detail: "EG · payroll-social" },
      },
      {
        challenge_key: key,
        score: 100,
        passed: true,
        created_at: "2026-12-18T01:00:00Z",
        payload: { title_ar: "حد التأمينات", title_en: "NOSI floor", detail: "EG · payroll-social" },
      },
    ]);
    const country = summary.byKind.find((k) => k.kind === "country")!;
    expect(country.attempts).toBe(2);
    expect(country.itemsPassed).toBe(1);
    expect(summary.items[0].selfReported).toBe(false);
  });

  it("Egypt/UAE deep tasks keep their deterministic expected answers", () => {
    expect(gradeCountryTask("country-eg-nosi-floor", 506.25)?.correct).toBe(true);
    expect(gradeCountryTask("country-eg-nosi-floor", 375)?.correct).toBe(false);
    expect(gradeCountryTask("country-ae-gpssa-gov-support", 1875)?.correct).toBe(true);
    expect(gradeCountryTask("country-ae-gpssa-gov-support", 2250)?.correct).toBe(false);
  });
});

describe("country server grading wiring (source contract)", () => {
  const fn = readFileSync("src/lib/practice-evidence.functions.ts", "utf8");
  const quiz = readFileSync("src/components/CountryTasksQuiz.tsx", "utf8");

  it("server accepts only the answer and re-grades deterministically", () => {
    expect(fn).toContain('kind: z.literal("country")');
    expect(fn).toContain("answer: z.number().finite()");
    expect(fn).toContain("gradeCountryTask(task.id, data.answer)");
    expect(fn).toContain('scenarioVersion: "country-tasks/v1"');
    expect(fn).toContain('graderId: "practice-country"');
    const inputBlock = fn.slice(fn.indexOf("const Input"), fn.indexOf("type Graded"));
    expect(inputBlock).not.toMatch(/\bscore:/);
    expect(inputBlock).not.toMatch(/\bcorrect:/);
  });

  it("a wrong attempt never receives the explanation with the expected answer", () => {
    expect(fn).toContain("feedback: result.correct ? result.explanation.en : wrongEn");
    expect(fn).toContain("feedback_ar: result.correct ? result.explanation.ar : wrongAr");
  });

  it("the quiz never grades locally and loads solved state from the account", () => {
    expect(quiz).not.toContain("gradeCountryTask");
    expect(quiz).toContain("submitPracticeEvidence");
    expect(quiz).toContain('.like("challenge_key", "practice:country:%")');
    expect(quiz).toContain("submission.idFor(payload)");
    // Unsaved attempts are reported, not marked correct on the device.
    expect(quiz).toContain("no result was recorded");
  });
});
