import { describe, expect, it } from "vitest";
import {
  assessApprovalChain,
  assessPromotionReadiness,
  assessTeamSimulation,
  simulateDecisionImpact,
} from "@/lib/virtual-workplace";

// Hand-computed oracles for IR-01 ECS-S05-08/10/11/12. Expected figures are
// worked by hand in the comments, never copied from the implementation.

describe("approval cycle and authority limits (S05-08)", () => {
  it("requires manager, finance and CFO for 75,000 and approves a clean chain", () => {
    // Limits: manager 10,000; finance 50,000; CFO 250,000. 75,000 exceeds
    // the finance limit, so the chain runs manager -> finance -> CFO.
    const r = assessApprovalChain({
      amount: 75_000,
      requesterId: "learner",
      steps: [
        { role: "manager", approverId: "m1", decision: "approved" },
        { role: "finance", approverId: "f1", decision: "approved" },
        { role: "cfo", approverId: "c1", decision: "approved" },
      ],
    });
    expect(r.requiredRoles).toEqual(["manager", "finance", "cfo"]);
    expect(r.status).toBe("approved");
    expect(r.violations).toEqual([]);
    expect(r.nextRole).toBeNull();
  });

  it("reports the next awaited role while the chain is pending", () => {
    // 30,000 needs manager then finance; only the manager has approved.
    const r = assessApprovalChain({
      amount: 30_000,
      requesterId: "learner",
      steps: [{ role: "manager", approverId: "m1", decision: "approved" }],
    });
    expect(r.requiredRoles).toEqual(["manager", "finance"]);
    expect(r.status).toBe("pending");
    expect(r.nextRole).toBe("finance");
  });

  it("ends as rejected on a valid rejection", () => {
    const r = assessApprovalChain({
      amount: 30_000,
      requesterId: "learner",
      steps: [
        { role: "manager", approverId: "m1", decision: "approved" },
        { role: "finance", approverId: "f1", decision: "rejected" },
      ],
    });
    expect(r.status).toBe("rejected");
    expect(r.nextRole).toBeNull();
  });

  it("invalidates self-approval and duplicate approvers (segregation of duties)", () => {
    // 8,000 fits the manager limit alone, but the requester approved it.
    const self = assessApprovalChain({
      amount: 8_000,
      requesterId: "learner",
      steps: [{ role: "manager", approverId: "learner", decision: "approved" }],
    });
    expect(self.requiredRoles).toEqual(["manager"]);
    expect(self.status).toBe("invalid");
    expect(self.violations).toContain("self-approval:manager");

    // One person acting as both manager and finance is not two approvals.
    const dup = assessApprovalChain({
      amount: 30_000,
      requesterId: "learner",
      steps: [
        { role: "manager", approverId: "same-person", decision: "approved" },
        { role: "finance", approverId: "same-person", decision: "approved" },
      ],
    });
    expect(dup.status).toBe("invalid");
    expect(dup.violations).toContain("duplicate-approver:same-person");
  });

  it("refuses a non-positive amount instead of repairing it", () => {
    expect(() =>
      assessApprovalChain({ amount: 0, requesterId: "learner", steps: [] }),
    ).toThrow(/amount/);
  });
});

describe("decision impact on company results (S05-10)", () => {
  it("compounds staggered decisions through profit and cash", () => {
    // Baseline 2,000/month for 6 months = 12,000.
    // Hire from month 2: -1,500/month, one-off -6,000 in month 2.
    // Price rise from month 4: +4,000/month.
    // Monthly profit: 2,000 / 500 / 500 / 4,500 / 4,500 / 4,500 = 16,500.
    // Cash from 20,000: 22,000 / 16,500 / 17,000 / 21,500 / 26,000 / 30,500.
    const r = simulateDecisionImpact({
      openingCash: 20_000,
      baselineMonthlyProfit: 2_000,
      months: 6,
      decisions: [
        { name: "hire", startMonth: 2, monthlyProfitDelta: -1_500, oneOffCashDelta: -6_000 },
        { name: "price-rise", startMonth: 4, monthlyProfitDelta: 4_000 },
      ],
    });
    expect(r.baselineProfitCents).toBe(1_200_000);
    expect(r.projectedProfitCents).toBe(1_650_000);
    expect(r.incrementalProfitCents).toBe(450_000);
    expect(r.endingCashCents).toBe(3_050_000);
    expect(r.minimumCashCents).toBe(1_650_000);
    expect(r.minimumCashMonth).toBe(2);
    expect(r.cashBreach).toBe(false);
    expect(r.verdict).toBe("improves-results");
  });

  it("names a mid-horizon cash breach even when profit is unchanged", () => {
    // Opening 5,000, profit 1,000/month, one-off -9,000 in month 1:
    // cash -3,000 / -2,000 / -1,000. Profit effect is zero, cash breaches.
    const r = simulateDecisionImpact({
      openingCash: 5_000,
      baselineMonthlyProfit: 1_000,
      months: 3,
      decisions: [
        { name: "equipment", startMonth: 1, monthlyProfitDelta: 0, oneOffCashDelta: -9_000 },
      ],
    });
    expect(r.incrementalProfitCents).toBe(0);
    expect(r.verdict).toBe("no-change");
    expect(r.minimumCashCents).toBe(-300_000);
    expect(r.minimumCashMonth).toBe(1);
    expect(r.cashBreach).toBe(true);
    expect(r.endingCashCents).toBe(-100_000);
  });

  it("refuses a decision starting outside the horizon", () => {
    expect(() =>
      simulateDecisionImpact({
        openingCash: 0,
        baselineMonthlyProfit: 0,
        months: 3,
        decisions: [{ name: "late", startMonth: 4, monthlyProfitDelta: 100 }],
      }),
    ).toThrow(/startMonth/);
  });
});

