// Entrepreneurship feasibility engine (IR-01 ECS-S09-02/04/05/06/07).
// Pure, deterministic, cents-based. Every rate and amount is a learner input;
// nothing here is a market forecast, a financing offer, or investment advice.
// A non-positive contribution margin is refused, never silently repaired:
// at or below variable cost no volume can break even.

const cents = (n: number): number => {
  if (!Number.isFinite(n)) throw new Error("amount must be a finite number");
  return Math.round(n * 100);
};
const nonNegative = (n: number, name: string): number => {
  const c = cents(n);
  if (c < 0) throw new Error(`${name} must not be negative`);
  return c;
};

export interface FeasibilityInput {
  initialInvestment: number;
  monthlyFixedCosts: number;
  pricePerUnit: number;
  variableCostPerUnit: number;
  unitsPerMonth: number;
  /** Annual discount rate in percent, e.g. 10 for 10%. */
  discountRatePct: number;
  horizonYears: number;
}

export interface FeasibilityResult {
  contributionPerUnitCents: number;
  contributionMarginPct: number;
  breakEvenUnitsPerMonth: number;
  marginOfSafetyPct: number;
  monthlyRevenueCents: number;
  monthlyProfitCents: number;
  annualOperatingCashFlowCents: number;
  /** Months to recover the initial investment; null when profit <= 0. */
  paybackMonths: number | null;
  npvCents: number;
  /** Internal rate of return in percent; null when no sign change exists. */
  irrPct: number | null;
  viable: boolean;
  /** Machine-readable reasons, translated by the UI. */
  reasons: Array<"below-break-even" | "negative-npv" | "no-payback" | "viable">;
}

function npvAt(investmentCents: number, annualCashFlowCents: number, years: number, rate: number): number {
  let total = -investmentCents;
  for (let y = 1; y <= years; y++) total += annualCashFlowCents / Math.pow(1 + rate, y);
  return total;
}

function irr(investmentCents: number, annualCashFlowCents: number, years: number): number | null {
  if (annualCashFlowCents <= 0 || investmentCents <= 0) return null;
  let lo = -0.99;
  let hi = 10;
  if (npvAt(investmentCents, annualCashFlowCents, years, lo) < 0) return null;
  if (npvAt(investmentCents, annualCashFlowCents, years, hi) > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (npvAt(investmentCents, annualCashFlowCents, years, mid) > 0) lo = mid;
    else hi = mid;
  }
  return Math.round(((lo + hi) / 2) * 10000) / 100;
}

export function assessFeasibility(input: FeasibilityInput): FeasibilityResult {
  const investment = nonNegative(input.initialInvestment, "initial investment");
  const fixed = nonNegative(input.monthlyFixedCosts, "monthly fixed costs");
  const price = cents(input.pricePerUnit);
  const variable = nonNegative(input.variableCostPerUnit, "variable cost per unit");
  if (!Number.isInteger(input.unitsPerMonth) || input.unitsPerMonth < 0)
    throw new Error("units per month must be a non-negative integer");
  if (!Number.isInteger(input.horizonYears) || input.horizonYears < 1 || input.horizonYears > 30)
    throw new Error("horizon must be 1-30 years");
  if (!Number.isFinite(input.discountRatePct) || input.discountRatePct < 0 || input.discountRatePct > 100)
    throw new Error("discount rate must be 0-100%");
  const contribution = price - variable;
  if (contribution <= 0)
    throw new Error("price must exceed variable cost per unit; no volume breaks even otherwise");

  const breakEvenUnits = Math.ceil(fixed / contribution);
  const monthlyProfit = contribution * input.unitsPerMonth - fixed;
  const annualCashFlow = monthlyProfit * 12;
  const npv = Math.round(npvAt(investment, annualCashFlow, input.horizonYears, input.discountRatePct / 100));
  const reasons: FeasibilityResult["reasons"] = [];
  if (input.unitsPerMonth < breakEvenUnits) reasons.push("below-break-even");
  if (npv < 0) reasons.push("negative-npv");
  if (monthlyProfit <= 0) reasons.push("no-payback");
  const viable = reasons.length === 0;
  if (viable) reasons.push("viable");

  return {
    contributionPerUnitCents: contribution,
    contributionMarginPct: Math.round((contribution / price) * 10000) / 100,
    breakEvenUnitsPerMonth: breakEvenUnits,
    marginOfSafetyPct:
      input.unitsPerMonth === 0
        ? -100
        : Math.round(((input.unitsPerMonth - breakEvenUnits) / input.unitsPerMonth) * 10000) / 100,
    monthlyRevenueCents: price * input.unitsPerMonth,
    monthlyProfitCents: monthlyProfit,
    annualOperatingCashFlowCents: annualCashFlow,
    paybackMonths: monthlyProfit > 0 ? Math.round((investment / monthlyProfit) * 100) / 100 : null,
    npvCents: npv,
    irrPct: irr(investment, annualCashFlow, input.horizonYears),
    viable,
    reasons,
  };
}

