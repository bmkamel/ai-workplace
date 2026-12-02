/**
 * Virtual Company Engine — manages simulated companies for learners.
 * Handles company creation, org structure, AI executive roles,
 * time progression, and decision impact scoring.
 */

export type CompanySize = "micro" | "small" | "medium" | "large";
export type Industry = "manufacturing" | "services" | "retail" | "technology" | "healthcare" | "government" | "ngo";

export type VirtualCompany = {
  id: string;
  name: string;
  industry: Industry;
  size: CompanySize;
  country: string;
  currency: string;
  fiscal_year_start: number; // month 1-12
  created_at: string;
  owner_id: string;
};

export type OrgPosition = {
  id: string;
  company_id: string;
  title_en: string;
  title_ar: string;
  department: string;
  level: number; // 1=CEO, 2=VP, 3=Director, 4=Manager, 5=Staff
  reports_to: string | null;
  filled_by: "learner" | "ai" | "vacant";
  user_id: string | null;
};

export type DecisionOutcome = {
  financial_impact_cents: number;
  reputation_delta: number; // -100 to +100
  employee_satisfaction_delta: number; // -100 to +100
  risk_level: "low" | "medium" | "high" | "critical";
  explanation: string;
};

const SIZE_EMPLOYEES: Record<CompanySize, [number, number]> = {
  micro: [1, 10],
  small: [11, 50],
  medium: [51, 250],
  large: [251, 1000],
};

const SIZE_REVENUE_RANGE: Record<CompanySize, [number, number]> = {
  micro: [100_000_00, 500_000_00],
  small: [500_000_00, 5_000_000_00],
  medium: [5_000_000_00, 50_000_000_00],
  large: [50_000_000_00, 500_000_000_00],
};

export function employeeRange(size: CompanySize): [number, number] {
  return SIZE_EMPLOYEES[size];
}

export function revenueRange(size: CompanySize): [number, number] {
  return SIZE_REVENUE_RANGE[size];
}

export function defaultDepartments(size: CompanySize): string[] {
  const base = ["Finance", "HR", "Operations"];
  if (size === "micro") return base;
  const extended = [...base, "Sales", "IT", "Legal"];
  if (size === "small") return extended;
  return [...extended, "Marketing", "R&D", "Procurement", "Internal Audit"];
}

export function scoreDecision(
  correctAnswer: string,
  learnerAnswer: string,
  weight: number = 1,
): { score: number; maxScore: number; percentage: number } {
  const correct = correctAnswer.trim().toLowerCase();
  const learner = learnerAnswer.trim().toLowerCase();
  const isCorrect = correct === learner;
  const score = isCorrect ? weight : 0;
  return { score, maxScore: weight, percentage: (score / weight) * 100 };
}

export function calculatePromotionEligibility(
  tasksCompleted: number,
  averageScore: number,
  monthsInRole: number,
): { eligible: boolean; reason: string } {
  if (monthsInRole < 3) return { eligible: false, reason: "Minimum 3 months in current role required" };
  if (tasksCompleted < 10) return { eligible: false, reason: "Minimum 10 completed tasks required" };
  if (averageScore < 70) return { eligible: false, reason: "Average score must be at least 70%" };
  return { eligible: true, reason: "All promotion criteria met" };
}

export function simulateCrisis(
  industry: Industry,
  severity: 1 | 2 | 3,
): { scenario: string; expectedActions: string[]; timeLimit: number } {
  const crises: Record<Industry, string[]> = {
    manufacturing: ["Supply chain disruption", "Equipment failure", "Quality recall"],
    services: ["Key client loss", "Data breach", "Regulatory audit"],
    retail: ["Inventory shortage", "PR scandal", "Competitor price war"],
    technology: ["System outage", "Security breach", "Key developer departure"],
    healthcare: ["Compliance violation", "Malpractice claim", "Staff shortage"],
    government: ["Budget cut", "Audit finding", "Public complaint"],
    ngo: ["Donor withdrawal", "Fraud allegation", "Program failure"],
  };
  const scenario = crises[industry][severity - 1] ?? crises[industry][0];
  return {
    scenario,
    expectedActions: ["Assess impact", "Notify stakeholders", "Develop response plan", "Execute and monitor"],
    timeLimit: severity === 3 ? 24 : severity === 2 ? 48 : 72,
  };
}
