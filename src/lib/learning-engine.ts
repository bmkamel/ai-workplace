// Pure learning engine for IR-01 ECS-S07-09/12/13/14.
// Training simulation only: it diagnoses stated answers, plans retraining
// from stated error causes, adapts item difficulty by stated rules and
// gates educational content before publication. It never claims a live
// AI diagnosis, an accredited level, or published content that has not
// passed every gate. A blocking gap is named, never averaged away.

const round2 = (n: number) => Math.round(n * 100) / 100;

function requireFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) throw new Error(`${name} must be a finite number`);
}

// ------------------------------------------------------- S07-09 diagnostic

export interface DiagnosticTopic {
  id: string;
  weight: number;
  correct: number;
  total: number;
  prerequisiteIds: string[];
}

export type LearnerLevel = "foundation" | "developing" | "proficient" | "advanced";

export interface LearnerDiagnosis {
  masteryPctByTopic: Record<string, number | null>;
  overallPct: number | null;
  level: LearnerLevel | null;
  weakestTopicId: string | null;
  /** Earliest unmastered topic whose prerequisites are all mastered. */
  startTopicId: string | null;
  /** Unmastered topics that cannot start yet: a prerequisite is unmastered. */
  blockedTopicIds: string[];
  totalQuestions: number;
  /** Fewer than 10 answered questions cannot support a firm level. */
  conclusive: boolean;
}

export const MASTERY_PCT = 70;

export function diagnoseLearner(topics: DiagnosticTopic[]): LearnerDiagnosis {
  const mastery: Record<string, number | null> = {};
  let weighted = 0;
  let weightSum = 0;
  let totalQuestions = 0;
  for (const t of topics) {
    requireFinite("weight", t.weight);
    if (t.weight <= 0) throw new Error(`topic ${t.id} weight must be positive`);
    if (t.correct < 0 || t.total < 0 || t.correct > t.total) {
      throw new Error(`topic ${t.id} correct must be between 0 and total`);
    }
    mastery[t.id] = t.total === 0 ? null : round2((t.correct / t.total) * 100);
    totalQuestions += t.total;
    if (mastery[t.id] !== null) {
      weighted += t.weight * (mastery[t.id] as number);
      weightSum += t.weight;
    }
  }
  const overallPct = weightSum === 0 ? null : round2(weighted / weightSum);
  const level: LearnerLevel | null =
    overallPct === null ? null
    : overallPct < 40 ? "foundation"
    : overallPct < MASTERY_PCT ? "developing"
    : overallPct < 85 ? "proficient"
    : "advanced";
  const mastered = (id: string) => mastery[id] !== null && mastery[id] !== undefined && (mastery[id] as number) >= MASTERY_PCT;
  let weakestTopicId: string | null = null;
  let weakest = Infinity;
  for (const t of topics) {
    const m = mastery[t.id];
    if (m !== null && m < weakest) { weakest = m; weakestTopicId = t.id; }
  }
  let startTopicId: string | null = null;
  const blockedTopicIds: string[] = [];
  for (const t of topics) {
    if (mastered(t.id)) continue;
    if (t.prerequisiteIds.every(mastered)) {
      if (startTopicId === null) startTopicId = t.id;
    } else {
      blockedTopicIds.push(t.id);
    }
  }
  return {
    masteryPctByTopic: mastery,
    overallPct,
    level,
    weakestTopicId,
    startTopicId,
    blockedTopicIds,
    totalQuestions,
    conclusive: totalQuestions >= 10,
  };
}

// ------------------------------------------- S07-12 errors and retraining

export type ErrorCause = "concept" | "calculation" | "reading" | "procedure";

export interface LearnerError {
  id: string;
  topicId: string;
  cause: ErrorCause;
  /** Why the answer was wrong, in the learner's own review. */
  explanationRecorded: boolean;
  correctiveActionRecorded: boolean;
}

