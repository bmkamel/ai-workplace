import { describe, expect, it } from "vitest";
import {
  assessAcademyCatalogue,
  assessInCompanyTraining,
  assessMultimodalLesson,
  gradeAcademyUnit,
} from "@/lib/academy-curriculum";

// Hand-computed oracles for IR-01 ECS-S07-02/03/05/07/08/10/11. Every
// expected figure below is worked by hand in the comment, never copied
// from output.

describe("S07-02/03/05/07/08 academy catalogue", () => {
  it("five academies, twenty units, every unit keyed with a critical item", () => {
    const r = assessAcademyCatalogue();
    // 5 academies x 4 units = 20 units; 2 graded items per unit = 40 items,
    // one critical per unit = 20. Videos are honestly planned, not published.
    expect(r.academyCount).toBe(5);
    expect(r.unitCount).toBe(20);
    expect(r.gradedItemCount).toBe(40);
    expect(r.criticalItemCount).toBe(20);
    expect(r.unitsWithVerifiedKeys).toBe(20);
    expect(r.unitsWithPlannedVideo).toBe(20);
    expect(r.gaps).toEqual([]);
    expect(r.completenessPct).toBe(100);
  });
});

describe("S07 graded unit attempts against verified keys", () => {
  it("passes only with prerequisites, the pass line and critical items", () => {
    // Zero-to-pro closing: net income 800,000-650,000 = 150,000 (critical,
    // weight 3); retained 100,000+150,000-20,000 = 230,000 (weight 2).
    const r = gradeAcademyUnit({
      academyId: "zero-to-pro",
      unitId: "closing",
      passedUnitIds: ["equation", "journals", "trial-balance"],
      answers: { "net-income": 150000, "retained-after": 230000 },
    });
    expect(r.scorePct).toBe(100);
    expect(r.passed).toBe(true);
  });

  it("a blocked prerequisite is never credited, even at 100%", () => {
    // UAE corporate tax: (500,000-375,000) x 9% = 11,250 (critical);
    // 300,000 is inside the zero band = 0. Both correct, but the Egypt VAT
    // prerequisite has not been passed, so the unit cannot pass.
    const r = gradeAcademyUnit({
      academyId: "audit-tax",
      unitId: "uae-corporate-tax",
      passedUnitIds: ["materiality"],
      answers: { ct: 11250, "ct-below": 0 },
    });
    expect(r.scorePct).toBe(100);
    expect(r.blockedByPrerequisiteIds).toEqual(["egypt-vat"]);
    expect(r.passed).toBe(false);
  });

  it("a failed critical item blocks passing; a partial score is exact", () => {
    // Critical CT answered 9,000 (wrong), zero-band item correct:
    // earned weight 2 of 5 = 40%, critical failure named.
    const r = gradeAcademyUnit({
      academyId: "audit-tax",
      unitId: "uae-corporate-tax",
      passedUnitIds: ["materiality", "egypt-vat"],
      answers: { ct: 9000, "ct-below": 0 },
    });
    expect(r.scorePct).toBe(40);
    expect(r.failedCriticalItemIds).toEqual(["ct"]);
    expect(r.passed).toBe(false);
    // Critical correct, supporting item wrong: 3 of 5 = 60%, below the
    // 70% pass line, so still not passed.
    const partial = gradeAcademyUnit({
      academyId: "audit-tax",
      unitId: "uae-corporate-tax",
      passedUnitIds: ["materiality", "egypt-vat"],
      answers: { ct: 11250, "ct-below": 500 },
    });
    expect(partial.scorePct).toBe(60);
    expect(partial.failedCriticalItemIds).toEqual([]);
    expect(partial.passed).toBe(false);
  });

  it("procurement keys: EOQ 500 and days in inventory 60.83", () => {
    // EOQ = sqrt(2 x 10,000 x 50 / 4) = sqrt(250,000) = 500 (critical);
    // orders per year 10,000 / 500 = 20.
    const eoq = gradeAcademyUnit({
      academyId: "procurement-operations",
      unitId: "eoq",
      passedUnitIds: [],
      answers: { "eoq-qty": 500, orders: 20 },
    });
    expect(eoq.passed).toBe(true);
    // Turnover 900,000 / 150,000 = 6 (critical); days 365 / 6 = 60.83.
    const inv = gradeAcademyUnit({
      academyId: "procurement-operations",
      unitId: "inventory-turnover",
      passedUnitIds: ["eoq", "reorder", "three-way-match"],
      answers: { turnover: 6, days: 60.83 },
    });
    expect(inv.scorePct).toBe(100);
    expect(inv.passed).toBe(true);
  });

  it("rejects unknown academies and units instead of guessing", () => {
    expect(() =>
      gradeAcademyUnit({ academyId: "nope", unitId: "x", passedUnitIds: [], answers: {} }),
    ).toThrow();
    expect(() =>
      gradeAcademyUnit({ academyId: "zero-to-pro", unitId: "nope", passedUnitIds: [], answers: {} }),
    ).toThrow();
  });
});

