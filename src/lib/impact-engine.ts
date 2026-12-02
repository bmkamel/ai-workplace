export interface CompanyKPIs {
  revenue: number;
  profit: number;
  employee_satisfaction: number;
  market_share: number;
  customer_satisfaction: number;
  cash_balance: number;
}

export type DecisionCategory = "financial" | "operational" | "strategic" | "hr" | "marketing";

export interface DecisionImpact {
  category: DecisionCategory;
  revenue_delta_pct: number;
  profit_delta_pct: number;
  satisfaction_delta: number;
  market_share_delta: number;
  cash_delta: number;
  delay_periods: number;
}

export function applyDecisionImpact(kpis: CompanyKPIs, impact: DecisionImpact): CompanyKPIs {
  return {
    revenue: round2(kpis.revenue * (1 + impact.revenue_delta_pct / 100)),
    profit: round2(kpis.profit * (1 + impact.profit_delta_pct / 100)),
    employee_satisfaction: clamp(kpis.employee_satisfaction + impact.satisfaction_delta, 0, 100),
    market_share: clamp(kpis.market_share + impact.market_share_delta, 0, 100),
    customer_satisfaction: kpis.customer_satisfaction,
    cash_balance: round2(kpis.cash_balance + impact.cash_delta),
  };
}

export function computeHealthScore(kpis: CompanyKPIs): { score: number; rating: string; rating_ar: string } {
  const profitMargin = kpis.revenue > 0 ? (kpis.profit / kpis.revenue) * 100 : 0;
  const score = Math.round(
    profitMargin * 0.3 + kpis.employee_satisfaction * 0.2 + kpis.market_share * 0.2 +
    kpis.customer_satisfaction * 0.2 + (kpis.cash_balance > 0 ? 10 : 0),
  );
  const clamped = clamp(score, 0, 100);
  const rating = clamped >= 80 ? "Excellent" : clamped >= 60 ? "Good" : clamped >= 40 ? "Fair" : "Critical";
  const ratingAr = clamped >= 80 ? "ممتاز" : clamped >= 60 ? "جيد" : clamped >= 40 ? "مقبول" : "حرج";
  return { score: clamped, rating, rating_ar: ratingAr };
}

function round2(n: number) { return Math.round(n * 100) / 100; }
function clamp(n: number, min: number, max: number) { return Math.min(max, Math.max(min, n)); }
