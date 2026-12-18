import { describe, expect, it } from "vitest";
import { assessAuditInvestigation, assessCommandCenter, assessDecisionLab, assessDemoAndYouth, assessFreelance, assessGrowth, assessNegotiation, assessPersonalAssistant, assessTournament, simulateDigitalTwin } from "@/lib/mega-batch-2";

describe("mega batch 2", () => {
  it("demo, youth and official pack gates", () => {
    const r = assessDemoAndYouth({ demoDataIsolated: true, demoResettable: true, youth: [{ id: "a", age: 22, mastery: 80 }, { id: "b", age: 40, mastery: 90 }, { id: "c", age: 25, mastery: 60 }], officialPack: { sections: ["vision", "evidence", "pricing", "security", "roadmap"], evidenceLinks: 3, legalReviewed: false } });
    expect(r.eligibleIds).toEqual(["a", "c"]); expect(r.avgMastery).toBe(70); expect(r.gaps).toEqual(["legal-review"]); expect(r.ready).toBe(false);
  });
  it("growth keeps payment honest and rejects self-referrals", () => {
    const r = assessGrowth({ freeFeatures: 8, totalFeatures: 10, plans: [{ name: "pro", price: 19 }], paymentEnabled: false, legalEntity: false, seo: { title: true, description: true, canonical: true, hreflang: true }, referrals: [{ id: "r1", selfReferral: false, verified: true }, { id: "r2", selfReferral: true, verified: true }], funnel: { visits: 1000, signups: 100, activated: 60 }, mobile: { tapTargetPx: 48, horizontalScroll: false }, i18n: { arKeys: 100, enKeys: 100 }, brandAssets: ["logo"], notifications: { sent: 200, opened: 50 } });
    expect(r.freeSharePct).toBe(80); expect(r.validReferralIds).toEqual(["r1"]); expect(r.signupPct).toBe(10); expect(r.activationPct).toBe(60); expect(r.notificationOpenPct).toBe(25); expect(r.gaps).toEqual([]);
  });
  it("command center, twin crisis, tournament", () => {
    expect(assessCommandCenter({ modules: [{ name: "erp", health: 90, alerts: 1 }, { name: "ai", health: 50, alerts: 3 }] })).toMatchObject({ avgHealth: 70, weakest: "ai", totalAlerts: 4, criticalModules: ["ai"] });
    const twin = simulateDigitalTwin({ cash: 12000, monthlyRevenue: 10000, monthlyCost: 9000, revenueShockPct: 50, months: 3 });
    expect(twin.shockedRevenue).toBe(5000); expect(twin.monthlyNet).toBe(-4000); expect(twin.endCash).toBe(0); expect(twin.runwayMonths).toBe(3);
    expect(assessTournament({ entrants: [{ id: "a", score: 90, minutes: 30 }, { id: "b", score: 90, minutes: 20 }, { id: "c", score: 70, minutes: 10 }] }).winnerId).toBe("b");
  });
  it("freelance, negotiation, audit, decision lab", () => {
    expect(assessFreelance({ ratePerHour: 50, billableHours: 80, expenses: 500, taxPct: 10, clientConcentrationPct: 60 })).toEqual({ gross: 4000, net: 3150, concentrationRisk: true });
    expect(assessNegotiation({ ourFloor: 800, theirCeiling: 1200, ourAsk: 1100, theirOffer: 900, walkAway: false }).midpoint).toBe(1000);
    expect(assessAuditInvestigation({ materiality: 1000, entries: [{ id: "1", amount: 5000, approved: false, weekend: false }, { id: "2", amount: 5000, approved: true, weekend: false }, { id: "3", amount: 100, approved: false, weekend: true }] }).flaggedIds).toEqual(["1"]);
    expect(assessDecisionLab({ options: [{ name: "a", upside: 100, downside: 50, probability: 0.8 }, { name: "b", upside: 200, downside: 200, probability: 0.5 }] }).best).toBe("a");
  });
  it("personal assistant, readiness, skill gaps, content gate", () => {
    const r = assessPersonalAssistant({ tasks: [{ id: "t1", priority: 5, minutes: 30 }, { id: "t2", priority: 9, minutes: 45 }, { id: "t3", priority: 1, minutes: 60 }], availableMinutes: 75, scenarioStore: [{ id: "s1", price: 0, published: true }], skills: [{ name: "VAT", current: 80, target: 100, weight: 2 }, { name: "Excel", current: 50, target: 50, weight: 1 }], contentDrafts: [{ id: "d1", reviewed: true, sources: 2 }, { id: "d2", reviewed: false, sources: 5 }] });
    expect(r.plannedIds).toEqual(["t2", "t1"]); expect(r.readinessIndex).toBe(86.67); expect(r.skillGaps[0].name).toBe("VAT"); expect(r.publishableContentIds).toEqual(["d1"]);
  });
});
