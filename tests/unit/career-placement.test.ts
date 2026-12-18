import { describe, expect, it } from "vitest";
import {
  assessExperiencePassport,
  assessIndependence,
  placeInVirtualCompany,
  recommendCareerActions,
  searchTalent,
} from "@/lib/career-placement";

// Hand-computed oracles for IR-01 ECS-S08-03/06/07/10/11. Every expected
// figure below is worked by hand in the comment, never copied from output.

describe("S08-03 virtual-company placement", () => {
  const input = {
    seats: 2,
    minMasteryPct: 70,
    minInterviewPct: 60,
    requirements: [
      { skillId: "accounting", weight: 3, minLevel: 4 },
      { skillId: "excel", weight: 2, minLevel: 3 },
      { skillId: "tax", weight: 1, minLevel: 3 },
    ],
    candidates: [
      { id: "a", masteryPct: 80, interviewPct: 75, skillLevels: { accounting: 5, excel: 4, tax: 2 } },
      { id: "b", masteryPct: 90, interviewPct: 88, skillLevels: { accounting: 4, excel: 5, tax: 4 } },
      { id: "c", masteryPct: 65, interviewPct: 90, skillLevels: { accounting: 5, excel: 5, tax: 5 } },
      { id: "d", masteryPct: 80, interviewPct: 80, skillLevels: { accounting: 5, excel: 3, tax: 3 } },
      { id: "e", masteryPct: 75, interviewPct: 70, skillLevels: { accounting: 4, excel: 4, tax: 3 } },
    ],
  };

  it("gates before ranking: a failed minimum cannot be outscored", () => {
    const r = placeInVirtualCompany(input);
    // Skill scores (level/5 x100, weights 3/2/1 over 6):
    // b: (240+200+80)/6 = 86.67; d: (300+120+60)/6 = 80;
    // e: (240+160+60)/6 = 76.67.
    // Overall 50% skill + 30% mastery + 20% interview:
    // b: 43.34+27+17.6 = 87.94 (skill rounded first: 43.335 -> 87.94);
    // d: 40+24+16 = 80; e: 38.34+22.5+14 = 74.84.
    expect(r.skillScorePctByCandidate.b).toBe(86.67);
    expect(r.scorePctByCandidate.b).toBe(87.94);
    expect(r.scorePctByCandidate.d).toBe(80);
    expect(r.scorePctByCandidate.e).toBe(74.84);
    // a fails the tax minimum (2 < 3); c fails mastery (65 < 70) despite
    // perfect skills. Two seats: b and d placed, e waitlisted.
    expect(r.placedIds).toEqual(["b", "d"]);
    expect(r.waitlistIds).toEqual(["e"]);
    expect(r.rejectionReasonsByCandidate.a).toEqual(["skill-below-minimum:tax"]);
    expect(r.rejectionReasonsByCandidate.c).toEqual(["mastery-below-minimum"]);
  });

  it("rejects impossible inputs instead of repairing them", () => {
    expect(() => placeInVirtualCompany({ ...input, seats: 0 })).toThrow();
    expect(() =>
      placeInVirtualCompany({
        ...input,
        candidates: [{ id: "x", masteryPct: 101, interviewPct: 50, skillLevels: {} }],
      }),
    ).toThrow();
  });
});

describe("S08-06 independence and practical competence", () => {
  it("weights autonomy and first-attempt correctness by complexity", () => {
    const r = assessIndependence([
      { id: "t1", complexityWeight: 2, assistance: "independent", firstAttemptCorrect: true, critical: false },
      { id: "t2", complexityWeight: 3, assistance: "hint", firstAttemptCorrect: true, critical: false },
      { id: "t3", complexityWeight: 1, assistance: "guided", firstAttemptCorrect: false, critical: false },
      { id: "t4", complexityWeight: 4, assistance: "independent", firstAttemptCorrect: true, critical: true },
    ]);
    // Autonomy: (2x100 + 3x70 + 1x40 + 4x100)/10 = 850/10 = 85.
    // Competence: correct weight 2+3+4 = 9 of 10 = 90.
    // Combined: 0.6x85 + 0.4x90 = 51+36 = 87. Critical t4 independent.
    expect(r.autonomyPct).toBe(85);
    expect(r.practicalCompetencePct).toBe(90);
    expect(r.combinedPct).toBe(87);
    expect(r.level).toBe("autonomous");
    expect(r.criticalNotIndependentIds).toEqual([]);
  });

  it("a critical task done with guidance blocks the autonomous label", () => {
    const r = assessIndependence([
      { id: "t1", complexityWeight: 5, assistance: "independent", firstAttemptCorrect: true, critical: false },
      { id: "t2", complexityWeight: 1, assistance: "guided", firstAttemptCorrect: true, critical: true },
    ]);
    // Autonomy (500+40)/6 = 90, competence 100, combined 94 — still not
    // autonomous: the critical task was not done alone.
    expect(r.autonomyPct).toBe(90);
    expect(r.combinedPct).toBe(94);
    expect(r.level).toBe("supervised");
    expect(r.criticalNotIndependentIds).toEqual(["t2"]);
  });

  it("refuses an empty task set", () => {
    expect(() => assessIndependence([])).toThrow();
  });
});

