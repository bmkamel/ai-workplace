// IR-01 ECS-S08-03/06/07/10/11 — virtual placement, independence and
// practical competence, digital experience passport, employer talent
// portal and personal career recommendations.
//
// Pure, deterministic training-simulation rules. Nothing here hires,
// appoints, certifies or contacts anyone: a virtual placement is inside
// the simulation only, the passport counts verified evidence only and
// never invents accreditation, and the employer portal exposes anonymous
// ids only, only while consent is valid, with contact through the
// platform. A gate that fails is named, never repaired or hidden.

const round2 = (n: number) => Math.round(n * 100) / 100;

function assertPct(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${label} must be between 0 and 100`);
  }
}

function assertLevel(value: number, label: string) {
  if (!Number.isFinite(value) || value < 0 || value > 5) {
    throw new Error(`${label} must be a level between 0 and 5`);
  }
}

function assertUniqueIds(ids: string[], label: string) {
  if (new Set(ids).size !== ids.length) throw new Error(`duplicate ${label} id`);
}

// ---------------------------------------------------------------- S08-03
export interface VacancyRequirement {
  skillId: string;
  weight: number;
  minLevel: number;
}

export interface PlacementCandidate {
  id: string;
  masteryPct: number;
  interviewPct: number;
  skillLevels: Record<string, number>;
}

export interface PlacementResult {
  placedIds: string[];
  waitlistIds: string[];
  scorePctByCandidate: Record<string, number>;
  skillScorePctByCandidate: Record<string, number>;
  rejectionReasonsByCandidate: Record<string, string[]>;
}

/**
 * Virtual-company placement. Eligibility gates come first and cannot be
 * outscored: mastery and interview floors, and every required skill at
 * or above its minimum level. Eligible candidates rank by
 * 50% weighted skill score + 30% mastery + 20% interview; seats fill in
 * rank order and the rest waitlist in rank order.
 */
export function placeInVirtualCompany(input: {
  seats: number;
  minMasteryPct: number;
  minInterviewPct: number;
  requirements: VacancyRequirement[];
  candidates: PlacementCandidate[];
}): PlacementResult {
  if (!Number.isInteger(input.seats) || input.seats < 1) {
    throw new Error("seats must be a positive integer");
  }
  assertPct(input.minMasteryPct, "minMasteryPct");
  assertPct(input.minInterviewPct, "minInterviewPct");
  if (input.requirements.length === 0) throw new Error("requirements must not be empty");
  assertUniqueIds(input.requirements.map((r) => r.skillId), "requirement");
  assertUniqueIds(input.candidates.map((c) => c.id), "candidate");
  for (const r of input.requirements) {
    if (!(r.weight > 0)) throw new Error(`weight for ${r.skillId} must be positive`);
    assertLevel(r.minLevel, `minLevel for ${r.skillId}`);
  }
  const totalWeight = input.requirements.reduce((s, r) => s + r.weight, 0);
  const scorePctByCandidate: Record<string, number> = {};
  const skillScorePctByCandidate: Record<string, number> = {};
  const rejectionReasonsByCandidate: Record<string, string[]> = {};
  const eligible: { id: string; score: number }[] = [];

  for (const c of input.candidates) {
    assertPct(c.masteryPct, `masteryPct for ${c.id}`);
    assertPct(c.interviewPct, `interviewPct for ${c.id}`);
    const reasons: string[] = [];
    if (c.masteryPct < input.minMasteryPct) reasons.push("mastery-below-minimum");
    if (c.interviewPct < input.minInterviewPct) reasons.push("interview-below-minimum");
    let weighted = 0;
    for (const r of input.requirements) {
      const level = c.skillLevels[r.skillId] ?? 0;
      assertLevel(level, `skill ${r.skillId} for ${c.id}`);
      if (level < r.minLevel) reasons.push(`skill-below-minimum:${r.skillId}`);
      weighted += r.weight * (Math.min(level, 5) / 5) * 100;
    }
    const skillScore = round2(weighted / totalWeight);
    const score = round2(0.5 * skillScore + 0.3 * c.masteryPct + 0.2 * c.interviewPct);
    skillScorePctByCandidate[c.id] = skillScore;
    scorePctByCandidate[c.id] = score;
    if (reasons.length > 0) rejectionReasonsByCandidate[c.id] = reasons;
    else eligible.push({ id: c.id, score });
  }
  eligible.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    placedIds: eligible.slice(0, input.seats).map((e) => e.id),
    waitlistIds: eligible.slice(input.seats).map((e) => e.id),
    scorePctByCandidate,
    skillScorePctByCandidate,
    rejectionReasonsByCandidate,
  };
}

// ---------------------------------------------------------------- S08-06
export type AssistanceLevel = "independent" | "hint" | "guided" | "done-for-learner";

export interface IndependenceTask {
  id: string;
  complexityWeight: number;
  assistance: AssistanceLevel;
  firstAttemptCorrect: boolean;
  critical: boolean;
}

export interface IndependenceResult {
  autonomyPct: number;
  practicalCompetencePct: number;
  combinedPct: number;
  level: "autonomous" | "supervised" | "supported" | "dependent";
  criticalNotIndependentIds: string[];
  taskCount: number;
}

const ASSISTANCE_SCORE: Record<AssistanceLevel, number> = {
  independent: 100,
  hint: 70,
  guided: 40,
  "done-for-learner": 0,
};

/**
 * Independence and practical competence, complexity-weighted. Autonomy
 * credits how little help was used; competence credits first-attempt
 * correctness. "Autonomous" needs autonomy >= 80, competence >= 75 and
 * every critical task done independently — a high average never covers
 * a critical task the learner could not do alone.
 */
export function assessIndependence(tasks: IndependenceTask[]): IndependenceResult {
  if (tasks.length === 0) throw new Error("tasks must not be empty");
  assertUniqueIds(tasks.map((t) => t.id), "task");
  let totalWeight = 0;
  let autonomyWeighted = 0;
  let correctWeight = 0;
  const criticalNotIndependentIds: string[] = [];
  for (const t of tasks) {
    if (!(t.complexityWeight > 0)) throw new Error(`complexityWeight for ${t.id} must be positive`);
    totalWeight += t.complexityWeight;
    autonomyWeighted += t.complexityWeight * ASSISTANCE_SCORE[t.assistance];
    if (t.firstAttemptCorrect) correctWeight += t.complexityWeight;
    if (t.critical && t.assistance !== "independent") criticalNotIndependentIds.push(t.id);
  }
  const autonomyPct = round2(autonomyWeighted / totalWeight);
  const practicalCompetencePct = round2((correctWeight / totalWeight) * 100);
  const combinedPct = round2(0.6 * autonomyPct + 0.4 * practicalCompetencePct);
  const level =
    autonomyPct >= 80 && practicalCompetencePct >= 75 && criticalNotIndependentIds.length === 0
      ? "autonomous"
      : autonomyPct >= 60 && practicalCompetencePct >= 60
        ? "supervised"
        : autonomyPct >= 40
          ? "supported"
          : "dependent";
  return {
    autonomyPct,
    practicalCompetencePct,
    combinedPct,
    level,
    criticalNotIndependentIds,
    taskCount: tasks.length,
  };
}

// ---------------------------------------------------------------- S08-07
export interface PassportEntry {
  id: string;
  competencyId: string;
  hours: number;
  assessedScorePct: number;
  evidenceId: string;
  verified: boolean;
  expiresOn: string; // ISO date yyyy-mm-dd
}

export interface PassportResult {
  ready: boolean;
  coveragePct: number;
  coveredCompetencyIds: string[];
  missingCompetencyIds: string[];
  verifiedHours: number;
  weightedScorePct: number | null;
  unverifiedEntryIds: string[];
  expiredEntryIds: string[];
  duplicateEvidenceEntryIds: string[];
}

/**
 * Digital experience passport. Only verified, unexpired entries with
 * unique evidence count toward coverage, hours and score; unverified,
 * expired and duplicate-evidence entries are named and excluded, never
 * silently credited. Ready means every required competency covered and
 * the verified-hours floor met.
 */
export function assessExperiencePassport(input: {
  asOf: string;
  requiredCompetencyIds: string[];
  minVerifiedHours: number;
  entries: PassportEntry[];
}): PassportResult {
  if (input.requiredCompetencyIds.length === 0) {
    throw new Error("requiredCompetencyIds must not be empty");
  }
  if (!(input.minVerifiedHours >= 0)) throw new Error("minVerifiedHours must not be negative");
  assertUniqueIds(input.entries.map((e) => e.id), "passport entry");
  const seenEvidence = new Set<string>();
  const unverifiedEntryIds: string[] = [];
  const expiredEntryIds: string[] = [];
  const duplicateEvidenceEntryIds: string[] = [];
  const covered = new Set<string>();
  let verifiedHours = 0;
  let scoreWeighted = 0;
  for (const e of input.entries) {
    if (!(e.hours > 0)) throw new Error(`hours for ${e.id} must be positive`);
    assertPct(e.assessedScorePct, `assessedScorePct for ${e.id}`);
    if (seenEvidence.has(e.evidenceId)) {
      duplicateEvidenceEntryIds.push(e.id);
      continue;
    }
    seenEvidence.add(e.evidenceId);
    if (!e.verified) {
      unverifiedEntryIds.push(e.id);
      continue;
    }
    if (e.expiresOn < input.asOf) {
      expiredEntryIds.push(e.id);
      continue;
    }
    covered.add(e.competencyId);
    verifiedHours += e.hours;
    scoreWeighted += e.hours * e.assessedScorePct;
  }
  const coveredCompetencyIds = input.requiredCompetencyIds.filter((id) => covered.has(id));
  const missingCompetencyIds = input.requiredCompetencyIds.filter((id) => !covered.has(id));
  return {
    ready: missingCompetencyIds.length === 0 && verifiedHours >= input.minVerifiedHours,
    coveragePct: round2((coveredCompetencyIds.length / input.requiredCompetencyIds.length) * 100),
    coveredCompetencyIds,
    missingCompetencyIds,
    verifiedHours,
    weightedScorePct: verifiedHours > 0 ? round2(scoreWeighted / verifiedHours) : null,
    unverifiedEntryIds,
    expiredEntryIds,
    duplicateEvidenceEntryIds,
  };
}

// ---------------------------------------------------------------- S08-10
export interface TalentCandidate {
  anonymousId: string;
  countryCode: string;
  masteryPct: number;
  skillLevels: Record<string, number>;
  consentExpiresOn: string | null; // null = no consent given
  available: boolean;
}

export interface TalentSearchResult {
  shortlistIds: string[];
  waitlistIds: string[];
  scorePctByCandidate: Record<string, number>;
  exclusionReasonsByCandidate: Record<string, string[]>;
  identitiesExposed: false;
  contactViaPlatformOnly: true;
}

/**
 * Employer talent portal. Candidates appear under anonymous ids only,
 * only with unexpired consent, in the searched country, available, and
 * above the mastery and skill floors. Every exclusion is named; a
 * strong candidate without consent is excluded, never shown.
 */
export function searchTalent(input: {
  asOf: string;
  countryCode: string;
  minMasteryPct: number;
  requiredSkills: { skillId: string; minLevel: number }[];
  limit: number;
  candidates: TalentCandidate[];
}): TalentSearchResult {
  if (!Number.isInteger(input.limit) || input.limit < 1) {
    throw new Error("limit must be a positive integer");
  }
  assertPct(input.minMasteryPct, "minMasteryPct");
  if (input.requiredSkills.length === 0) throw new Error("requiredSkills must not be empty");
  assertUniqueIds(input.candidates.map((c) => c.anonymousId), "talent candidate");
  const scorePctByCandidate: Record<string, number> = {};
  const exclusionReasonsByCandidate: Record<string, string[]> = {};
  const eligible: { id: string; score: number }[] = [];
  for (const c of input.candidates) {
    assertPct(c.masteryPct, `masteryPct for ${c.anonymousId}`);
    const reasons: string[] = [];
    if (c.consentExpiresOn === null) reasons.push("no-consent");
    else if (c.consentExpiresOn < input.asOf) reasons.push("consent-expired");
    if (c.countryCode !== input.countryCode) reasons.push("country-mismatch");
    if (!c.available) reasons.push("not-available");
    if (c.masteryPct < input.minMasteryPct) reasons.push("mastery-below-minimum");
    let matchTotal = 0;
    for (const s of input.requiredSkills) {
      assertLevel(s.minLevel, `minLevel for ${s.skillId}`);
      const level = c.skillLevels[s.skillId] ?? 0;
      assertLevel(level, `skill ${s.skillId} for ${c.anonymousId}`);
      if (level < s.minLevel) reasons.push(`skill-below-minimum:${s.skillId}`);
      matchTotal += (Math.min(level, 5) / 5) * 100;
    }
    const matchPct = matchTotal / input.requiredSkills.length;
    const score = round2(0.6 * matchPct + 0.4 * c.masteryPct);
    scorePctByCandidate[c.anonymousId] = score;
    if (reasons.length > 0) exclusionReasonsByCandidate[c.anonymousId] = reasons;
    else eligible.push({ id: c.anonymousId, score });
  }
  eligible.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    shortlistIds: eligible.slice(0, input.limit).map((e) => e.id),
    waitlistIds: eligible.slice(input.limit).map((e) => e.id),
    scorePctByCandidate,
    exclusionReasonsByCandidate,
    identitiesExposed: false,
    contactViaPlatformOnly: true,
  };
}

// ---------------------------------------------------------------- S08-11
export interface CareerGapSkill {
  skillId: string;
  currentLevel: number;
  requiredLevel: number;
  weight: number;
  weeksPerLevel: number;
  prerequisiteSkillIds: string[];
}

export interface RecommendationAction {
  skillId: string;
  gapLevels: number;
  priority: number;
  estimatedWeeks: number;
  blockedBySkillIds: string[];
}

export interface RecommendationResult {
  readinessPct: number;
  actions: RecommendationAction[];
  nextActionSkillId: string | null;
  sequentialWeeks: number;
  parallelWeeks: number;
}

/**
 * Personal career recommendations from the measured gap to a target
 * role. Priority is gap x weight; a skill whose prerequisite also has a
 * gap is sequenced after it and named as blocked until then. Skills
 * already at the required level produce no action. The parallel
 * estimate is the longest prerequisite chain, never the naive sum.
 */
export function recommendCareerActions(skills: CareerGapSkill[]): RecommendationResult {
  if (skills.length === 0) throw new Error("skills must not be empty");
  assertUniqueIds(skills.map((s) => s.skillId), "skill");
  const byId = new Map(skills.map((s) => [s.skillId, s]));
  let attained = 0;
  let required = 0;
  const gaps = new Map<string, number>();
  for (const s of skills) {
    assertLevel(s.currentLevel, `currentLevel for ${s.skillId}`);
    assertLevel(s.requiredLevel, `requiredLevel for ${s.skillId}`);
    if (!(s.weight > 0)) throw new Error(`weight for ${s.skillId} must be positive`);
    if (!(s.weeksPerLevel > 0)) throw new Error(`weeksPerLevel for ${s.skillId} must be positive`);
    for (const p of s.prerequisiteSkillIds) {
      if (!byId.has(p)) throw new Error(`unknown prerequisite ${p} for ${s.skillId}`);
    }
    attained += s.weight * Math.min(s.currentLevel, s.requiredLevel);
    required += s.weight * s.requiredLevel;
    if (s.requiredLevel > s.currentLevel) gaps.set(s.skillId, s.requiredLevel - s.currentLevel);
  }
  const readinessPct = required > 0 ? round2((attained / required) * 100) : 100;

  const ordered: RecommendationAction[] = [];
  const placed = new Set<string>();
  const remaining = new Set(gaps.keys());
  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) =>
      byId.get(id)!.prerequisiteSkillIds.every((p) => !gaps.has(p) || placed.has(p)),
    );
    if (ready.length === 0) throw new Error("prerequisite cycle among gap skills");
    ready.sort((a, b) => {
      const pa = gaps.get(a)! * byId.get(a)!.weight;
      const pb = gaps.get(b)! * byId.get(b)!.weight;
      return pb - pa || gaps.get(b)! - gaps.get(a)! || a.localeCompare(b);
    });
    const next = ready[0];
    const s = byId.get(next)!;
    ordered.push({
      skillId: next,
      gapLevels: gaps.get(next)!,
      priority: round2(gaps.get(next)! * s.weight),
      estimatedWeeks: round2(gaps.get(next)! * s.weeksPerLevel),
      blockedBySkillIds: s.prerequisiteSkillIds.filter((p) => gaps.has(p)),
    });
    placed.add(next);
    remaining.delete(next);
  }

  const chainWeeks = (id: string, seen: Set<string>): number => {
    if (seen.has(id)) return 0;
    seen.add(id);
    const s = byId.get(id)!;
    const own = gaps.has(id) ? gaps.get(id)! * s.weeksPerLevel : 0;
    const deps = s.prerequisiteSkillIds
      .filter((p) => gaps.has(p))
      .map((p) => chainWeeks(p, new Set(seen)));
    return own + (deps.length > 0 ? Math.max(...deps) : 0);
  };
  return {
    readinessPct,
    actions: ordered,
    nextActionSkillId: ordered.length > 0 ? ordered[0].skillId : null,
    sequentialWeeks: round2(ordered.reduce((sum, a) => sum + a.estimatedWeeks, 0)),
    parallelWeeks: round2(
      ordered.length > 0 ? Math.max(...ordered.map((a) => chainWeeks(a.skillId, new Set()))) : 0,
    ),
  };
}
