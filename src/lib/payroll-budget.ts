// Payroll journal + budget-variance engine (ECS-S04-05 / ECS-S04-08).
// Pure, cents-based, no country law hard-coded: rates, contributory-wage
// bands and withheld tax are inputs, so Egypt NOSI, UAE GPSSA (incl. the
// government-support share) and any other pack inject their official
// figures instead of this module inventing them. Account codes follow the
// seeded chart in erp.functions.ts: 6010 Salaries & Wages, 6013 Social
// Insurance - Employer, 2070 Salaries Payable, 2071 Social Insurance
// Payable, 2060 Withholding Tax Payable.

export type JournalLine = {
  account: string;
  labelEn: string;
  labelAr: string;
  debitCents: number;
  creditCents: number;
};

export type PayrollInput = {
  /** Gross pay for the period (major currency units). */
  gross: number;
  /** Contributory wage before clamping; defaults to gross. */
  contributoryBase?: number;
  /** Insurable-wage band; either bound may be omitted. */
  baseFloor?: number;
  baseCeiling?: number;
  employerRatePct: number;
  employeeRatePct: number;
  /** Share of the base borne by government (e.g. GPSSA 2.5%), reducing
   *  both the employer's expense and what it remits. Never above the
   *  employer rate. */
  governmentSupportRatePct?: number;
  /** Income tax already determined under the applicable law and withheld. */
  taxWithheld?: number;
  otherDeductions?: number;
};

export type PayrollResult = {
  contributoryBaseCents: number;
  employerShareCents: number;
  governmentSupportCents: number;
  employerCostCents: number;
  employeeShareCents: number;
  socialPayableCents: number;
  taxWithheldCents: number;
  otherDeductionsCents: number;
  netPayCents: number;
  totalEmployerCostCents: number;
  journal: JournalLine[];
};

const cents = (n: number) => Math.round(n * 100);

function requireNonNegative(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be a non-negative amount`);
  }
}

function requireRate(name: string, value: number) {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${name} must be between 0 and 100 percent`);
  }
}

export function computePayroll(input: PayrollInput): PayrollResult {
  requireNonNegative("gross", input.gross);
  requireRate("employerRatePct", input.employerRatePct);
  requireRate("employeeRatePct", input.employeeRatePct);
  const govRate = input.governmentSupportRatePct ?? 0;
  requireRate("governmentSupportRatePct", govRate);
  if (govRate > input.employerRatePct) {
    throw new Error("government support cannot exceed the employer share");
  }
  const taxWithheld = input.taxWithheld ?? 0;
  const otherDeductions = input.otherDeductions ?? 0;
  requireNonNegative("taxWithheld", taxWithheld);
  requireNonNegative("otherDeductions", otherDeductions);

  let base = input.contributoryBase ?? input.gross;
  requireNonNegative("contributoryBase", base);
  if (input.baseFloor !== undefined) requireNonNegative("baseFloor", input.baseFloor);
  if (input.baseCeiling !== undefined) requireNonNegative("baseCeiling", input.baseCeiling);
  if (
    input.baseFloor !== undefined &&
    input.baseCeiling !== undefined &&
    input.baseFloor > input.baseCeiling
  ) {
    throw new Error("insurable-wage floor cannot exceed the ceiling");
  }
  if (input.baseFloor !== undefined) base = Math.max(base, input.baseFloor);
  if (input.baseCeiling !== undefined) base = Math.min(base, input.baseCeiling);

  const grossCents = cents(input.gross);
  const baseCents = cents(base);
  const employerShareCents = Math.round((baseCents * input.employerRatePct) / 100);
  const governmentSupportCents = Math.round((baseCents * govRate) / 100);
  const employerCostCents = employerShareCents - governmentSupportCents;
  const employeeShareCents = Math.round((baseCents * input.employeeRatePct) / 100);
  const taxWithheldCents = cents(taxWithheld);
  const otherDeductionsCents = cents(otherDeductions);
  const netPayCents = grossCents - employeeShareCents - taxWithheldCents - otherDeductionsCents;
  if (netPayCents < 0) {
    throw new Error("deductions cannot exceed gross pay");
  }
  const socialPayableCents = employerCostCents + employeeShareCents;

  const line = (
    account: string,
    labelEn: string,
    labelAr: string,
    debitCents: number,
    creditCents: number,
  ): JournalLine => ({ account, labelEn, labelAr, debitCents, creditCents });

  const journal: JournalLine[] = [
    line("6010", "Salaries & Wages", "الرواتب والأجور", grossCents, 0),
    ...(employerCostCents > 0
      ? [line("6013", "Social Insurance - Employer", "تأمينات اجتماعية - صاحب العمل", employerCostCents, 0)]
      : []),
    line("2070", "Salaries Payable", "رواتب مستحقة الدفع", 0, netPayCents),
    ...(socialPayableCents > 0
      ? [line("2071", "Social Insurance Payable", "تأمينات اجتماعية مستحقة", 0, socialPayableCents)]
      : []),
    ...(taxWithheldCents > 0
      ? [line("2060", "Withholding Tax Payable", "ضريبة الاستقطاع المستحقة", 0, taxWithheldCents)]
      : []),
    ...(otherDeductionsCents > 0
      ? [line("2020", "Accrued Expenses", "مصروفات مستحقة", 0, otherDeductionsCents)]
      : []),
  ];

  return {
    contributoryBaseCents: baseCents,
    employerShareCents,
    governmentSupportCents,
    employerCostCents,
    employeeShareCents,
    socialPayableCents,
    taxWithheldCents,
    otherDeductionsCents,
    netPayCents,
    totalEmployerCostCents: grossCents + employerCostCents,
    journal,
  };
}

