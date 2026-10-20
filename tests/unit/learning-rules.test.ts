import { describe, it, expect } from "vitest";
import { lessonPassed, gradeQuiz, nextLearnerStep, FINAL_TASK_STATUSES } from "../../src/lib/learning-rules";

describe("real learning progress", () => {
  it("does not count enrollment as a completed lesson", () => expect(lessonPassed({ score: 0, total: 0 })).toBe(false));
  it("requires the existing 70% pass threshold", () => {
    expect(lessonPassed({ score: 7, total: 10 })).toBe(true);
    expect(lessonPassed({ score: 6, total: 10 })).toBe(false);
  });
  it("does not count an unreviewed submission as completed", () => expect(FINAL_TASK_STATUSES.includes("submitted")).toBe(false));
  it("rejects missing or extra quiz answers", () => {
    const q = [{ correct_index: 0, options: ["a", "b"] }];
    expect(() => gradeQuiz(q, [])).toThrow();
    expect(() => gradeQuiz(q, [0, 1])).toThrow();
  });
  it("rejects out-of-range quiz choices", () => expect(() => gradeQuiz([{ correct_index: 0, options: ["a", "b"] }], [2])).toThrow());
  it("grades actual valid answers", () => expect(gradeQuiz([{ correct_index: 1, options: ["a", "b"] }], [1])).toEqual({ score: 1, total: 1, passed: true }));
  it("starts new learners at onboarding and prioritizes assigned work after assessment", () => {
    const input = { onboarded: false, assessed: false, hasPlan: false, hasTask: true, tasksDone: 0, lessonsPassed: 0 };
    expect(nextLearnerStep(input)).toBe("onboarding");
    expect(nextLearnerStep({ ...input, onboarded: true })).toBe("assessment");
    expect(nextLearnerStep({ ...input, onboarded: true, assessed: true })).toBe("task");
  });
});