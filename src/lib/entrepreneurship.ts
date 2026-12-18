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
