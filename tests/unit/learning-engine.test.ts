import { describe, expect, it } from "vitest";
import {
  assessContentUnit,
  diagnoseLearner,
  planRetraining,
  runAdaptiveSession,
} from "@/lib/learning-engine";

// Hand-computed oracles for IR-01 ECS-S07-09/12/13/14. Every expected
// figure below is worked by hand in the comment, never copied from output.

describe("S07-09 learner diagnostic", () => {
  it("weights mastery, names the weakest topic and respects prerequisites", () => {
    const r = diagnoseLearner([
      { id: "basics", weight: 2, correct: 8, total: 10, prerequisiteIds: [] },
      { id: "journals", weight: 3, correct: 5, total: 10, prerequisiteIds: ["basics"] },
      { id: "vat", weight: 2, correct: 2, total: 5, prerequisiteIds: ["journals"] },
      { id: "payroll", weight: 3, correct: 9, total: 10, prerequisiteIds: ["journals"] },
    ]);
    // Mastery: 80, 50, 40, 90. Weighted: (160+150+80+270)/10 = 66.
    // 66 is developing (40..69). Weakest is vat at 40, but vat cannot
    // start: its prerequisite journals (50) is below the 70 mastery line,
    // so the start topic is journals and vat is blocked. Payroll at 90 is
    // already mastered even though its prerequisite is not.
    expect(r.masteryPctByTopic).toEqual({ basics: 80, journals: 50, vat: 40, payroll: 90 });
    expect(r.overallPct).toBe(66);
    expect(r.level).toBe("developing");
    expect(r.weakestTopicId).toBe("vat");
    expect(r.startTopicId).toBe("journals");
    expect(r.blockedTopicIds).toEqual(["vat"]);
    expect(r.totalQuestions).toBe(35);
    expect(r.conclusive).toBe(true);
  });

  it("a three-question diagnostic is never presented as conclusive", () => {
    const r = diagnoseLearner([
      { id: "basics", weight: 1, correct: 2, total: 3, prerequisiteIds: [] },
    ]);
    // 2/3 = 66.67%, but only 3 questions were answered.
    expect(r.overallPct).toBe(66.67);
    expect(r.conclusive).toBe(false);
    expect(r.startTopicId).toBe("basics");
  });

  it("rejects impossible answer counts instead of repairing them", () => {
    expect(() => diagnoseLearner([
      { id: "basics", weight: 1, correct: 4, total: 3, prerequisiteIds: [] },
    ])).toThrow();
  });
});

describe("S07-12 error explanation and retraining", () => {
  const errors = [
    { id: "e1", topicId: "vat", cause: "concept" as const, explanationRecorded: true, correctiveActionRecorded: true },
    { id: "e2", topicId: "vat", cause: "concept" as const, explanationRecorded: true, correctiveActionRecorded: true },
    { id: "e3", topicId: "vat", cause: "concept" as const, explanationRecorded: true, correctiveActionRecorded: true },
    { id: "e4", topicId: "journals", cause: "calculation" as const, explanationRecorded: true, correctiveActionRecorded: true },
    { id: "e5", topicId: "journals", cause: "calculation" as const, explanationRecorded: false, correctiveActionRecorded: true },
    { id: "e6", topicId: "payroll", cause: "reading" as const, explanationRecorded: true, correctiveActionRecorded: true },
  ];

  it("clears a topic only after three consecutive correct new cases", () => {
    const r = planRetraining({
      errors,
      retrainResults: {
        vat: [true, true, true],
        journals: [true, true],
        payroll: [false, true, true, true],
      },
    });
    // Causes: concept 3, calculation 2, reading 1, procedure 0.
    // e5 has no recorded explanation. Vat repeats one cause 3 times.
    // Vat clears (3/3 new cases), payroll clears (last three correct),
    // journals stays in training (only two new cases, one unreviewed).
    expect(r.totalErrors).toBe(6);
    expect(r.errorsByCause).toEqual({ concept: 3, calculation: 2, reading: 1, procedure: 0 });
    expect(r.dominantCause).toBe("concept");
    expect(r.unreviewedErrorIds).toEqual(["e5"]);
    expect(r.repeatCauseTopicIds).toEqual(["vat"]);
    expect(r.clearedTopicIds).toEqual(["vat", "payroll"]);
    expect(r.stillTrainingTopicIds).toEqual(["journals"]);
    expect(r.scheduleDays).toEqual([1, 3, 7, 14]);
  });

  it("an unreviewed error blocks clearing however many new cases pass", () => {
    const r = planRetraining({
      errors,
      retrainResults: { vat: [true, true, true], journals: [true, true, true], payroll: [true, true, true] },
    });
    expect(r.clearedTopicIds).toEqual(["vat", "payroll"]);
    expect(r.stillTrainingTopicIds).toEqual(["journals"]);
  });
});