/** Price needed for a target contribution margin on price (ECS-S09-04). */
export function priceForTargetMargin(variableCostPerUnit: number, targetMarginPct: number): number {
  const variable = nonNegative(variableCostPerUnit, "variable cost per unit");
  if (!Number.isFinite(targetMarginPct) || targetMarginPct < 0 || targetMarginPct >= 100)
    throw new Error("target margin must be 0% to below 100%");
  return Math.round(variable / (1 - targetMarginPct / 100));
}

export interface LiquidityInput {
  openingCash: number;
  monthlyReceipts: number;
  monthlyPayments: number;
  months: number;
}

export interface LiquidityResult {
  closingBalancesCents: number[];
  minimumBalanceCents: number;
  /** Extra funding needed so the balance never falls below zero. */
  fundingGapCents: number;
  /** Months until cash is exhausted at the current burn; null if not burning. */
  runwayMonths: number | null;
}

export function forecastLiquidity(input: LiquidityInput): LiquidityResult {
  let balance = cents(input.openingCash);
  const receipts = nonNegative(input.monthlyReceipts, "monthly receipts");
  const payments = nonNegative(input.monthlyPayments, "monthly payments");
  if (!Number.isInteger(input.months) || input.months < 1 || input.months > 60)
    throw new Error("months must be 1-60");
  const closing: number[] = [];
  for (let m = 0; m < input.months; m++) {
    balance += receipts - payments;
    closing.push(balance);
  }
  const minimum = Math.min(...closing);
  const burn = payments - receipts;
  return {
    closingBalancesCents: closing,
    minimumBalanceCents: minimum,
    fundingGapCents: minimum < 0 ? -minimum : 0,
    runwayMonths: burn > 0 ? Math.round((cents(input.openingCash) / burn) * 100) / 100 : null,
  };
}

export interface ScenarioResult {
  name: "downside" | "base" | "upside";
  unitsPerMonth: number;
  monthlyProfitCents: number;
  npvCents: number;
  viable: boolean;
}

/** Volume-shock scenarios around the base case (ECS-S09-07). */
export function volumeScenarios(input: FeasibilityInput, shockPct: number): ScenarioResult[] {
  if (!Number.isFinite(shockPct) || shockPct <= 0 || shockPct >= 100)
    throw new Error("shock must be above 0% and below 100%");
  const cases: Array<[ScenarioResult["name"], number]> = [
    ["downside", Math.floor(input.unitsPerMonth * (1 - shockPct / 100))],
    ["base", input.unitsPerMonth],
    ["upside", Math.ceil(input.unitsPerMonth * (1 + shockPct / 100))],
  ];
  return cases.map(([name, unitsPerMonth]) => {
    const r = assessFeasibility({ ...input, unitsPerMonth });
    return { name, unitsPerMonth, monthlyProfitCents: r.monthlyProfitCents, npvCents: r.npvCents, viable: r.viable };
  });
}

// --- Startup simulation, business plan and expansion (ECS-S09-01/03/08) ---
// Same rules as above: learner inputs only, deterministic, cents-based.
// Stages cannot be skipped, a plan is never "ready" with a funding gap, and
// expansion volume is capped by real capacity instead of assumed sellable.

