export type CareerLevel = "junior" | "mid" | "senior" | "lead" | "manager" | "director" | "vp" | "c-suite";

export interface PromotionCriteria {
  min_months_in_role: number;
  min_performance_score: number;
  required_certifications: number;
  required_projects_completed: number;
}

export const LEVEL_CRITERIA: Record<CareerLevel, PromotionCriteria> = {
  junior: { min_months_in_role: 0, min_performance_score: 0, required_certifications: 0, required_projects_completed: 0 },
  mid: { min_months_in_role: 12, min_performance_score: 70, required_certifications: 1, required_projects_completed: 3 },
  senior: { min_months_in_role: 24, min_performance_score: 75, required_certifications: 2, required_projects_completed: 8 },
  lead: { min_months_in_role: 18, min_performance_score: 80, required_certifications: 3, required_projects_completed: 12 },
  manager: { min_months_in_role: 24, min_performance_score: 85, required_certifications: 4, required_projects_completed: 15 },
  director: { min_months_in_role: 36, min_performance_score: 85, required_certifications: 5, required_projects_completed: 20 },
  vp: { min_months_in_role: 36, min_performance_score: 90, required_certifications: 6, required_projects_completed: 25 },
  "c-suite": { min_months_in_role: 48, min_performance_score: 95, required_certifications: 7, required_projects_completed: 30 },
};

const LEVEL_ORDER: CareerLevel[] = ["junior", "mid", "senior", "lead", "manager", "director", "vp", "c-suite"];

export function checkEligibility(current: CareerLevel, months: number, perfScore: number, certs: number, projects: number): {
  eligible: boolean; next_level: CareerLevel | null; gaps: string[];
} {
  const idx = LEVEL_ORDER.indexOf(current);
  if (idx >= LEVEL_ORDER.length - 1) return { eligible: false, next_level: null, gaps: ["Already at highest level"] };
  const next = LEVEL_ORDER[idx + 1];
  const req = LEVEL_CRITERIA[next];
  const gaps: string[] = [];
  if (months < req.min_months_in_role) gaps.push(`Need ${req.min_months_in_role - months} more months`);
  if (perfScore < req.min_performance_score) gaps.push(`Performance ${perfScore}% < ${req.min_performance_score}%`);
  if (certs < req.required_certifications) gaps.push(`${req.required_certifications - certs} more certifications needed`);
  if (projects < req.required_projects_completed) gaps.push(`${req.required_projects_completed - projects} more projects needed`);
  return { eligible: gaps.length === 0, next_level: next, gaps };
}
