import { describe, expect, it } from "vitest";
import {
  assessInstitutionPortal,
  assessPartnerships,
  customiseProgramme,
  impactReport,
  institutionDashboard,
  manageCohort,
} from "@/lib/institutional-portals";

// Hand-computed oracles for IR-01 ECS-S10-01..08. Every expected figure
// below is worked by hand in the comment, never copied from output.

describe("S10-01/02/03 institution portals isolate their own data", () => {
  it("university portal: foreign member and record excluded and named", () => {
    // 4 own members on 4 licensed seats = 100%; 1 foreign member excluded;
    // 3 own records, 1 foreign. Academic supervisor present, so ready.
    const r = assessInstitutionPortal({
      institutionId: "uni-1",
      type: "university",
      licensedSeats: 4,
      members: [
        { id: "a", institutionId: "uni-1", role: "admin" },
        { id: "b", institutionId: "uni-1", role: "academic-supervisor" },
        { id: "c", institutionId: "uni-1", role: "learner" },
        { id: "d", institutionId: "uni-1", role: "learner" },
        { id: "e", institutionId: "uni-2", role: "learner" },
      ],
      records: [
        { id: "r1", institutionId: "uni-1" },
        { id: "r2", institutionId: "uni-1" },
        { id: "r3", institutionId: "uni-1" },
        { id: "r4", institutionId: "uni-2" },
      ],
    });
    expect(r.visibleMemberIds).toEqual(["a", "b", "c", "d"]);
    expect(r.foreignMemberIds).toEqual(["e"]);
    expect(r.visibleRecordCount).toBe(3);
    expect(r.foreignRecordCount).toBe(1);
    expect(r.requiredRole).toBe("academic-supervisor");
    expect(r.seatUtilisationPct).toBe(100);
    expect(r.portalReady).toBe(true);
  });

  it("company portal without an HR manager is never ready", () => {
    const r = assessInstitutionPortal({
      institutionId: "co-1",
      type: "company",
      licensedSeats: 10,
      members: [
        { id: "a", institutionId: "co-1", role: "admin" },
        { id: "b", institutionId: "co-1", role: "learner" },
      ],
      records: [],
    });
    expect(r.requiredRole).toBe("hr-manager");
    expect(r.requiredRolePresent).toBe(false);
    expect(r.seatUtilisationPct).toBe(20);
    expect(r.portalReady).toBe(false);
  });

  it("government portal over its licensed seats is never ready", () => {
    // 3 own members on 2 seats = 150%, one over, even with the auditor.
    const r = assessInstitutionPortal({
      institutionId: "gov-1",
      type: "government",
      licensedSeats: 2,
      members: [
        { id: "a", institutionId: "gov-1", role: "auditor" },
        { id: "b", institutionId: "gov-1", role: "learner" },
        { id: "c", institutionId: "gov-1", role: "learner" },
      ],
      records: [],
    });
    expect(r.requiredRolePresent).toBe(true);
    expect(r.seatUtilisationPct).toBe(150);
    expect(r.overSeatCount).toBe(1);
    expect(r.portalReady).toBe(false);
  });
});

describe("S10-04 cohort management", () => {
  it("admits to capacity, waitlists, refuses duplicates, names risk", () => {
    // Capacity 4: L1-L4 admitted, L5 waitlisted, second L2 a duplicate.
    // Active L1/L2/L3 mastery (80+40+65)/3 = 61.67. At risk: L2 (40<50),
    // L3 (attendance 60<70). Ready: L1 only (L4 inactive despite 90/95).
    const r = manageCohort({
      capacity: 4,
      learners: [
        { id: "L1", masteryPct: 80, attendancePct: 90, active: true },
        { id: "L2", masteryPct: 40, attendancePct: 90, active: true },
        { id: "L3", masteryPct: 65, attendancePct: 60, active: true },
        { id: "L4", masteryPct: 90, attendancePct: 95, active: false },
        { id: "L5", masteryPct: 75, attendancePct: 85, active: true },
        { id: "L2", masteryPct: 99, attendancePct: 99, active: true },
      ],
    });
    expect(r.admittedIds).toEqual(["L1", "L2", "L3", "L4"]);
    expect(r.waitlistIds).toEqual(["L5"]);
    expect(r.duplicateIds).toEqual(["L2"]);
    expect(r.inactiveIds).toEqual(["L4"]);
    expect(r.activeCount).toBe(3);
    expect(r.avgMasteryActivePct).toBe(61.67);
    expect(r.atRiskIds).toEqual(["L2", "L3"]);
    expect(r.completionReadyIds).toEqual(["L1"]);
  });
});