export const STARTUP_STAGES = [
  "idea",
  "validation",
  "registration",
  "setup",
  "launch",
  "first-sale",
] as const;
export type StartupStage = (typeof STARTUP_STAGES)[number];

export interface StartupProgress {
  /** Stages completed in order, from the first stage with no gap. */
  completedStages: StartupStage[];
  /** First incomplete stage; null when every stage is complete. */
  blockedAt: StartupStage | null;
  /** Later stages claimed while an earlier stage is incomplete. */
  skippedClaims: StartupStage[];
  progressPct: number;
  launched: boolean;
}

/** Sequential stage gate for the from-scratch startup simulation (S09-01). */
export function startupProgress(evidence: Partial<Record<StartupStage, boolean>>): StartupProgress {
  const completed: StartupStage[] = [];
  let blockedAt: StartupStage | null = null;
  for (const stage of STARTUP_STAGES) {
    if (blockedAt === null && evidence[stage]) completed.push(stage);
    else if (blockedAt === null) blockedAt = stage;
  }
  const skippedClaims = blockedAt
    ? STARTUP_STAGES.slice(STARTUP_STAGES.indexOf(blockedAt) + 1).filter((s) => evidence[s])
    : [];
  return {
    completedStages: completed,
    blockedAt,
    skippedClaims,
    progressPct: Math.round((completed.length / STARTUP_STAGES.length) * 10000) / 100,
    launched: completed.includes("launch"),
  };
}

export const BUSINESS_PLAN_SECTIONS = [
  { id: "executive-summary", weight: 10 },
  { id: "market", weight: 20 },
  { id: "operations", weight: 15 },
  { id: "marketing", weight: 15 },
  { id: "financials", weight: 25 },
  { id: "risks", weight: 10 },
  { id: "team", weight: 5 },
] as const;
export type BusinessPlanSection = (typeof BUSINESS_PLAN_SECTIONS)[number]["id"];

export interface FundingPlan {
  /** Uses of funds. */
  initialInvestment: number;
  workingCapital: number;
  /** Sources of funds. */
  ownFunds: number;
  loan: number;
  investorFunds: number;
}

export interface BusinessPlanResult {
  completenessPct: number;
  missingSections: BusinessPlanSection[];
  usesCents: number;
  sourcesCents: number;
  /** Positive when sources fall short of uses; never hidden or plugged. */
  fundingGapCents: number;
  fundedPct: number;
  readyForReview: boolean;
  reasons: Array<"missing-sections" | "funding-gap" | "feasibility-not-viable" | "ready">;
}

/**
 * Business-plan readiness (S09-03): weighted section completeness plus a
 * sources-equals-uses funding check. A complete-looking plan with a funding
 * gap, or built on a non-viable feasibility case, is not ready for review.
 */
export function assessBusinessPlan(
  sections: Partial<Record<BusinessPlanSection, boolean>>,
  funding: FundingPlan,
  feasibilityViable: boolean,
): BusinessPlanResult {
  const missing = BUSINESS_PLAN_SECTIONS.filter((s) => !sections[s.id]).map((s) => s.id);
  const completeness = BUSINESS_PLAN_SECTIONS.filter((s) => sections[s.id]).reduce(
    (sum, s) => sum + s.weight,
    0,
  );
  const uses =
    nonNegative(funding.initialInvestment, "initial investment") +
    nonNegative(funding.workingCapital, "working capital");
  const sources =
    nonNegative(funding.ownFunds, "own funds") +
    nonNegative(funding.loan, "loan") +
    nonNegative(funding.investorFunds, "investor funds");
  const gap = Math.max(0, uses - sources);
  const reasons: BusinessPlanResult["reasons"] = [];
  if (missing.length) reasons.push("missing-sections");
  if (gap > 0) reasons.push("funding-gap");
  if (!feasibilityViable) reasons.push("feasibility-not-viable");
  const ready = reasons.length === 0;
  if (ready) reasons.push("ready");
  return {
    completenessPct: completeness,
    missingSections: missing,
    usesCents: uses,
    sourcesCents: sources,
    fundingGapCents: gap,
    fundedPct: uses === 0 ? 100 : Math.round((sources / uses) * 10000) / 100,
    readyForReview: ready,
    reasons,
  };
}