describe("promotion readiness (S05-11)", () => {
  const base = {
    competencies: [
      { name: "accounting", score: 85, required: 80 },
      { name: "excel", score: 70, required: 75 },
      { name: "leadership", score: 60, required: 60 },
    ],
    tenureMonths: 14,
    requiredTenureMonths: 12,
    performanceRating: 4,
    requiredPerformanceRating: 3.5,
    openDisciplinaryCase: false,
  };

  it("gates eligibility on every competency, not the average", () => {
    // Readiness capped at requirements: (80+70+60)/(80+75+60) = 210/215
    // = 97.67%, yet Excel below its threshold blocks promotion.
    const r = assessPromotionReadiness(base);
    expect(r.readinessPct).toBe(97.67);
    expect(r.eligible).toBe(false);
    expect(r.gaps).toEqual(["competency:excel"]);
  });

  it("is eligible only when all gates pass, and discipline blocks alone", () => {
    const ready = assessPromotionReadiness({
      ...base,
      competencies: base.competencies.map((c) =>
        c.name === "excel" ? { ...c, score: 80 } : c,
      ),
    });
    expect(ready.eligible).toBe(true);
    expect(ready.gaps).toEqual([]);
    expect(ready.readinessPct).toBe(100);

    const blocked = assessPromotionReadiness({
      ...base,
      competencies: base.competencies.map((c) =>
        c.name === "excel" ? { ...c, score: 80 } : c,
      ),
      openDisciplinaryCase: true,
    });
    expect(blocked.eligible).toBe(false);
    expect(blocked.gaps).toEqual(["open-disciplinary-case"]);
  });
});

describe("team simulation (S05-12)", () => {
  it("names overload, uncovered skills and key-person risk", () => {
    // Capacity 40+40+20 = 100; assigned 45+30+20 = 95 (95% utilisation).
    // A is overloaded by 5 undeliverable hours. Audit is uncovered;
    // payroll and Excel each have a single holder.
    const r = assessTeamSimulation({
      members: [
        { id: "a", capacityHours: 40, assignedHours: 45, skills: ["vat", "payroll"] },
        { id: "b", capacityHours: 40, assignedHours: 30, skills: ["vat"] },
        { id: "c", capacityHours: 20, assignedHours: 20, skills: ["excel"] },
      ],
      requiredSkills: ["vat", "payroll", "excel", "audit"],
    });
    expect(r.totalCapacityHours).toBe(100);
    expect(r.totalAssignedHours).toBe(95);
    expect(r.utilisationPct).toBe(95);
    expect(r.overloadedMemberIds).toEqual(["a"]);
    expect(r.undeliverableHours).toBe(5);
    expect(r.uncoveredSkills).toEqual(["audit"]);
    expect(r.singleHolderSkills).toEqual(["payroll", "excel"]);
    expect(r.feasible).toBe(false);
  });

  it("is feasible when capacity and coverage hold, still naming single holders", () => {
    const r = assessTeamSimulation({
      members: [
        { id: "a", capacityHours: 40, assignedHours: 35, skills: ["vat", "payroll"] },
        { id: "b", capacityHours: 40, assignedHours: 35, skills: ["vat", "excel"] },
      ],
      requiredSkills: ["vat", "payroll", "excel"],
    });
    expect(r.feasible).toBe(true);
    expect(r.uncoveredSkills).toEqual([]);
    expect(r.singleHolderSkills).toEqual(["payroll", "excel"]);
    expect(r.utilisationPct).toBe(87.5);
  });
});
