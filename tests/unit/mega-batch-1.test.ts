import { describe, expect, it } from "vitest";
import { assessAiSystem, assessEmailOps, assessPlatform, assessProactiveAssignments, assessSecurity, assessVoiceCall, assessWorkshop, gradeStandardsCase, verifyCertificate } from "@/lib/mega-batch-1";

describe("mega batch 1", () => {
  it("platform names every gap, never ready by assertion", () => {
    const r = assessPlatform({ independentHost: false, envs: ["development", "production"], backupAgeHours: 30, restoreDrillPassed: false, healthChecks: [{ name: "api", ok: true, latencyMs: 100 }, { name: "db", ok: false, latencyMs: 300 }] });
    expect(r.missingEnvs).toEqual(["testing"]); expect(r.avgLatencyMs).toBe(200); expect(r.healthPct).toBe(50);
    expect(r.gaps).toContain("restore-drill"); expect(r.ready).toBe(false);
  });
  it("security blocks isolation, extraction, attachments and broken audit chain", () => {
    const r = assessSecurity({ codeObfuscated: true, secretsEncrypted: true, secretAgeDays: 10, promptLeakBlocked: true, crossTenantAttempts: 4, crossTenantBlocked: 4, requestsPerMinute: 500, rateLimit: 120, attachments: [{ name: "a.pdf", scanClean: true, sizeMb: 2 }, { name: "b.exe", scanClean: false, sizeMb: 40 }], auditEvents: [{ id: "1", prev: "0", hash: "h1" }, { id: "2", prev: "x", hash: "h2" }] });
    expect(r.isolationPct).toBe(100); expect(r.chainBrokenAt).toBe("2");
    expect(r.gaps).toEqual(expect.arrayContaining(["bulk-extraction", "oversized:b.exe", "unscanned:b.exe", "audit-chain:2"]));
  });
  it("AI picks cheapest healthy provider and gates memory, citations, budget", () => {
    const r = assessAiSystem({ providers: [{ name: "paid", healthy: true, costPerCall: 5 }, { name: "free", healthy: true, costPerCall: 0 }, { name: "down", healthy: false, costPerCall: 0 }], steps: [{ id: "plan", dependsOn: [], costCredits: 2 }, { id: "act", dependsOn: ["plan"], costCredits: 3 }], budgetCredits: 10, userMemoryItems: 7, institutionMemoryItems: 3, institutionId: "i1", memoryInstitutionId: "i1", citations: [{ source: "FTA", official: true }], proactiveTriggers: ["deadline"], voiceLanguages: ["ar", "en"] });
    expect(r.selectedProvider).toBe("free"); expect(r.totalCostCredits).toBe(5); expect(r.ready).toBe(true);
  });
  it("IPSAS accrual surplus and critical-item gate", () => {
    const r = gradeStandardsCase({ framework: "IPSAS", cashRevenue: 1000, receivables: 200, payables: 150, depreciation: 50, answers: [1, 2, 3], key: [1, 2, 9], criticalIndex: 2 });
    expect(r.accrualSurplus).toBe(1000); expect(r.scorePct).toBe(66.67); expect(r.passed).toBe(false);
  });
  it("assignments, email, voice gate, workshop, certificate", () => {
    expect(assessProactiveAssignments({ today: 10, tasks: [{ id: "a", dueDay: 9, done: false, escalated: false }, { id: "b", dueDay: 8, done: true, escalated: false }] }).escalationNeededIds).toEqual(["a"]);
    expect(assessEmailOps({ messages: [{ id: "1", direction: "in", replied: false, spam: false }, { id: "2", direction: "in", replied: false, spam: true }] }).unrepliedIds).toEqual(["1"]);
    expect(assessVoiceCall({ telephonyProvider: false, consent: true, recordingNotice: true, languages: ["ar", "en"] }).liveCallClaimed).toBe(false);
    expect(assessWorkshop({ capacity: 2, participants: [{ id: "a", contributions: 3 }, { id: "b", contributions: 0 }, { id: "c", contributions: 1 }], agentRoles: ["facilitator"] }).waitlistIds).toEqual(["c"]);
    const cert = verifyCertificate({ code: "X", expectedCode: "X", holder: "A", expiresDay: 20, today: 10, revoked: false, competencies: [{ name: "VAT", score: 90 }, { name: "Audit", score: 50 }] });
    expect(cert.valid).toBe(true); expect(cert.avgCompetency).toBe(70); expect(cert.weakCompetencies).toEqual(["Audit"]);
  });
});