export interface RetrainingPlan {
  totalErrors: number;
  errorsByCause: Record<ErrorCause, number>;
  dominantCause: ErrorCause | null;
  /** Errors with no recorded explanation or corrective action. */
  unreviewedErrorIds: string[];
  /** Topics where the same cause repeats at least 3 times. */
  repeatCauseTopicIds: string[];
  /** Cleared only after 3 consecutive correct new cases on the topic. */
  clearedTopicIds: string[];
  stillTrainingTopicIds: string[];
  /** Spaced retraining days from today for topics still in training. */
  scheduleDays: number[];
}

export function planRetraining(input: {
  errors: LearnerError[];
  /** New-case results per topic, oldest first. */
  retrainResults: Record<string, boolean[]>;
}): RetrainingPlan {
  const errorsByCause: Record<ErrorCause, number> = { concept: 0, calculation: 0, reading: 0, procedure: 0 };
  const unreviewedErrorIds: string[] = [];
  const causeCountByTopic = new Map<string, number>();
  const topicsWithErrors: string[] = [];
  for (const e of input.errors) {
    errorsByCause[e.cause] += 1;
    if (!e.explanationRecorded || !e.correctiveActionRecorded) unreviewedErrorIds.push(e.id);
    const key = `${e.topicId}:${e.cause}`;
    causeCountByTopic.set(key, (causeCountByTopic.get(key) ?? 0) + 1);
    if (!topicsWithErrors.includes(e.topicId)) topicsWithErrors.push(e.topicId);
  }
  let dominantCause: ErrorCause | null = null;
  let dominantCount = 0;
  (Object.keys(errorsByCause) as ErrorCause[]).forEach((cause) => {
    if (errorsByCause[cause] > dominantCount) { dominantCount = errorsByCause[cause]; dominantCause = cause; }
  });
  const repeatCauseTopicIds: string[] = [];
  causeCountByTopic.forEach((count, key) => {
    const topicId = key.split(":")[0];
    if (count >= 3 && !repeatCauseTopicIds.includes(topicId)) repeatCauseTopicIds.push(topicId);
  });
  const clearedTopicIds: string[] = [];
  const stillTrainingTopicIds: string[] = [];
  for (const topicId of topicsWithErrors) {
    const results = input.retrainResults[topicId] ?? [];
    const lastThree = results.slice(-3);
    const cleared = lastThree.length === 3 && lastThree.every(Boolean) && !unreviewedErrorIds.some(
      (id) => input.errors.find((e) => e.id === id)?.topicId === topicId,
    );
    (cleared ? clearedTopicIds : stillTrainingTopicIds).push(topicId);
  }
  return {
    totalErrors: input.errors.length,
    errorsByCause,
    dominantCause,
    unreviewedErrorIds,
    repeatCauseTopicIds,
    clearedTopicIds,
    stillTrainingTopicIds,
    scheduleDays: stillTrainingTopicIds.length === 0 ? [] : [1, 3, 7, 14],
  };
}

// ------------------------------------------------- S07-13 adaptive testing

export interface AdaptiveItem {
  id: string;
  topicId: string;
  difficulty: number; // 1..5
}

export interface AdaptiveSession {
  levelPath: number[];
  finalLevel: number;
  correctCount: number;
  accuracyPct: number | null;
  /** Next unseen item at the closest difficulty; never a repeat. */
  nextItemId: string | null;
  bankExhausted: boolean;
}

/**
 * Staircase rule, stated plainly: two consecutive correct answers raise
 * the level by one (maximum 5); one wrong answer lowers it by one
 * (minimum 1) and resets the streak. The next item is always a new case:
 * an unseen item whose difficulty is closest to the final level.
 */