export type BudgetLineInput = {
  account: string;
  kind: "revenue" | "expense";
  budget: number;
  actual: number;
};

export type BudgetLineResult = BudgetLineInput & {
  /** actual - budget, in cents. Sign alone does not say favourable. */
  varianceCents: number;
  /** (actual - budget) / budget x 100; null when budget is zero. */
  variancePct: number | null;
  favourable: boolean;
};

export type BudgetResult = {
  lines: BudgetLineResult[];
  budgetedProfitCents: number;
  actualProfitCents: number;
  profitVarianceCents: number;
};

export function budgetVariance(lines: BudgetLineInput[]): BudgetResult {
  if (!lines.length) throw new Error("a budget needs at least one line");
  const results = lines.map((l) => {
    requireNonNegative("budget", l.budget);
    requireNonNegative("actual", l.actual);
    const varianceCents = cents(l.actual) - cents(l.budget);
    return {
      ...l,
      varianceCents,
      variancePct: l.budget === 0 ? null : (varianceCents / cents(l.budget)) * 100,
      // Revenue above budget and expense below budget help profit.
      favourable: l.kind === "revenue" ? varianceCents >= 0 : varianceCents <= 0,
    };
  });
  const profit = (pick: (l: BudgetLineInput) => number) =>
    lines.reduce(
      (s, l) => s + (l.kind === "revenue" ? cents(pick(l)) : -cents(pick(l))),
      0,
    );
  const budgetedProfitCents = profit((l) => l.budget);
  const actualProfitCents = profit((l) => l.actual);
  return {
    lines: results,
    budgetedProfitCents,
    actualProfitCents,
    profitVarianceCents: actualProfitCents - budgetedProfitCents,
  };
}

export type FlexibleBudgetInput = {
  fixedCost: number;
  variableCostPerUnit: number;
  budgetedUnits: number;
  actualUnits: number;
  actualCost: number;
};

export type FlexibleBudgetResult = {
  staticBudgetCents: number;
  flexibleBudgetCents: number;
  /** actual cost - flexible budget: price/efficiency effect at real volume. */
  spendingVarianceCents: number;
  /** flexible - static: effect of volume alone. */
  volumeVarianceCents: number;
  /** actual cost - static budget; always spending + volume. */
  totalVarianceCents: number;
};

export function flexibleBudget(input: FlexibleBudgetInput): FlexibleBudgetResult {
  requireNonNegative("fixedCost", input.fixedCost);
  requireNonNegative("variableCostPerUnit", input.variableCostPerUnit);
  requireNonNegative("budgetedUnits", input.budgetedUnits);
  requireNonNegative("actualUnits", input.actualUnits);
  requireNonNegative("actualCost", input.actualCost);
  const fixedCents = cents(input.fixedCost);
  const staticBudgetCents =
    fixedCents + Math.round(cents(input.variableCostPerUnit) * input.budgetedUnits);
  const flexibleBudgetCents =
    fixedCents + Math.round(cents(input.variableCostPerUnit) * input.actualUnits);
  const actualCents = cents(input.actualCost);
  return {
    staticBudgetCents,
    flexibleBudgetCents,
    spendingVarianceCents: actualCents - flexibleBudgetCents,
    volumeVarianceCents: flexibleBudgetCents - staticBudgetCents,
    totalVarianceCents: actualCents - staticBudgetCents,
  };
}
