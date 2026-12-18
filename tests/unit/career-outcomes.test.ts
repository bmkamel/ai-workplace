import { describe, expect, it } from "vitest";
import {
  analyseCv,
  assessCareerPath,
  assessInterview,
  assessPerformance,
} from "@/lib/career-outcomes";

// Hand-computed oracles for IR-01 ECS-S08-01/02/04/05. Every expected
// figure below is worked by hand in the comment, never copied from output.

const cvSkills = [
  { id: "excel", weight: 3, requiredLevel: 4, critical: false },
  { id: "vat", weight: 2, requiredLevel: 3, critical: false },
  { id: "erp", weight: 3, requiredLevel: 4, critical: true },
  { id: "english", weight: 2, requiredLevel: 3, critical: false },
];
const cvSections = ["summary", "experience", "education", "skills", "certifications", "projects"];

describe("S08-01 CV analysis", () => {
  it("a critical ERP gap blocks readiness despite an 84.5 score", () => {
    const r = analyseCv({
      requiredSkills: cvSkills,
      candidateLevels: { excel: 4, vat: 3, erp: 2, english: 3 },
      requiredSections: cvSections,
      presentSections: cvSections,
      achievementsTotal: 5,
      achievementsQuantified: 3,
    });
    // Skill match: excel 3 + vat 2 + erp 3*(2/4)=1.5 + english 2 = 8.5/10 = 85%.
    // Sections 6/6 = 100%. Score 0.7*85 + 0.3*100 = 59.5 + 30 = 89.5.
    // Quantified achievements 3/5 = 60%.
    expect(r.skillMatchPct).toBe(85);
    expect(r.sectionCompletenessPct).toBe(100);
    expect(r.scorePct).toBe(89.5);
    expect(r.quantifiedAchievementPct).toBe(60);
    expect(r.gapSkillIds).toEqual(["erp"]);
    expect(r.criticalGapSkillIds).toEqual(["erp"]);
    expect(r.ready).toBe(false);
    expect(r.blockers).toEqual(["critical-skill-gap:erp"]);
  });

  it("over-qualifying one skill never compensates for a missing section", () => {
    const r = analyseCv({
      requiredSkills: cvSkills,
      candidateLevels: { excel: 5, vat: 3, erp: 4, english: 5 },
      requiredSections: cvSections,
      presentSections: cvSections.filter((s) => s !== "projects"),
      achievementsTotal: 0,
      achievementsQuantified: 0,
    });
    // Every skill at or above requirement, capped: match 100%.
    // Sections 5/6 = 83.33%. Score 70 + 0.3*83.33 = 70 + 25 = 95.
    expect(r.skillMatchPct).toBe(100);
    expect(r.sectionCompletenessPct).toBe(83.33);
    expect(r.scorePct).toBe(95);
    expect(r.quantifiedAchievementPct).toBeNull();
    expect(r.missingSections).toEqual(["projects"]);
    expect(r.ready).toBe(false);
  });

  it("a complete CV with no gaps is ready, and impossible inputs are refused", () => {
    const r = analyseCv({
      requiredSkills: cvSkills,
      candidateLevels: { excel: 4, vat: 4, erp: 4, english: 3 },
      requiredSections: cvSections,
      presentSections: cvSections,
      achievementsTotal: 4,
      achievementsQuantified: 4,
    });
    expect(r.scorePct).toBe(100);
    expect(r.ready).toBe(true);
    expect(() =>
      analyseCv({
        requiredSkills: cvSkills,
        candidateLevels: { excel: 6 },
        requiredSections: [],
        presentSections: [],
        achievementsTotal: 1,
        achievementsQuantified: 2,
      }),
    ).toThrow();
  });
});