describe("S08-07 digital experience passport", () => {
  const base = {
    asOf: "2026-12-18",
    requiredCompetencyIds: ["journals", "vat", "excel"],
    minVerifiedHours: 80,
    entries: [
      { id: "e1", competencyId: "journals", hours: 40, assessedScorePct: 90, evidenceId: "ev1", verified: true, expiresOn: "2027-06-01" },
      { id: "e2", competencyId: "vat", hours: 30, assessedScorePct: 80, evidenceId: "ev2", verified: true, expiresOn: "2027-01-01" },
      { id: "e3", competencyId: "excel", hours: 20, assessedScorePct: 70, evidenceId: "ev3", verified: false, expiresOn: "2027-06-01" },
      { id: "e4", competencyId: "journals", hours: 10, assessedScorePct: 85, evidenceId: "ev1", verified: true, expiresOn: "2027-06-01" },
      { id: "e5", competencyId: "payroll", hours: 15, assessedScorePct: 88, evidenceId: "ev5", verified: true, expiresOn: "2026-01-01" },
    ],
  };

  it("counts only verified, unexpired, unique-evidence entries", () => {
    const r = assessExperiencePassport(base);
    // Counted: e1 (40h) + e2 (30h) = 70 verified hours, coverage 2/3.
    // Weighted score (40x90 + 30x80)/70 = 6000/70 = 85.71.
    // e3 unverified, e4 duplicate evidence ev1, e5 expired: all named,
    // none credited. Excel missing and 70 < 80 hours: not ready.
    expect(r.verifiedHours).toBe(70);
    expect(r.coveragePct).toBe(66.67);
    expect(r.weightedScorePct).toBe(85.71);
    expect(r.missingCompetencyIds).toEqual(["excel"]);
    expect(r.unverifiedEntryIds).toEqual(["e3"]);
    expect(r.duplicateEvidenceEntryIds).toEqual(["e4"]);
    expect(r.expiredEntryIds).toEqual(["e5"]);
    expect(r.ready).toBe(false);
  });

  it("becomes ready only when coverage and the hours floor both hold", () => {
    const r = assessExperiencePassport({
      ...base,
      entries: [
        ...base.entries,
        { id: "e6", competencyId: "excel", hours: 20, assessedScorePct: 70, evidenceId: "ev6", verified: true, expiresOn: "2027-06-01" },
      ],
    });
    // Verified hours 70+20 = 90 >= 80, coverage 3/3 = 100.
    // Weighted score (6000 + 20x70)/90 = 7400/90 = 82.22.
    expect(r.verifiedHours).toBe(90);
    expect(r.coveragePct).toBe(100);
    expect(r.weightedScorePct).toBe(82.22);
    expect(r.ready).toBe(true);
  });
});

