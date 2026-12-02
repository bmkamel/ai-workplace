export type ExecutiveRole = "ceo" | "cfo" | "coo" | "cmo" | "chro" | "cto" | "manager" | "colleague";

export interface ExecutiveProfile {
  role: ExecutiveRole;
  name_en: string;
  name_ar: string;
  style: "analytical" | "visionary" | "pragmatic" | "cautious";
  priorities: string[];
}

const PROFILES: Record<ExecutiveRole, ExecutiveProfile> = {
  ceo: { role: "ceo", name_en: "CEO", name_ar: "الرئيس التنفيذي", style: "visionary", priorities: ["growth", "strategy", "stakeholders"] },
  cfo: { role: "cfo", name_en: "CFO", name_ar: "المدير المالي", style: "analytical", priorities: ["profitability", "risk", "compliance", "cash_flow"] },
  coo: { role: "coo", name_en: "COO", name_ar: "مدير العمليات", style: "pragmatic", priorities: ["efficiency", "processes", "quality"] },
  cmo: { role: "cmo", name_en: "CMO", name_ar: "مدير التسويق", style: "visionary", priorities: ["brand", "market_share", "customers"] },
  chro: { role: "chro", name_en: "CHRO", name_ar: "مدير الموارد البشرية", style: "cautious", priorities: ["talent", "culture", "retention"] },
  cto: { role: "cto", name_en: "CTO", name_ar: "المدير التقني", style: "analytical", priorities: ["innovation", "infrastructure", "security"] },
  manager: { role: "manager", name_en: "Direct Manager", name_ar: "المدير المباشر", style: "pragmatic", priorities: ["deadlines", "team_performance", "mentoring"] },
  colleague: { role: "colleague", name_en: "Colleague", name_ar: "زميل", style: "pragmatic", priorities: ["collaboration", "knowledge_sharing"] },
};

export function getProfile(role: ExecutiveRole): ExecutiveProfile { return PROFILES[role]; }

export function generateDecisionPrompt(role: ExecutiveRole, scenario: string): string {
  const p = PROFILES[role];
  return `As ${p.name_en} (${p.name_ar}) with a ${p.style} style, evaluate: ${scenario}. Focus on: ${p.priorities.join(", ")}.`;
}

export function evaluateProposal(role: ExecutiveRole, impact: { revenue: number; cost: number; risk: number }): {
  recommendation: "approve" | "reject" | "revise";
  confidence: number;
  reasoning_key: string;
} {
  const p = PROFILES[role];
  const roi = impact.cost > 0 ? (impact.revenue - impact.cost) / impact.cost : 0;
  if (p.style === "cautious" && impact.risk > 0.7) return { recommendation: "reject", confidence: 0.8, reasoning_key: "high_risk" };
  if (p.style === "analytical" && roi < 0.1) return { recommendation: "revise", confidence: 0.7, reasoning_key: "low_roi" };
  if (roi > 0.3 && impact.risk < 0.5) return { recommendation: "approve", confidence: 0.85, reasoning_key: "positive_roi" };
  return { recommendation: "revise", confidence: 0.6, reasoning_key: "needs_analysis" };
}
