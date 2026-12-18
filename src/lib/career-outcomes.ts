// Pure career-outcomes engine for IR-01 ECS-S08-01/02/04/05.
// Training simulation only: it scores stated inputs against stated
// requirements. It never claims real employment, a real interview
// decision, a real promotion, or an accredited assessment. A blocking
// gate (critical skill gap, ethics floor, skipped level, collapsed KPI)
// is named explicitly and is never averaged away by a high total.

const round2 = (n: number) => Math.round(n * 100) / 100;

function requireFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number`);
}

// ---------------------------------------------------------------- S08-01 CV

export interface CvSkillRequirement {
  id: string;
  /** Relative importance; weights need not sum to any fixed total. */
  weight: number;
  requiredLevel: number; // 1..5
  /** A shortfall on a critical skill blocks readiness at any total. */
  critical: boolean;
}

export interface CvAnalysis {
  skillMatchPct: number;
  sectionCompletenessPct: number;
  quantifiedAchievementPct: number | null;
  scorePct: number;
  gapSkillIds: string[];
  criticalGapSkillIds: string[];
  missingSections: string[];
  ready: boolean;
  blockers: string[];
}

export function analyseCv(input: {
  requiredSkills: CvSkillRequirement[];
  candidateLevels: Record<string, number>;
  requiredSections: string[];
  presentSections: string[];
  achievementsTotal: number;
  achievementsQuantified: number;
}): CvAnalysis {
  if (input.requiredSkills.length === 0) throw new Error("at least one required skill is needed");
  let weighted = 0;
  let totalWeight = 0;
  const gapSkillIds: string[] = [];
  const criticalGapSkillIds: string[] = [];
  for (const skill of input.requiredSkills) {
    requireFinite("skill weight", skill.weight);
    if (skill.weight <= 0) throw new Error(`skill ${skill.id} weight must be positive`);
    if (skill.requiredLevel < 1 || skill.requiredLevel > 5) {
      throw new Error(`skill ${skill.id} required level must be between 1 and 5`);
    }
    const level = input.candidateLevels[skill.id] ?? 0;
    requireFinite(`candidate level for ${skill.id}`, level);
    if (level < 0 || level > 5) throw new Error(`candidate level for ${skill.id} must be between 0 and 5`);
    // Credit is capped at the requirement: exceeding one skill never
    // compensates for missing another.
    weighted += skill.weight * Math.min(level / skill.requiredLevel, 1);
    totalWeight += skill.weight;
    if (level < skill.requiredLevel) {
      gapSkillIds.push(skill.id);
      if (skill.critical) criticalGapSkillIds.push(skill.id);
    }
  }
  const skillMatchPct = round2((weighted / totalWeight) * 100);

  const present = new Set(input.presentSections);
  const missingSections = input.requiredSections.filter((s) => !present.has(s));
  const sectionCompletenessPct =
    input.requiredSections.length === 0
      ? 100
      : round2(((input.requiredSections.length - missingSections.length) / input.requiredSections.length) * 100);

  if (input.achievementsTotal < 0 || input.achievementsQuantified < 0) {
    throw new Error("achievement counts must not be negative");
  }
  if (input.achievementsQuantified > input.achievementsTotal) {
    throw new Error("quantified achievements cannot exceed total achievements");
  }
  const quantifiedAchievementPct =
    input.achievementsTotal === 0
      ? null
      : round2((input.achievementsQuantified / input.achievementsTotal) * 100);

  const scorePct = round2(0.7 * skillMatchPct + 0.3 * sectionCompletenessPct);
  const blockers: string[] = [
    ...criticalGapSkillIds.map((id) => `critical-skill-gap:${id}`),
    ...missingSections.map((s) => `missing-section:${s}`),
  ];
  if (scorePct < 80) blockers.push("score-below-80");
  return {
    skillMatchPct,
    sectionCompletenessPct,
    quantifiedAchievementPct,
    scorePct,
    gapSkillIds,
    criticalGapSkillIds,
    missingSections,
    ready: blockers.length === 0,
    blockers,
  };
}

// ---------------------------------------------------------- S08-02 interview

export interface InterviewCriterion {
  id: string;
  weight: number;
  score: number; // 0..100
  /** The ethics criterion carries a floor no total can override. */
  ethics?: boolean;
}

export interface InterviewAssessment {
  totalPct: number;
  weakestCriterionId: string;
  followUpCriterionIds: string[];
  starCompleteAnswers: number;
  starTotalAnswers: number;
  passed: boolean;
  blockers: string[];
}

export function assessInterview(input: {
  criteria: InterviewCriterion[];
  answers: { situation: boolean; task: boolean; action: boolean; result: boolean }[];
}): InterviewAssessment {
  if (input.criteria.length === 0) throw new Error("at least one interview criterion is needed");
  let weighted = 0;
  let totalWeight = 0;
  let weakest = input.criteria[0];
  const blockers: string[] = [];
  for (const criterion of input.criteria) {
    requireFinite("criterion weight", criterion.weight);
    requireFinite("criterion score", criterion.score);
    if (criterion.weight <= 0) throw new Error(`criterion ${criterion.id} weight must be positive`);
    if (criterion.score < 0 || criterion.score > 100) {
      throw new Error(`criterion ${criterion.id} score must be between 0 and 100`);
    }
    weighted += criterion.weight * criterion.score;
    totalWeight += criterion.weight;
    if (criterion.score < weakest.score) weakest = criterion;
    if (criterion.ethics && criterion.score < 60) blockers.push(`ethics-below-60:${criterion.id}`);
    if (criterion.score < 50) blockers.push(`criterion-below-50:${criterion.id}`);
  }
  const totalPct = round2(weighted / totalWeight);
  if (totalPct < 70) blockers.push("total-below-70");
  const starCompleteAnswers = input.answers.filter(
    (a) => a.situation && a.task && a.action && a.result,
  ).length;
  return {
    totalPct,
    weakestCriterionId: weakest.id,
    followUpCriterionIds: input.criteria.filter((c) => c.score < 70).map((c) => c.id),
    starCompleteAnswers,
    starTotalAnswers: input.answers.length,
    passed: blockers.length === 0,
    blockers,
  };
}

// ------------------------------------------------------- S08-04 career path

export interface CareerRequirement {
  id: string;
  weight: number;
  met: boolean;
  /** Months to close this gap when unmet; gaps close in parallel. */
  monthsToClose: number;
}

export interface CareerPathAssessment {
  currentLevel: string;
  nextLevel: string | null;
  readinessPct: number;
  unmetRequirementIds: string[];
  /** Longest single gap: requirements are pursued in parallel, not summed. */
  estimatedMonthsToNextLevel: number | null;
  skippedLevel: boolean;
  blockers: string[];
}

export function assessCareerPath(input: {
  levels: string[]; // ordered, lowest first
  currentLevel: string;
  targetLevel: string;
  nextLevelRequirements: CareerRequirement[];
}): CareerPathAssessment {
  const currentIndex = input.levels.indexOf(input.currentLevel);
  const targetIndex = input.levels.indexOf(input.targetLevel);
  if (currentIndex < 0) throw new Error(`unknown current level ${input.currentLevel}`);
  if (targetIndex < 0) throw new Error(`unknown target level ${input.targetLevel}`);
  const nextLevel = currentIndex + 1 < input.levels.length ? input.levels[currentIndex + 1] : null;
  // A level is never skipped: aiming two levels up is named, and the
  // assessment still measures readiness for the immediate next level.
  const skippedLevel = targetIndex > currentIndex + 1;
  const blockers: string[] = [];
  if (skippedLevel) blockers.push(`level-skip:${input.currentLevel}->${input.targetLevel}`);
  if (targetIndex <= currentIndex) blockers.push("target-not-above-current");
  if (nextLevel === null) blockers.push("already-at-top-level");

  let metWeight = 0;
  let totalWeight = 0;
  const unmetRequirementIds: string[] = [];
  let longestGap = 0;
  for (const req of input.nextLevelRequirements) {
    requireFinite("requirement weight", req.weight);
    requireFinite("months to close", req.monthsToClose);
    if (req.weight <= 0) throw new Error(`requirement ${req.id} weight must be positive`);
    if (req.monthsToClose < 0) throw new Error(`requirement ${req.id} months to close must not be negative`);
    totalWeight += req.weight;
    if (req.met) {
      metWeight += req.weight;
    } else {
      unmetRequirementIds.push(req.id);
      longestGap = Math.max(longestGap, req.monthsToClose);
      blockers.push(`unmet:${req.id}`);
    }
  }
  const readinessPct = totalWeight === 0 ? 100 : round2((metWeight / totalWeight) * 100);
  return {
    currentLevel: input.currentLevel,
    nextLevel,
    readinessPct,
    unmetRequirementIds,
    estimatedMonthsToNextLevel: nextLevel === null ? null : longestGap,
    skippedLevel,
    blockers,
  };
}

// ----------------------------------------------------- S08-05 performance

export interface PerformanceKpi {
  id: string;
  weight: number;
  /** Attainment against target, percent; credited up to a 120 cap. */
  attainmentPct: number;
}

export type PerformanceRating = "exceeds" | "meets" | "developing" | "improvement-plan";

export interface PerformanceAssessment {
  scorePct: number;
  rating: PerformanceRating;
  weakestKpiId: string;
  trendPoints: number | null;
  calibrationGapPoints: number | null;
  calibrationFlagged: boolean;
  blockers: string[];
}

export function assessPerformance(input: {
  kpis: PerformanceKpi[];
  previousScorePct?: number;
  selfScorePct?: number;
  managerScorePct?: number;
}): PerformanceAssessment {
  if (input.kpis.length === 0) throw new Error("at least one KPI is needed");
  let weighted = 0;
  let totalWeight = 0;
  let weakest = input.kpis[0];
  const blockers: string[] = [];
  for (const kpi of input.kpis) {
    requireFinite("KPI weight", kpi.weight);
    requireFinite("KPI attainment", kpi.attainmentPct);
    if (kpi.weight <= 0) throw new Error(`KPI ${kpi.id} weight must be positive`);
    if (kpi.attainmentPct < 0) throw new Error(`KPI ${kpi.id} attainment must not be negative`);
    // Over-attainment is credited only to 120 so one runaway KPI cannot
    // mask a collapsed one.
    weighted += kpi.weight * Math.min(kpi.attainmentPct, 120);
    totalWeight += kpi.weight;
    if (kpi.attainmentPct < weakest.attainmentPct) weakest = kpi;
    if (kpi.attainmentPct < 60) blockers.push(`kpi-below-60:${kpi.id}`);
  }
  const scorePct = round2(weighted / totalWeight);
  const rating: PerformanceRating =
    blockers.length > 0 || scorePct < 60
      ? "improvement-plan"
      : scorePct >= 90
        ? "exceeds"
        : scorePct >= 75
          ? "meets"
          : "developing";
  const trendPoints =
    input.previousScorePct === undefined ? null : round2(scorePct - input.previousScorePct);
  const calibrationGapPoints =
    input.selfScorePct === undefined || input.managerScorePct === undefined
      ? null
      : round2(Math.abs(input.selfScorePct - input.managerScorePct));
  return {
    scorePct,
    rating,
    weakestKpiId: weakest.id,
    trendPoints,
    calibrationGapPoints,
    calibrationFlagged: calibrationGapPoints !== null && calibrationGapPoints > 15,
    blockers,
  };
}