describe("S10-05 programme customisation", () => {
  it("missing mandatory, missing prerequisite and over-budget all block", () => {
    // Selected 20+10+15 = 45 hours on a 40 budget = 5 over. Audit is
    // mandatory and unselected; payroll needs unselected hr-basics.
    const r = customiseProgramme({
      hourBudget: 40,
      modules: [
        { id: "core-accounting", hours: 20, mandatory: true, selected: true, prerequisiteIds: [] },
        { id: "vat", hours: 10, mandatory: true, selected: true, prerequisiteIds: ["core-accounting"] },
        { id: "payroll", hours: 15, mandatory: false, selected: true, prerequisiteIds: ["hr-basics"] },
        { id: "hr-basics", hours: 5, mandatory: false, selected: false, prerequisiteIds: [] },
        { id: "audit", hours: 10, mandatory: true, selected: false, prerequisiteIds: [] },
      ],
    });
    expect(r.totalSelectedHours).toBe(45);
    expect(r.missingMandatoryIds).toEqual(["audit"]);
    expect(r.missingPrerequisiteIds).toEqual(["hr-basics"]);
    expect(r.overBudgetHours).toBe(5);
    expect(r.ready).toBe(false);
  });

  it("a complete selection inside budget is ready", () => {
    const r = customiseProgramme({
      hourBudget: 40,
      modules: [
        { id: "core-accounting", hours: 20, mandatory: true, selected: true, prerequisiteIds: [] },
        { id: "vat", hours: 10, mandatory: true, selected: true, prerequisiteIds: ["core-accounting"] },
      ],
    });
    expect(r.totalSelectedHours).toBe(30);
    expect(r.ready).toBe(true);
  });
});

describe("S10-06 institution dashboard weights by learners", () => {
  it("weighted mastery and completion, at-risk share, weakest cohort", () => {
    // 40 learners. Mastery (30x70 + 10x50)/40 = 65, not the naive 60.
    // Completion (30x60 + 10x40)/40 = 55. At risk 6+4 = 10/40 = 25%.
    const r = institutionDashboard([
      { id: "A", learners: 30, avgMasteryPct: 70, completionPct: 60, atRiskLearners: 6 },
      { id: "B", learners: 10, avgMasteryPct: 50, completionPct: 40, atRiskLearners: 4 },
    ]);
    expect(r.totalLearners).toBe(40);
    expect(r.weightedMasteryPct).toBe(65);
    expect(r.weightedCompletionPct).toBe(55);
    expect(r.atRiskSharePct).toBe(25);
    expect(r.weakestCohortId).toBe("B");
  });

  it("an empty dashboard reports nulls, never invented zeros", () => {
    const r = institutionDashboard([]);
    expect(r.totalLearners).toBe(0);
    expect(r.weightedMasteryPct).toBeNull();
    expect(r.weakestCohortId).toBeNull();
  });
});