describe("S07-13 adaptive testing with new cases", () => {
  it("climbs after two consecutive correct and falls after one wrong", () => {
    const r = runAdaptiveSession({
      startLevel: 2,
      results: [true, true, false, true, true, true],
      bank: [
        { id: "a", topicId: "vat", difficulty: 3 },
        { id: "b", topicId: "vat", difficulty: 3 },
        { id: "c", topicId: "journals", difficulty: 5 },
        { id: "d", topicId: "journals", difficulty: 3 },
        { id: "e", topicId: "payroll", difficulty: 2 },
      ],
      seenItemIds: ["a", "b"],
    });
    // Path: 2 -(T) 2 -(T) 3 -(F) 2 -(T) 2 -(T) 3 -(T) 3.
    // Accuracy 5/6 = 83.33%. Next item must be unseen: d (difficulty 3,
    // distance 0) beats e (distance 1) and c (distance 2); a and b are
    // seen and never repeat.
    expect(r.levelPath).toEqual([2, 2, 3, 2, 2, 3, 3]);
    expect(r.finalLevel).toBe(3);
    expect(r.accuracyPct).toBe(83.33);
    expect(r.nextItemId).toBe("d");
    expect(r.bankExhausted).toBe(false);
  });

  it("respects the level floor and ceiling and reports an exhausted bank", () => {
    const ceiling = runAdaptiveSession({ startLevel: 5, results: [true, true], bank: [], seenItemIds: [] });
    expect(ceiling.finalLevel).toBe(5);
    expect(ceiling.nextItemId).toBeNull();
    expect(ceiling.bankExhausted).toBe(true);
    const floor = runAdaptiveSession({ startLevel: 1, results: [false], bank: [], seenItemIds: [] });
    expect(floor.finalLevel).toBe(1);
    expect(floor.accuracyPct).toBe(0);
  });
});

describe("S07-14 content factory quality gate", () => {
  const complete = {
    id: "uae-gpssa",
    claimedPublished: true,
    objectivesRecorded: true,
    sectionsTotal: 6,
    sectionsComplete: 6,
    gradedTasksTotal: 4,
    gradedTasksWithVerifiedKeys: 4,
    officialSourcesCited: true,
    arabicComplete: true,
    englishComplete: true,
    reviewerName: "Independent reviewer",
    reviewedDate: "2026-12-18",
    videoState: "planned" as const,
  };

  it("a unit passing every gate is publishable at 100% completeness", () => {
    const r = assessContentUnit(complete);
    expect(r.publishable).toBe(true);
    expect(r.reportedPublished).toBe(true);
    expect(r.completenessPct).toBe(100);
    expect(r.gaps).toEqual([]);
  });

  it("a false published claim is downgraded and every gap is named", () => {
    const r = assessContentUnit({
      ...complete,
      gradedTasksWithVerifiedKeys: 3,
      englishComplete: false,
      reviewerName: null,
      reviewedDate: null,
    });
    // Passing checks: objectives, sections, sources, Arabic = 4 of 7
    // = 57.14%. One unverified answer key, incomplete English and no
    // independent review block publication despite the claim.
    expect(r.publishable).toBe(false);
    expect(r.reportedPublished).toBe(false);
    expect(r.completenessPct).toBe(57.14);
    expect(r.gaps).toEqual(["unverified-answer-keys", "english-incomplete", "independent-review-missing"]);
  });
});