describe("S08-10 employer talent portal", () => {
  it("shows anonymous ids only, and only with valid consent", () => {
    const r = searchTalent({
      asOf: "2026-12-18",
      countryCode: "EG",
      minMasteryPct: 75,
      requiredSkills: [
        { skillId: "accounting", minLevel: 4 },
        { skillId: "excel", minLevel: 3 },
      ],
      limit: 1,
      candidates: [
        { anonymousId: "p1", countryCode: "EG", masteryPct: 90, skillLevels: { accounting: 5, excel: 4 }, consentExpiresOn: "2027-01-01", available: true },
        { anonymousId: "p2", countryCode: "EG", masteryPct: 80, skillLevels: { accounting: 4, excel: 5 }, consentExpiresOn: "2027-01-01", available: true },
        { anonymousId: "p3", countryCode: "EG", masteryPct: 95, skillLevels: { accounting: 5, excel: 5 }, consentExpiresOn: "2026-01-01", available: true },
        { anonymousId: "p4", countryCode: "AE", masteryPct: 92, skillLevels: { accounting: 5, excel: 5 }, consentExpiresOn: "2027-01-01", available: true },
        { anonymousId: "p5", countryCode: "EG", masteryPct: 70, skillLevels: { accounting: 5, excel: 5 }, consentExpiresOn: "2027-01-01", available: true },
        { anonymousId: "p6", countryCode: "EG", masteryPct: 85, skillLevels: { accounting: 3, excel: 5 }, consentExpiresOn: null, available: true },
      ],
    });
    // Match: p1 (100+80)/2 = 90, score 0.6x90+0.4x90 = 90.
    // p2 (80+100)/2 = 90, score 54+32 = 86. Limit 1: p1 shortlisted.
    // p3 strongest but consent expired; p6 no consent and accounting 3<4.
    expect(r.shortlistIds).toEqual(["p1"]);
    expect(r.waitlistIds).toEqual(["p2"]);
    expect(r.scorePctByCandidate.p1).toBe(90);
    expect(r.scorePctByCandidate.p2).toBe(86);
    expect(r.exclusionReasonsByCandidate.p3).toEqual(["consent-expired"]);
    expect(r.exclusionReasonsByCandidate.p4).toEqual(["country-mismatch"]);
    expect(r.exclusionReasonsByCandidate.p5).toEqual(["mastery-below-minimum"]);
    expect(r.exclusionReasonsByCandidate.p6).toEqual(["no-consent", "skill-below-minimum:accounting"]);
    expect(r.identitiesExposed).toBe(false);
    expect(r.contactViaPlatformOnly).toBe(true);
  });
});

describe("S08-11 personal career recommendations", () => {
  it("orders by gap priority, respects prerequisites, prices the chain", () => {
    const r = recommendCareerActions([
      { skillId: "accounting", currentLevel: 3, requiredLevel: 5, weight: 3, weeksPerLevel: 4, prerequisiteSkillIds: [] },
      { skillId: "vat", currentLevel: 2, requiredLevel: 4, weight: 2, weeksPerLevel: 3, prerequisiteSkillIds: ["accounting"] },
      { skillId: "excel", currentLevel: 4, requiredLevel: 4, weight: 1, weeksPerLevel: 2, prerequisiteSkillIds: [] },
      { skillId: "payroll", currentLevel: 1, requiredLevel: 3, weight: 2, weeksPerLevel: 2, prerequisiteSkillIds: [] },
    ]);
    // Readiness: attained 3x3+2x2+1x4+2x1 = 19 of required
    // 3x5+2x4+1x4+2x3 = 33 -> 57.58%.
    // Gaps: accounting 2 (priority 6, 8 weeks), vat 2 (priority 4,
    // 6 weeks, blocked by accounting), payroll 2 (priority 4, 4 weeks).
    // Excel already met: no action. Order accounting, payroll, vat
    // (priority tie broken by id). Sequential 8+4+6 = 18 weeks;
    // parallel longest chain accounting->vat = 8+6 = 14.
    expect(r.readinessPct).toBe(57.58);
    expect(r.actions.map((a) => a.skillId)).toEqual(["accounting", "payroll", "vat"]);
    expect(r.nextActionSkillId).toBe("accounting");
    expect(r.actions[2].blockedBySkillIds).toEqual(["accounting"]);
    expect(r.sequentialWeeks).toBe(18);
    expect(r.parallelWeeks).toBe(14);
  });

  it("a fully met target recommends nothing", () => {
    const r = recommendCareerActions([
      { skillId: "excel", currentLevel: 5, requiredLevel: 4, weight: 1, weeksPerLevel: 2, prerequisiteSkillIds: [] },
    ]);
    expect(r.readinessPct).toBe(100);
    expect(r.actions).toEqual([]);
    expect(r.nextActionSkillId).toBeNull();
    expect(r.parallelWeeks).toBe(0);
  });

  it("rejects a prerequisite cycle instead of looping", () => {
    expect(() =>
      recommendCareerActions([
        { skillId: "a", currentLevel: 1, requiredLevel: 3, weight: 1, weeksPerLevel: 1, prerequisiteSkillIds: ["b"] },
        { skillId: "b", currentLevel: 1, requiredLevel: 3, weight: 1, weeksPerLevel: 1, prerequisiteSkillIds: ["a"] },
      ]),
    ).toThrow();
  });
});