describe("S07-10 multimodal lesson gate", () => {
  const complete = {
    voice: { narrationRecorded: true, transcriptAr: true, transcriptEn: true },
    text: { lessonAr: true, lessonEn: true, workedExample: true },
    visual: { diagramPresent: true, altTextAr: true, altTextEn: true, captions: true },
    videoState: "planned" as const,
  };

  it("missing captions and English alt text: 80%, visual not delivered", () => {
    // 8 of 10 checks pass = 80%; the visual channel is incomplete, so the
    // lesson is not publishable and the planned video stays planned.
    const r = assessMultimodalLesson({
      ...complete,
      visual: { diagramPresent: true, altTextAr: true, altTextEn: false, captions: false },
    });
    expect(r.completenessPct).toBe(80);
    expect(r.deliveredChannels).toEqual(["voice", "text"]);
    expect(r.missingChannels).toEqual(["visual"]);
    expect(r.gaps).toEqual(["visual-alt-text-en", "visual-captions"]);
    expect(r.publishable).toBe(false);
    expect(r.videoState).toBe("planned");
  });

  it("complete channels publish as a lesson; video still honestly planned", () => {
    const r = assessMultimodalLesson(complete);
    expect(r.completenessPct).toBe(100);
    expect(r.deliveredChannels).toEqual(["voice", "text", "visual"]);
    expect(r.publishable).toBe(true);
    expect(r.videoState).toBe("planned");
  });
});

describe("S07-11 in-company training", () => {
  it("only mentor-signed rotations with passed critical tasks count", () => {
    // Accounting 40h signed and passed counts. Payroll 30h has no named
    // mentor, so it never counts. Procurement 30h is signed at score 90
    // but its critical task failed, so it does not count either:
    // signed 40 of 100 hours = 40%, not completed.
    const r = assessInCompanyTraining({
      rotations: [
        { id: "accounting", departmentId: "finance", hours: 40, mentorName: "أستاذة سارة", mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 85 },
        { id: "payroll", departmentId: "hr", hours: 30, mentorName: null, mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 80 },
        { id: "procurement", departmentId: "operations", hours: 30, mentorName: "أستاذ عمر", mentorSignedOff: true, criticalTaskPassed: false, assessedScorePct: 90 },
      ],
    });
    expect(r.signedRotationIds).toEqual(["accounting"]);
    expect(r.unsignedRotationIds).toEqual(["payroll", "procurement"]);
    expect(r.failedCriticalRotationIds).toEqual(["procurement"]);
    expect(r.signedHours).toBe(40);
    expect(r.totalHours).toBe(100);
    expect(r.completionPct).toBe(40);
    expect(r.completed).toBe(false);
  });

  it("completes only when every rotation is signed and passed", () => {
    const r = assessInCompanyTraining({
      rotations: [
        { id: "accounting", departmentId: "finance", hours: 40, mentorName: "أستاذة سارة", mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 85 },
        { id: "payroll", departmentId: "hr", hours: 30, mentorName: "أستاذ عمر", mentorSignedOff: true, criticalTaskPassed: true, assessedScorePct: 75 },
      ],
    });
    expect(r.completionPct).toBe(100);
    expect(r.completed).toBe(true);
    expect(() => assessInCompanyTraining({ rotations: [] })).toThrow();
  });
});
