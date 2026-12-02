export type SkillArea = "debits_credits" | "journal_entries" | "financial_statements" | "ifrs" | "ipsas" | "tax" | "audit" | "erp" | "budgeting" | "costing";

export interface DiagnosticQuestion {
  id: string;
  area: SkillArea;
  difficulty: 1 | 2 | 3 | 4 | 5;
  question_en: string;
  question_ar: string;
  correct_answer: string;
  options: string[];
}

export interface DiagnosticResult {
  area: SkillArea;
  score: number;
  level: "beginner" | "intermediate" | "advanced" | "expert";
  recommended_courses: string[];
}

export function evaluateDiagnostic(answers: Array<{ question: DiagnosticQuestion; selected: string }>): DiagnosticResult[] {
  const byArea = new Map<SkillArea, { correct: number; total: number; maxDiff: number }>();
  for (const a of answers) {
    const entry = byArea.get(a.question.area) ?? { correct: 0, total: 0, maxDiff: 0 };
    entry.total++;
    if (a.selected === a.question.correct_answer) {
      entry.correct++;
      entry.maxDiff = Math.max(entry.maxDiff, a.question.difficulty);
    }
    byArea.set(a.question.area, entry);
  }
  const results: DiagnosticResult[] = [];
  for (const [area, stats] of byArea) {
    const score = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
    const level = score >= 90 ? "expert" : score >= 70 ? "advanced" : score >= 50 ? "intermediate" : "beginner";
    results.push({ area, score, level, recommended_courses: getRecommendations(area, level) });
  }
  return results;
}

function getRecommendations(area: SkillArea, level: string): string[] {
  const map: Record<string, string[]> = {
    debits_credits: ["ACC-101"], journal_entries: ["ACC-101"], financial_statements: ["ACC-101", "IFRS-201"],
    ifrs: ["IFRS-201"], ipsas: ["IPSAS-301"], erp: ["ERP-201"],
    tax: ["TAX-201"], audit: ["AUD-201"], budgeting: ["BUD-201"], costing: ["COST-201"],
  };
  return level === "expert" ? [] : map[area] ?? [];
}

export function generateAdaptiveQuestion(area: SkillArea, currentLevel: number): DiagnosticQuestion {
  const diff = Math.min(5, Math.max(1, currentLevel)) as 1 | 2 | 3 | 4 | 5;
  return {
    id: `diag-${area}-${diff}-${Date.now()}`, area, difficulty: diff,
    question_en: `${area} question at difficulty ${diff}`, question_ar: `سؤال ${area} مستوى ${diff}`,
    correct_answer: "a", options: ["a", "b", "c", "d"],
  };
}
