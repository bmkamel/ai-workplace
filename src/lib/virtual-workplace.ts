// Virtual-workplace simulation engines (IR-01 ECS-S05-08/10/11/12).
//
// Pure, deterministic training simulations: an approval chain with
// segregation of duties, the combined effect of several learner decisions
// on company results, promotion readiness against stated gates, and team
// capacity/skill coverage. Nothing here persists, posts to a ledger, or
// grants a real approval, promotion, or credential; the /tools card labels
// it as a simulation. Money is integer cents; invalid input is refused
// with a named reason, never silently repaired.

const cents = (n: number) => Math.round(n * 100);
const pct2 = (n: number) => Math.round(n * 100) / 100;

function requireFinite(name: string, value: number) {
  if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number`);
}

// --- S05-08: approval cycle and authority limits ---------------------------

export type ApproverRole = "manager" | "finance" | "cfo" | "ceo";

/** Authority ceiling per role, in currency units. CEO is uncapped. */
export const APPROVAL_LIMITS: Record<ApproverRole, number> = {
  manager: 10_000,
  finance: 50_000,
  cfo: 250_000,
  ceo: Number.POSITIVE_INFINITY,
};

const ROLE_ORDER: ApproverRole[] = ["manager", "finance", "cfo", "ceo"];

export interface ApprovalStep {
  role: ApproverRole;
  approverId: string;
  decision: "approved" | "rejected";
}

export interface ApprovalChainResult {
  /** Roles that must approve, in order, for this amount. */
  requiredRoles: ApproverRole[];
  status: "approved" | "pending" | "rejected" | "invalid";
  /** Named control breaches; empty when the chain is clean. */
  violations: string[];
  /** Next role still awaited, or null when decided/invalid. */
  nextRole: ApproverRole | null;
}

/**
 * Required chain: every role up to and including the first whose limit
 * covers the amount. Segregation of duties: the requester can never
 * approve, no person may approve twice, and steps must follow role order.
 * A rejection by a valid step ends the chain as rejected; any breach
 * makes the whole chain invalid rather than partially credited.
 */
export function assessApprovalChain(input: {
  amount: number;
  requesterId: string;
  steps: ApprovalStep[];
}): ApprovalChainResult {
  requireFinite("amount", input.amount);
  if (input.amount <= 0) throw new Error("amount must be positive");
  if (!input.requesterId.trim()) throw new Error("requesterId is required");

  const finalIndex = ROLE_ORDER.findIndex((r) => input.amount <= APPROVAL_LIMITS[r]);
  const requiredRoles = ROLE_ORDER.slice(0, finalIndex + 1);

  const violations: string[] = [];
  const seenApprovers = new Set<string>();
  let rejected = false;

  input.steps.forEach((step, i) => {
    if (rejected) violations.push(`step-after-rejection:${step.role}`);
    if (step.role !== requiredRoles[i]) {
      violations.push(`out-of-order:${step.role}-at-position-${i + 1}`);
    }
    if (step.approverId === input.requesterId) {
      violations.push(`self-approval:${step.role}`);
    }
    if (seenApprovers.has(step.approverId)) {
      violations.push(`duplicate-approver:${step.approverId}`);
    }
    seenApprovers.add(step.approverId);
    if (step.decision === "rejected" && step.role === requiredRoles[i]) {
      rejected = true;
    }
  });
  if (input.steps.length > requiredRoles.length) {
    violations.push("extra-steps-beyond-required-chain");
  }

  if (violations.length > 0) {
    return { requiredRoles, status: "invalid", violations, nextRole: null };
  }
  if (rejected) {
    return { requiredRoles, status: "rejected", violations, nextRole: null };
  }
  if (input.steps.length === requiredRoles.length) {
    return { requiredRoles, status: "approved", violations, nextRole: null };
  }
  return {
    requiredRoles,
    status: "pending",
    violations,
    nextRole: requiredRoles[input.steps.length],
  };
}

// --- S05-10: combined effect of learner decisions on company results -----

export interface CompanyDecision {
  name: string;
  /** 1-based month the decision starts to take effect. */
  startMonth: number;
  /** Recurring monthly profit effect from startMonth onward. */
  monthlyProfitDelta: number;
  /** One-off cash effect in startMonth (e.g. equipment purchase). */
  oneOffCashDelta?: number;
}

export interface DecisionImpactResult {
  baselineProfitCents: number;
  projectedProfitCents: number;
  incrementalProfitCents: number;
  endingCashCents: number;
  /** Lowest month-end cash balance and the month it occurs. */
  minimumCashCents: number;
  minimumCashMonth: number;
  /** True when cash goes negative in any month, even if it recovers. */
  cashBreach: boolean;
  verdict: "improves-results" | "worsens-results" | "no-change";
}

/**
 * Several decisions compound over the horizon: recurring deltas apply from
 * their start month, one-off cash lands once. A decision set that raises
 * total profit but breaches cash mid-horizon is named as a breach, not
 * hidden behind the ending balance.
 */
export function simulateDecisionImpact(input: {
  openingCash: number;
  baselineMonthlyProfit: number;
  months: number;
  decisions: CompanyDecision[];
}): DecisionImpactResult {
  requireFinite("openingCash", input.openingCash);
  requireFinite("baselineMonthlyProfit", input.baselineMonthlyProfit);
  if (!Number.isInteger(input.months) || input.months < 1 || input.months > 60) {
    throw new Error("months must be an integer between 1 and 60");
  }
  for (const d of input.decisions) {
    if (!d.name.trim()) throw new Error("decision name is required");
    if (!Number.isInteger(d.startMonth) || d.startMonth < 1 || d.startMonth > input.months) {
      throw new Error(`decision ${d.name} startMonth must be within the horizon`);
    }
    requireFinite(`decision ${d.name} monthlyProfitDelta`, d.monthlyProfitDelta);
    if (d.oneOffCashDelta !== undefined) {
      requireFinite(`decision ${d.name} oneOffCashDelta`, d.oneOffCashDelta);
    }
  }

  let cashCents = cents(input.openingCash);
  let projectedProfitCents = 0;
  let minimumCashCents = Number.POSITIVE_INFINITY;
  let minimumCashMonth = 0;

  for (let month = 1; month <= input.months; month += 1) {
    let monthProfit = input.baselineMonthlyProfit;
    let monthCash = 0;
    for (const d of input.decisions) {
      if (month >= d.startMonth) monthProfit += d.monthlyProfitDelta;
      if (month === d.startMonth) monthCash += d.oneOffCashDelta ?? 0;
    }
    projectedProfitCents += cents(monthProfit);
    cashCents += cents(monthProfit) + cents(monthCash);
    if (cashCents < minimumCashCents) {
      minimumCashCents = cashCents;
      minimumCashMonth = month;
    }
  }

  const baselineProfitCents = cents(input.baselineMonthlyProfit) * input.months;
  const incrementalProfitCents = projectedProfitCents - baselineProfitCents;
  return {
    baselineProfitCents,
    projectedProfitCents,
    incrementalProfitCents,
    endingCashCents: cashCents,
    minimumCashCents,
    minimumCashMonth,
    cashBreach: minimumCashCents < 0,
    verdict:
      incrementalProfitCents > 0
        ? "improves-results"
        : incrementalProfitCents < 0
          ? "worsens-results"
          : "no-change",
  };
}

// --- S05-11: promotion and professional-responsibility readiness ----------

export interface PromotionResult {
  eligible: boolean;
  /** Weighted readiness 0-100; gates below still decide eligibility. */
  readinessPct: number;
  /** Named unmet gates; empty only when eligible. */
  gaps: string[];
}

/**
 * Eligibility is gated, not averaged away: every competency must meet its
 * target-role threshold, tenure and performance gates must pass, and an
 * open disciplinary case blocks promotion however high the scores are.
 */
export function assessPromotionReadiness(input: {
  competencies: { name: string; score: number; required: number }[];
  tenureMonths: number;
  requiredTenureMonths: number;
  performanceRating: number; // 1-5
  requiredPerformanceRating: number; // 1-5
  openDisciplinaryCase: boolean;
}): PromotionResult {
  if (input.competencies.length === 0) throw new Error("competencies are required");
  for (const c of input.competencies) {
    if (c.score < 0 || c.score > 100 || c.required < 0 || c.required > 100) {
      throw new Error(`competency ${c.name} scores must be between 0 and 100`);
    }
  }
  if (input.tenureMonths < 0 || input.requiredTenureMonths < 0) {
    throw new Error("tenure months cannot be negative");
  }
  if (
    input.performanceRating < 1 || input.performanceRating > 5 ||
    input.requiredPerformanceRating < 1 || input.requiredPerformanceRating > 5
  ) {
    throw new Error("performance ratings must be between 1 and 5");
  }

  const gaps: string[] = [];
  let cappedSum = 0;
  let requiredSum = 0;
  for (const c of input.competencies) {
    if (c.score < c.required) gaps.push(`competency:${c.name}`);
    cappedSum += Math.min(c.score, c.required);
    requiredSum += c.required;
  }
  if (input.tenureMonths < input.requiredTenureMonths) gaps.push("tenure");
  if (input.performanceRating < input.requiredPerformanceRating) gaps.push("performance");
  if (input.openDisciplinaryCase) gaps.push("open-disciplinary-case");

  return {
    eligible: gaps.length === 0,
    readinessPct: requiredSum === 0 ? 100 : pct2((cappedSum / requiredSum) * 100),
    gaps,
  };
}

// --- S05-12: team simulation (capacity, skills, key-person risk) ----------

export interface TeamMember {
  id: string;
  capacityHours: number;
  assignedHours: number;
  skills: string[];
}

export interface TeamSimulationResult {
  totalCapacityHours: number;
  totalAssignedHours: number;
  utilisationPct: number;
  overloadedMemberIds: string[];
  /** Required skills nobody on the team holds. */
  uncoveredSkills: string[];
  /** Required skills held by exactly one person (key-person risk). */
  singleHolderSkills: string[];
  /** Assigned hours that cannot be delivered within capacity. */
  undeliverableHours: number;
  feasible: boolean;
}

/**
 * A plan is feasible only when nobody is overloaded, every required skill
 * is covered, and assigned work fits capacity. Single-holder skills are
 * named as key-person risk even when the plan is otherwise feasible.
 */
export function assessTeamSimulation(input: {
  members: TeamMember[];
  requiredSkills: string[];
}): TeamSimulationResult {
  if (input.members.length === 0) throw new Error("members are required");
  const ids = new Set<string>();
  for (const m of input.members) {
    if (ids.has(m.id)) throw new Error(`duplicate member ${m.id}`);
    ids.add(m.id);
    if (m.capacityHours < 0 || m.assignedHours < 0) {
      throw new Error(`member ${m.id} hours cannot be negative`);
    }
  }

  const totalCapacityHours = input.members.reduce((s, m) => s + m.capacityHours, 0);
  const totalAssignedHours = input.members.reduce((s, m) => s + m.assignedHours, 0);
  const overloadedMemberIds = input.members
    .filter((m) => m.assignedHours > m.capacityHours)
    .map((m) => m.id);
  const undeliverableHours = input.members.reduce(
    (s, m) => s + Math.max(0, m.assignedHours - m.capacityHours),
    0,
  );

  const holders = new Map<string, number>();
  for (const skill of input.requiredSkills) holders.set(skill, 0);
  for (const m of input.members) {
    for (const skill of new Set(m.skills)) {
      if (holders.has(skill)) holders.set(skill, (holders.get(skill) ?? 0) + 1);
    }
  }
  const uncoveredSkills = input.requiredSkills.filter((s) => holders.get(s) === 0);
  const singleHolderSkills = input.requiredSkills.filter((s) => holders.get(s) === 1);

  return {
    totalCapacityHours,
    totalAssignedHours,
    utilisationPct:
      totalCapacityHours === 0 ? 0 : pct2((totalAssignedHours / totalCapacityHours) * 100),
    overloadedMemberIds,
    uncoveredSkills,
    singleHolderSkills,
    undeliverableHours,
    feasible:
      overloadedMemberIds.length === 0 && uncoveredSkills.length === 0,
  };
}