export interface ExpansionInput {
  pricePerUnit: number;
  variableCostPerUnit: number;
  currentUnitsPerMonth: number;
  /** Target volume growth in percent, e.g. 50 for +50%. */
  growthPct: number;
  /** Hard monthly capacity; target volume above it cannot be sold. */
  capacityUnitsPerMonth: number;
  currentMonthlyFixedCosts: number;
  /** Step fixed costs the expansion adds (extra shift, rent, hires). */
  additionalMonthlyFixedCosts: number;
  /** Working capital tied up, as a percent of monthly revenue. */
  workingCapitalPctOfRevenue: number;
}

export interface ExpansionResult {
  targetUnitsPerMonth: number;
  projectedUnitsPerMonth: number;
  capacityConstrained: boolean;
  unservedUnitsPerMonth: number;
  currentMonthlyProfitCents: number;
  projectedMonthlyProfitCents: number;
  incrementalMonthlyProfitCents: number;
  newBreakEvenUnitsPerMonth: number;
  incrementalWorkingCapitalCents: number;
  /** First-month incremental profit after funding the extra working capital. */
  firstMonthNetCashCents: number;
  /** True only when expansion adds profit after step costs. */
  worthwhile: boolean;
}

/**
 * Expansion model (S09-08): growth is capped by capacity, step fixed costs
 * raise the break-even point, and extra working capital consumes cash before
 * the higher profit arrives. Growth that adds no profit is named as such.
 */
export function modelExpansion(input: ExpansionInput): ExpansionResult {
  const price = cents(input.pricePerUnit);
  const variable = nonNegative(input.variableCostPerUnit, "variable cost per unit");
  const contribution = price - variable;
  if (contribution <= 0)
    throw new Error("price must exceed variable cost per unit; expansion cannot fix a negative margin");
  for (const [value, name] of [
    [input.currentUnitsPerMonth, "current units"],
    [input.capacityUnitsPerMonth, "capacity units"],
  ] as const) {
    if (!Number.isInteger(value) || value < 0) throw new Error(`${name} must be a non-negative integer`);
  }
  if (!Number.isFinite(input.growthPct) || input.growthPct <= -100 || input.growthPct > 1000)
    throw new Error("growth must be above -100% and at most 1000%");
  if (
    !Number.isFinite(input.workingCapitalPctOfRevenue) ||
    input.workingCapitalPctOfRevenue < 0 ||
    input.workingCapitalPctOfRevenue > 100
  )
    throw new Error("working capital must be 0-100% of revenue");
  const currentFixed = nonNegative(input.currentMonthlyFixedCosts, "current fixed costs");
  const additionalFixed = nonNegative(input.additionalMonthlyFixedCosts, "additional fixed costs");

  const target = Math.round(input.currentUnitsPerMonth * (1 + input.growthPct / 100));
  const projected = Math.min(target, input.capacityUnitsPerMonth);
  const currentProfit = contribution * input.currentUnitsPerMonth - currentFixed;
  const projectedProfit = contribution * projected - currentFixed - additionalFixed;
  const incrementalWc = Math.round(
    ((projected - input.currentUnitsPerMonth) * price * input.workingCapitalPctOfRevenue) / 100,
  );
  return {
    targetUnitsPerMonth: target,
    projectedUnitsPerMonth: projected,
    capacityConstrained: target > input.capacityUnitsPerMonth,
    unservedUnitsPerMonth: Math.max(0, target - input.capacityUnitsPerMonth),
    currentMonthlyProfitCents: currentProfit,
    projectedMonthlyProfitCents: projectedProfit,
    incrementalMonthlyProfitCents: projectedProfit - currentProfit,
    newBreakEvenUnitsPerMonth: Math.ceil((currentFixed + additionalFixed) / contribution),
    incrementalWorkingCapitalCents: incrementalWc,
    firstMonthNetCashCents: projectedProfit - currentProfit - incrementalWc,
    worthwhile: projectedProfit > currentProfit,
  };
}