describe("S10-07 impact report counts verified employment only", () => {
  it("graduation, verified employment, mastery gain and unit costs", () => {
    // 160/200 = 80% graduation; 96/160 = 60% verified employment, the 20
    // unverified claims excluded. Gain 78-35 = 43 points. Cost 4,800,000
    // cents: /160 = 30,000 per graduate, /96 = 50,000 per verified job.
    const r = impactReport({
      enrolled: 200,
      graduates: 160,
      employedVerified: 96,
      employedUnverified: 20,
      masteryBeforePct: 35,
      masteryAfterPct: 78,
      totalCostCents: 4_800_000,
    });
    expect(r.graduationRatePct).toBe(80);
    expect(r.verifiedEmploymentRatePct).toBe(60);
    expect(r.unverifiedEmploymentExcluded).toBe(20);
    expect(r.masteryGainPoints).toBe(43);
    expect(r.costPerGraduateCents).toBe(30_000);
    expect(r.costPerVerifiedEmployedCents).toBe(50_000);
  });
});

describe("S10-08 partnership management", () => {
  it("only signed, consented, unexpired partnerships are active", () => {
    // As of 2026-12-18: p1 active (100 committed, 80 used = 80%); p2
    // expired the day before; p3 unsigned; p4 without data consent.
    const r = assessPartnerships({
      asOf: "2026-12-18",
      partners: [
        { id: "p1", agreementSigned: true, expiresOn: "2027-06-30", dataSharingConsent: true, seatsCommitted: 100, seatsUsed: 80 },
        { id: "p2", agreementSigned: true, expiresOn: "2026-12-17", dataSharingConsent: true, seatsCommitted: 50, seatsUsed: 10 },
        { id: "p3", agreementSigned: false, expiresOn: "2027-06-30", dataSharingConsent: true, seatsCommitted: 30, seatsUsed: 0 },
        { id: "p4", agreementSigned: true, expiresOn: "2027-06-30", dataSharingConsent: false, seatsCommitted: 20, seatsUsed: 25 },
      ],
    });
    expect(r.activePartnerIds).toEqual(["p1"]);
    expect(r.inactiveReasonsByPartner.p2).toEqual(["expired"]);
    expect(r.inactiveReasonsByPartner.p3).toEqual(["unsigned"]);
    expect(r.inactiveReasonsByPartner.p4).toEqual(["no-consent"]);
    expect(r.activeSeatsCommitted).toBe(100);
    expect(r.seatUtilisationPct).toBe(80);
    expect(r.overUsedPartnerIds).toEqual([]);
  });
});

import { assessDemoSandbox, assessOfficialPitchPack, assessYouthProgramme } from "@/lib/institutional-portals";

describe("S10-09 isolated live demo sandbox", () => {
  it("seed-only labelled unexpired demo with verified reset is ready", () => {
    const r = assessDemoSandbox({
      asOf: "2026-12-18", expiresOn: "2026-12-31", labelledAsDemo: true,
      seedRecordCount: 12,
      records: [{ id: "d1", origin: "seed" }, { id: "d2", origin: "seed" }],
      attemptedWrites: [{ id: "w1", target: "demo" }],
      externalSends: 0, recordCountAfterReset: 12,
    });
    expect(r.blockers).toEqual([]);
    expect(r.resetVerified).toBe(true);
    expect(r.demoReady).toBe(true);
  });
  it("real record, production write, external send and expiry each block, named", () => {
    const r = assessDemoSandbox({
      asOf: "2027-01-05", expiresOn: "2026-12-31", labelledAsDemo: false,
      seedRecordCount: 12,
      records: [{ id: "d1", origin: "seed" }, { id: "u9", origin: "real" }],
      attemptedWrites: [{ id: "w2", target: "production" }],
      externalSends: 1, recordCountAfterReset: 13,
    });
    expect(r.realRecordIds).toEqual(["u9"]);
    expect(r.productionWriteIds).toEqual(["w2"]);
    expect(r.blockers).toEqual(["unlabelled", "expired", "real-records", "production-writes", "external-sends"]);
    expect(r.resetVerified).toBe(false);
    expect(r.demoReady).toBe(false);
  });
});

