export interface BudgetLine {
  account_code: string;
  name_en: string;
  name_ar: string;
  budget_amount: number;
  actual_amount: number;
}

export interface BudgetVariance extends BudgetLine {
  variance: number;
  variance_pct: number;
  favorable: boolean;
}

export function computeBudgetVariances(lines: BudgetLine[], isExpense: boolean): BudgetVariance[] {
  return lines.map(l => {
    const v = round2(l.actual_amount - l.budget_amount);
    const pct = l.budget_amount !== 0 ? round2((v / l.budget_amount) * 100) : 0;
    const favorable = isExpense ? v < 0 : v > 0;
    return { ...l, variance: v, variance_pct: pct, favorable };
  });
}

export function computeBudgetSummary(revenues: BudgetVariance[], expenses: BudgetVariance[]) {
  const budgetRevenue = revenues.reduce((s, r) => s + r.budget_amount, 0);
  const actualRevenue = revenues.reduce((s, r) => s + r.actual_amount, 0);
  const budgetExpense = expenses.reduce((s, r) => s + r.budget_amount, 0);
  const actualExpense = expenses.reduce((s, r) => s + r.actual_amount, 0);
  return {
    budget_net_income: round2(budgetRevenue - budgetExpense),
    actual_net_income: round2(actualRevenue - actualExpense),
    total_revenue_variance: round2(actualRevenue - budgetRevenue),
    total_expense_variance: round2(actualExpense - budgetExpense),
  };
}

export interface RollingForecast {
  period: string;
  forecast: number;
}

export function computeRollingForecast(historicalAmounts: number[], periodsAhead: number): RollingForecast[] {
  if (historicalAmounts.length < 2) throw new Error("Need at least 2 historical periods");
  const n = historicalAmounts.length;
  const growthRates = [];
  for (let i = 1; i < n; i++) {
    if (historicalAmounts[i - 1] !== 0) growthRates.push((historicalAmounts[i] - historicalAmounts[i - 1]) / historicalAmounts[i - 1]);
  }
  const avgGrowth = growthRates.length > 0 ? growthRates.reduce((a, b) => a + b, 0) / growthRates.length : 0;
  const result: RollingForecast[] = [];
  let last = historicalAmounts[n - 1];
  for (let p = 1; p <= periodsAhead; p++) {
    last = round2(last * (1 + avgGrowth));
    result.push({ period: `P+${p}`, forecast: last });
  }
  return result;
}

function round2(n: number) { return Math.round(n * 100) / 100; }
