// Profit-margin math. Gross margin uses cost of sales only; net margin uses
// ALL expenses. They are different numbers and must never share a formula.

/** Cost-of-sales accounts in the BMK chart of accounts are the 50xx block
 *  (5010 COGS, 5011 direct materials, 5012 direct labour, 5013 overhead,
 *  5020 purchases, ...). Operating expenses live in 6xxx+. */
export function isCostOfSalesAccount(code: string): boolean {
  return /^50\d\d$/.test(code.trim());
}

export function computeMargins(input: {
  revenue: number;
  costOfSales: number;
  totalExpense: number;
}): { grossMarginPct: number; netMarginPct: number; netIncome: number } {
  const { revenue, costOfSales, totalExpense } = input;
  const netIncome = revenue - totalExpense;
  const pct = (n: number) => (revenue !== 0 ? (n / revenue) * 100 : 0);
  return {
    grossMarginPct: pct(revenue - costOfSales),
    netMarginPct: pct(netIncome),
    netIncome,
  };
}