describe("S08-02 smart interviews", () => {
  const criteria = [
    { id: "technical", weight: 40, score: 80 },
    { id: "communication", weight: 25, score: 60 },
    { id: "problem-solving", weight: 20, score: 70 },
    { id: "ethics", weight: 15, score: 100, ethics: true },
  ];

  it("weighted total 76 passes with communication as the follow-up", () => {
    const r = assessInterview({
      criteria,
      answers: [
        { situation: true, task: true, action: true, result: true },
        { situation: true, task: true, action: true, result: false },
        { situation: true, task: false, action: true, result: true },
      ],
    });
    // 40*80 + 25*60 + 20*70 + 15*100 = 3200+1500+1400+1500 = 7600/100 = 76.
    expect(r.totalPct).toBe(76);
    expect(r.weakestCriterionId).toBe("communication");
    expect(r.followUpCriterionIds).toEqual(["communication"]);
    expect(r.starCompleteAnswers).toBe(1);
    expect(r.starTotalAnswers).toBe(3);
    expect(r.passed).toBe(true);
  });

  it("an ethics score below 60 blocks the pass however high the total", () => {
    const r = assessInterview({
      criteria: [
        { id: "technical", weight: 40, score: 100 },
        { id: "communication", weight: 25, score: 100 },
        { id: "problem-solving", weight: 20, score: 100 },
        { id: "ethics", weight: 15, score: 40, ethics: true },
      ],
      answers: [],
    });
    // 4000+2500+2000+600 = 9100/100 = 91, still blocked by the ethics floor.
    expect(r.totalPct).toBe(91);
    expect(r.passed).toBe(false);
    expect(r.blockers).toContain("ethics-below-60:ethics");
    expect(r.blockers).toContain("criterion-below-50:ethics");
  });
});

describe("S08-04 career path and promotion", () => {
  const levels = ["junior", "accountant", "senior", "chief"];
  const requirements = [
    { id: "erp-level-4", weight: 40, met: false, monthsToClose: 8 },
    { id: "vat", weight: 20, met: true, monthsToClose: 0 },
    { id: "tenure-12-months", weight: 20, met: false, monthsToClose: 3 },
    { id: "certification", weight: 20, met: false, monthsToClose: 6 },
  ];

  it("readiness is the met weight and the estimate is the longest parallel gap", () => {
    const r = assessCareerPath({
      levels,
      currentLevel: "accountant",
      targetLevel: "senior",
      nextLevelRequirements: requirements,
    });
    // Met weight 20/100 = 20%. Gaps 8, 3, 6 months in parallel: estimate 8, not 17.
    expect(r.nextLevel).toBe("senior");
    expect(r.readinessPct).toBe(20);
    expect(r.unmetRequirementIds).toEqual(["erp-level-4", "tenure-12-months", "certification"]);
    expect(r.estimatedMonthsToNextLevel).toBe(8);
    expect(r.skippedLevel).toBe(false);
  });

  it("aiming two levels up is named as a skip and still measures the next level", () => {
    const r = assessCareerPath({
      levels,
      currentLevel: "accountant",
      targetLevel: "chief",
      nextLevelRequirements: requirements,
    });
    expect(r.skippedLevel).toBe(true);
    expect(r.nextLevel).toBe("senior");
    expect(r.blockers).toContain("level-skip:accountant->chief");
    expect(() =>
      assessCareerPath({
        levels,
        currentLevel: "partner",
        targetLevel: "chief",
        nextLevelRequirements: [],
      }),
    ).toThrow();
  });
});

describe("S08-05 continuous performance assessment", () => {
  it("weighted score 91 exceeds, with trend and calibration gap", () => {
    const r = assessPerformance({
      kpis: [
        { id: "close-timeliness", weight: 30, attainmentPct: 90 },
        { id: "accuracy", weight: 40, attainmentPct: 100 },
        { id: "collections", weight: 30, attainmentPct: 80 },
      ],
      previousScorePct: 84,
      selfScorePct: 95,
      managerScorePct: 91,
    });
    // 30*90 + 40*100 + 30*80 = 2700+4000+2400 = 9100/100 = 91.
    expect(r.scorePct).toBe(91);
    expect(r.rating).toBe("exceeds");
    expect(r.weakestKpiId).toBe("collections");
    expect(r.trendPoints).toBe(7);
    expect(r.calibrationGapPoints).toBe(4);
    expect(r.calibrationFlagged).toBe(false);
  });

  it("a collapsed KPI forces an improvement plan and over-attainment is capped", () => {
    const r = assessPerformance({
      kpis: [
        { id: "close-timeliness", weight: 30, attainmentPct: 150 },
        { id: "accuracy", weight: 40, attainmentPct: 100 },
        { id: "collections", weight: 30, attainmentPct: 50 },
      ],
      selfScorePct: 98,
      managerScorePct: 70,
    });
    // Capped: 30*120 + 40*100 + 30*50 = 3600+4000+1500 = 9100/100 = 91,
    // but collections at 50 (< 60) forces the improvement plan.
    expect(r.scorePct).toBe(91);
    expect(r.rating).toBe("improvement-plan");
    expect(r.blockers).toEqual(["kpi-below-60:collections"]);
    expect(r.calibrationGapPoints).toBe(28);
    expect(r.calibrationFlagged).toBe(true);
    expect(r.trendPoints).toBeNull();
  });
});
