export type AccountingBasis = "cash" | "accrual" | "modified-cash";

export interface GovernmentFund {
  id: string;
  name_en: string;
  name_ar: string;
  fund_type: "general" | "special_revenue" | "capital_projects" | "debt_service" | "enterprise";
  basis: AccountingBasis;
}

export interface BudgetExecution {
  fund_id: string;
  line_item: string;
  appropriation: number;
  commitment: number;
  actual: number;
}

export function computeBudgetExecution(items: BudgetExecution[]) {
  return items.map(i => {
    const available = round2(i.appropriation - i.commitment);
    const spent_pct = i.appropriation > 0 ? round2((i.actual / i.appropriation) * 100) : 0;
    const committed_pct = i.appropriation > 0 ? round2((i.commitment / i.appropriation) * 100) : 0;
    return { ...i, available, spent_pct, committed_pct, over_budget: i.actual > i.appropriation };
  });
}

export const IPSAS_REFERENCES = {
  "IPSAS 1": { en: "Presentation of Financial Statements", ar: "عرض القوائم المالية" },
  "IPSAS 2": { en: "Cash Flow Statements", ar: "قائمة التدفقات النقدية" },
  "IPSAS 9": { en: "Revenue from Exchange Transactions", ar: "الإيرادات من المعاملات التبادلية" },
  "IPSAS 17": { en: "Property, Plant, and Equipment", ar: "الممتلكات والمنشآت والمعدات" },
  "IPSAS 23": { en: "Revenue from Non-Exchange Transactions", ar: "إيرادات المعاملات غير التبادلية" },
  "IPSAS 24": { en: "Presentation of Budget Information", ar: "عرض معلومات الموازنة" },
  "IPSAS 33": { en: "First-time Adoption of Accrual Basis", ar: "التبني الأول لأساس الاستحقاق" },
} as const;

export function classifyRevenue(isExchange: boolean): { standard: string; basis: AccountingBasis } {
  return isExchange
    ? { standard: "IPSAS 9", basis: "accrual" }
    : { standard: "IPSAS 23", basis: "accrual" };
}

export function computeFundBalance(fund: GovernmentFund, revenues: number, expenditures: number, transfers_in: number, transfers_out: number) {
  const netChange = round2(revenues - expenditures + transfers_in - transfers_out);
  return { fund_id: fund.id, fund_name: fund.name_en, net_change: netChange, surplus: netChange >= 0 };
}

function round2(n: number) { return Math.round(n * 100) / 100; }
