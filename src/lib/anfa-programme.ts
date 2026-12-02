/**
 * ANFA 10-Level Professional Programme — the academy's structured learning path.
 * Maps ANFA levels 1–10 to competencies, assessments, and progression rules.
 */

export type ANFALevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type LevelDefinition = {
  level: ANFALevel;
  title_en: string;
  title_ar: string;
  description_en: string;
  min_hours: number;
  required_modules: string[];
  pass_threshold: number; // percentage
  prerequisites: ANFALevel[];
};

const LEVELS: LevelDefinition[] = [
  { level: 1, title_en: "Foundation", title_ar: "الأساسيات", description_en: "Basic accounting concepts and terminology", min_hours: 20, required_modules: ["ACC-101", "ACC-102"], pass_threshold: 60, prerequisites: [] },
  { level: 2, title_en: "Bookkeeping", title_ar: "مسك الدفاتر", description_en: "Double-entry bookkeeping and journal entries", min_hours: 30, required_modules: ["ACC-201", "ACC-202", "ACC-203"], pass_threshold: 65, prerequisites: [1] },
  { level: 3, title_en: "Financial Reporting", title_ar: "التقارير المالية", description_en: "Financial statements preparation and analysis", min_hours: 40, required_modules: ["FIN-301", "FIN-302", "FIN-303"], pass_threshold: 70, prerequisites: [2] },
  { level: 4, title_en: "Cost & Management", title_ar: "محاسبة التكاليف والإدارية", description_en: "Cost accounting and management reporting", min_hours: 40, required_modules: ["COST-401", "COST-402", "MGT-401"], pass_threshold: 70, prerequisites: [3] },
  { level: 5, title_en: "IFRS Specialist", title_ar: "أخصائي المعايير الدولية", description_en: "IFRS standards application and complex transactions", min_hours: 60, required_modules: ["IFRS-501", "IFRS-502", "IFRS-503", "IFRS-504"], pass_threshold: 75, prerequisites: [3] },
  { level: 6, title_en: "IPSAS Specialist", title_ar: "أخصائي معايير القطاع العام", description_en: "IPSAS standards and government accounting", min_hours: 60, required_modules: ["IPSAS-601", "IPSAS-602", "IPSAS-603"], pass_threshold: 75, prerequisites: [3] },
  { level: 7, title_en: "Audit & Assurance", title_ar: "المراجعة والتأكيد", description_en: "Internal and external audit principles", min_hours: 50, required_modules: ["AUD-701", "AUD-702", "AUD-703"], pass_threshold: 75, prerequisites: [5] },
  { level: 8, title_en: "ERP Professional", title_ar: "محترف أنظمة ERP", description_en: "ERP system operation and configuration", min_hours: 80, required_modules: ["ERP-801", "ERP-802", "ERP-803", "ERP-804"], pass_threshold: 70, prerequisites: [4] },
  { level: 9, title_en: "Financial Leadership", title_ar: "القيادة المالية", description_en: "CFO-level strategic financial management", min_hours: 60, required_modules: ["LEAD-901", "LEAD-902", "STRAT-901"], pass_threshold: 80, prerequisites: [5, 7] },
  { level: 10, title_en: "Master Practitioner", title_ar: "الممارس المتقدم", description_en: "Comprehensive mastery across all domains", min_hours: 100, required_modules: ["MASTER-1001", "MASTER-1002", "CAPSTONE"], pass_threshold: 85, prerequisites: [9] },
];

export function getLevel(level: ANFALevel): LevelDefinition {
  return LEVELS[level - 1];
}

export function getAllLevels(): LevelDefinition[] {
  return [...LEVELS];
}

export function checkPrerequisites(
  targetLevel: ANFALevel,
  completedLevels: ANFALevel[],
): { eligible: boolean; missing: ANFALevel[] } {
  const def = getLevel(targetLevel);
  const missing = def.prerequisites.filter((p) => !completedLevels.includes(p));
  return { eligible: missing.length === 0, missing };
}

export function calculateProgress(
  level: ANFALevel,
  completedModules: string[],
  scores: Record<string, number>,
): { modulesComplete: number; modulesTotal: number; averageScore: number; passed: boolean } {
  const def = getLevel(level);
  const completed = def.required_modules.filter((m) => completedModules.includes(m));
  const relevantScores = def.required_modules
    .map((m) => scores[m])
    .filter((s): s is number => typeof s === "number");
  const avg = relevantScores.length > 0
    ? relevantScores.reduce((a, b) => a + b, 0) / relevantScores.length
    : 0;
  return {
    modulesComplete: completed.length,
    modulesTotal: def.required_modules.length,
    averageScore: Math.round(avg * 100) / 100,
    passed: completed.length === def.required_modules.length && avg >= def.pass_threshold,
  };
}

export function recommendNextLevel(completedLevels: ANFALevel[]): ANFALevel | null {
  for (const def of LEVELS) {
    if (completedLevels.includes(def.level)) continue;
    const { eligible } = checkPrerequisites(def.level, completedLevels);
    if (eligible) return def.level;
  }
  return null;
}