export function runAdaptiveSession(input: {
  startLevel: number;
  results: boolean[];
  bank: AdaptiveItem[];
  seenItemIds: string[];
}): AdaptiveSession {
  if (!Number.isInteger(input.startLevel) || input.startLevel < 1 || input.startLevel > 5) {
    throw new Error("startLevel must be an integer between 1 and 5");
  }
  let level = input.startLevel;
  let streak = 0;
  let correctCount = 0;
  const levelPath = [level];
  for (const correct of input.results) {
    if (correct) {
      correctCount += 1;
      streak += 1;
      if (streak === 2) { level = Math.min(5, level + 1); streak = 0; }
    } else {
      level = Math.max(1, level - 1);
      streak = 0;
    }
    levelPath.push(level);
  }
  const seen = new Set(input.seenItemIds);
  const unseen = input.bank.filter((item) => !seen.has(item.id));
  let nextItemId: string | null = null;
  let bestDistance = Infinity;
  for (const item of [...unseen].sort((a, b) => a.id.localeCompare(b.id))) {
    const distance = Math.abs(item.difficulty - level);
    if (distance < bestDistance) { bestDistance = distance; nextItemId = item.id; }
  }
  return {
    levelPath,
    finalLevel: level,
    correctCount,
    accuracyPct: input.results.length === 0 ? null : round2((correctCount / input.results.length) * 100),
    nextItemId,
    bankExhausted: unseen.length === 0,
  };
}

// ------------------------------------------- S07-14 content factory gate

export interface ContentUnit {
  id: string;
  claimedPublished: boolean;
  objectivesRecorded: boolean;
  sectionsTotal: number;
  sectionsComplete: number;
  gradedTasksTotal: number;
  gradedTasksWithVerifiedKeys: number;
  officialSourcesCited: boolean;
  arabicComplete: boolean;
  englishComplete: boolean;
  reviewerName: string | null;
  reviewedDate: string | null;
  /** Honest video state; a planned video is never shown as published. */
  videoState: "planned" | "scripted" | "rendered" | "reviewed" | "published";
}

export interface ContentGateResult {
  publishable: boolean;
  /** A claimed publication that fails any gate reports as not published. */
  reportedPublished: boolean;
  completenessPct: number;
  gaps: string[];
}

export function assessContentUnit(unit: ContentUnit): ContentGateResult {
  if (unit.sectionsTotal < 0 || unit.sectionsComplete < 0 || unit.sectionsComplete > unit.sectionsTotal) {
    throw new Error("sectionsComplete must be between 0 and sectionsTotal");
  }
  if (unit.gradedTasksTotal < 0 || unit.gradedTasksWithVerifiedKeys < 0 || unit.gradedTasksWithVerifiedKeys > unit.gradedTasksTotal) {
    throw new Error("gradedTasksWithVerifiedKeys must be between 0 and gradedTasksTotal");
  }
  const gaps: string[] = [];
  if (!unit.objectivesRecorded) gaps.push("objectives-missing");
  if (unit.sectionsTotal === 0 || unit.sectionsComplete < unit.sectionsTotal) gaps.push("sections-incomplete");
  if (unit.gradedTasksTotal === 0) gaps.push("no-graded-tasks");
  else if (unit.gradedTasksWithVerifiedKeys < unit.gradedTasksTotal) gaps.push("unverified-answer-keys");
  if (!unit.officialSourcesCited) gaps.push("official-sources-missing");
  if (!unit.arabicComplete) gaps.push("arabic-incomplete");
  if (!unit.englishComplete) gaps.push("english-incomplete");
  if (!unit.reviewerName || !unit.reviewedDate) gaps.push("independent-review-missing");
  const checks = [
    unit.objectivesRecorded,
    unit.sectionsTotal > 0 && unit.sectionsComplete === unit.sectionsTotal,
    unit.gradedTasksTotal > 0 && unit.gradedTasksWithVerifiedKeys === unit.gradedTasksTotal,
    unit.officialSourcesCited,
    unit.arabicComplete,
    unit.englishComplete,
    Boolean(unit.reviewerName && unit.reviewedDate),
  ];
  const publishable = gaps.length === 0;
  return {
    publishable,
    reportedPublished: unit.claimedPublished && publishable,
    completenessPct: round2((checks.filter(Boolean).length / checks.length) * 100),
    gaps,
  };
}
