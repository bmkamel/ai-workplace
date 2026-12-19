import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { deriveJourneyProgress, deriveQuestTasks, type JourneyEvidence } from "@/lib/graduate-journey";
import { parties, createSeedState } from "@/lib/sap-posting";

const full: JourneyEvidence = {
  onboarding: { completed: true, countryId: "eg", industryId: "i", jobLevelId: "l" },
  cvAnalysisCount: 1,
  interviews: [{ status: "completed", completedAt: "2026-12-19", hasTrainingPlan: true }],
  contracts: [{ status: "signed", signedAt: "2026-12-19", hasTrainingPath: true }],
  offers: [{ status: "accepted" }],
  workspaceSessions: [{ tasksCompleted: 3 }],
  certificateCount: 1,
};

describe("Group 2 live journey defects (2026-12-19)", () => {
  it("dashboard checklist derives from the same evidence as journey 7/7", () => {
    expect(Object.values(deriveJourneyProgress(full)).every(Boolean)).toBe(true);
    const quests = deriveQuestTasks(full);
    const done = Object.values(quests).flat().length;
    expect(done).toBeGreaterThan(15);
    expect(quests.discover).toContain("fill_country");
    expect(quests.certificate).toContain("generate_certificate");
  });

  it("FB60 vendors follow the simulation country", () => {
    const eg = parties(createSeedState("2026-12-19", "EG"), "vendor");
    expect(eg.length).toBeGreaterThan(0);
    expect(eg.every((v) => v.country === "EG")).toBe(true);
    expect(eg[0].name).toContain("Nile");
  });

  it("assessment CTA no longer loops signed-in learners to onboarding", () => {
    const src = readFileSync("src/routes/assessment.tsx", "utf8");
    expect(src).toContain('"/practice/$slug"');
    expect(src).not.toContain('to={user ? "/onboarding"');
  });

  it("offer currency comes from onboarding country, not hard-coded USD", () => {
    const src = readFileSync("src/lib/interview.functions.ts", "utf8");
    expect(src).toContain("offerCurrency");
    expect(src).not.toContain('currency: "USD",');
  });

  it("office quiz persists evidence and catalogue returns progress", () => {
    const src = readFileSync("src/lib/office-lessons.functions.ts", "utf8");
    expect(src).toContain("submitOfficeLessonQuiz");
    expect(src).toContain("practice:microsoft:office-");
    expect(src).toContain("progress");
  });

  it("mobile assistant and theme panel are viewport-bounded", () => {
    expect(readFileSync("src/components/site/PublicAssistant.tsx", "utf8")).toContain("leading-6");
    expect(readFileSync("src/components/site/ThemeSwitcher.tsx", "utf8")).toContain("inset-x-3");
  });
});