describe("S10-10 youth and graduate qualification programme", () => {
  it("capacity, eligibility, mandatory stages and verified employment only", () => {
    // Capacity 3: eligible y1,y2,y3 admitted, y4 waitlisted, x1 ineligible.
    // Qualified: y1 (all mandatory + assessment) and y3; y2 missed mandatory
    // "erp" so not qualified despite passing. Rate 2/3 = 66.67%.
    // Verified employment among qualified: y1 only = 1/2 = 50%.
    const r = assessYouthProgramme({
      capacity: 3,
      stages: [
        { id: "foundations", mandatory: true },
        { id: "erp", mandatory: true },
        { id: "elective", mandatory: false },
      ],
      participants: [
        { id: "y1", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp"], assessmentPassed: true, verifiedEmployment: true },
        { id: "y2", isGraduateOrYouth: true, completedStageIds: ["foundations", "elective"], assessmentPassed: true, verifiedEmployment: true },
        { id: "y3", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp", "elective"], assessmentPassed: true, verifiedEmployment: false },
        { id: "y4", isGraduateOrYouth: true, completedStageIds: ["foundations", "erp"], assessmentPassed: true, verifiedEmployment: true },
        { id: "x1", isGraduateOrYouth: false, completedStageIds: ["foundations", "erp"], assessmentPassed: true, verifiedEmployment: true },
      ],
    });
    expect(r.admittedIds).toEqual(["y1", "y2", "y3"]);
    expect(r.waitlistIds).toEqual(["y4"]);
    expect(r.ineligibleIds).toEqual(["x1"]);
    expect(r.qualifiedIds).toEqual(["y1", "y3"]);
    expect(r.qualificationRatePct).toBe(66.67);
    expect(r.verifiedEmploymentRatePct).toBe(50);
  });
});

describe("S10-11 official pitch pack gate", () => {
  it("missing, unsourced, stale and unsupported items block readiness", () => {
    // 5 of 7 sections present = 71.43%; impact unsourced; evidence updated
    // 2026-01-01 is >180 days before 2026-12-18 so stale; claim c2 has no
    // evidence. Subscriptions state declared, still not ready.
    const r = assessOfficialPitchPack({
      asOf: "2026-12-18", maxSectionAgeDays: 180,
      sections: [
        { id: "problem", updatedOn: "2026-12-01", hasSource: true },
        { id: "solution", updatedOn: "2026-12-01", hasSource: true },
        { id: "evidence", updatedOn: "2026-01-01", hasSource: true },
        { id: "impact", updatedOn: "2026-12-01", hasSource: false },
        { id: "legal-ip", updatedOn: "2026-12-01", hasSource: true },
      ],
      claims: [{ id: "c1", hasEvidence: true }, { id: "c2", hasEvidence: false }],
      subscriptionsStateDeclared: true,
    });
    expect(r.missingSectionIds).toEqual(["roadmap", "live-demo"]);
    expect(r.unsourcedSectionIds).toEqual(["impact"]);
    expect(r.staleSectionIds).toEqual(["evidence"]);
    expect(r.unsupportedClaimIds).toEqual(["c2"]);
    expect(r.completenessPct).toBe(71.43);
    expect(r.packReady).toBe(false);
  });
  it("complete sourced fresh pack with evidenced claims is ready", () => {
    const ids = ["problem", "solution", "evidence", "impact", "legal-ip", "roadmap", "live-demo"];
    const r = assessOfficialPitchPack({
      asOf: "2026-12-18", maxSectionAgeDays: 180,
      sections: ids.map((id) => ({ id, updatedOn: "2026-12-10", hasSource: true })),
      claims: [{ id: "c1", hasEvidence: true }],
      subscriptionsStateDeclared: true,
    });
    expect(r.completenessPct).toBe(100);
    expect(r.packReady).toBe(true);
  });
});
