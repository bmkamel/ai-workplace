/**
 * Thin-route deepening (batch 1): pure logic behind /achievements,
 * /cohorts, /case-study and /mentors. No schema change — every function
 * works on rows the existing tables already hold, and the server
 * functions in thin-routes.functions.ts re-run the same grading so a
 * client can never supply its own score.
 */
export type Bilingual = { ar: string; en: string };

/* ---------------- Achievements: thresholds, levels, progress -------- */

export const ACHIEVEMENT_THRESHOLDS = [1, 5, 10, 25, 50, 100] as const;

export const ACHIEVEMENT_LEVEL_NAMES: Bilingual[] = [
  { ar: "لم تبدأ بعد", en: "Not started" },
  { ar: "الخطوة الأولى", en: "First step" },
  { ar: "ممارس منتظم", en: "Regular practitioner" },
  { ar: "ممارس متمكن", en: "Proficient practitioner" },
  { ar: "خبير ممارسة", en: "Practice expert" },
  { ar: "مرجع مهني", en: "Professional reference" },
  { ar: "قمة الإتقان", en: "Mastery peak" },
];

export type AchievementProgress = {
  value: number;
  /** 0 = not started, 1..6 = thresholds reached. */
  level: number;
  levelName: Bilingual;
  nextThreshold: number | null;
  remaining: number;
  /** 0-100 progress from the current threshold toward the next one. */
  percentToNext: number;
};

export function achievementProgress(rawValue: number): AchievementProgress {
  const value = Math.max(0, Number.isFinite(rawValue) ? rawValue : 0);
  let level = 0;
  for (const t of ACHIEVEMENT_THRESHOLDS) if (value >= t) level += 1;
  const current = level === 0 ? 0 : ACHIEVEMENT_THRESHOLDS[level - 1];
  const next =
    level < ACHIEVEMENT_THRESHOLDS.length
      ? ACHIEVEMENT_THRESHOLDS[level]
      : null;
  const percentToNext =
    next === null
      ? 100
      : Math.min(
          100,
          Math.max(0, Math.round(((value - current) / (next - current)) * 100)),
        );
  return {
    value,
    level,
    levelName: ACHIEVEMENT_LEVEL_NAMES[level],
    nextThreshold: next,
    remaining: next === null ? 0 : Math.max(0, next - value),
    percentToNext,
  };
}

/* ---------------- Cohorts: seats and weekly leaderboard ------------- */

export type CohortSeats = {
  capacity: number | null;
  enrolled: number;
  remaining: number | null;
  full: boolean;
  percentFull: number | null;
};

export function cohortSeats(
  capacity: number | null | undefined,
  enrolled: number,
): CohortSeats {
  const count = Math.max(0, Math.floor(enrolled) || 0);
  if (!capacity || capacity <= 0) {
    return { capacity: null, enrolled: count, remaining: null, full: false, percentFull: null };
  }
  const remaining = Math.max(0, capacity - count);
  return {
    capacity,
    enrolled: count,
    remaining,
    full: remaining === 0,
    percentFull: Math.min(100, Math.round((count / capacity) * 100)),
  };
}

export type LeaderboardRow = { weeklyXp: number; isMe: boolean };
export type RankedRow = LeaderboardRow & { rank: number };

/** Rank by weekly XP descending; equal XP shares the better rank. */
export function rankLeaderboard(rows: LeaderboardRow[]): RankedRow[] {
  const sorted = [...rows].sort((a, b) => b.weeklyXp - a.weeklyXp);
  return sorted.map((row, i) => ({
    ...row,
    rank:
      i > 0 && sorted[i - 1].weeklyXp === row.weeklyXp
        ? // same rank as previous (recomputed below via first index)
          sorted.findIndex((r) => r.weeklyXp === row.weeklyXp) + 1
        : i + 1,
  }));
}

/* ---------------- Mentors: booking state ---------------------------- */

export type MentorBookingState =
  | "open"
  | "mine"
  | "booked-by-other"
  | "past"
  | "cancelled";

export function mentorBookingState(
  session: { status: string; scheduledAt: string; menteeId: string | null },
  userId: string | null,
  nowIso: string,
): { state: MentorBookingState; canBook: boolean; canCancel: boolean } {
  const starts = Date.parse(session.scheduledAt);
  const now = Date.parse(nowIso);
  const isPast = Number.isFinite(starts) && Number.isFinite(now) && starts <= now;
  if (session.status === "cancelled") {
    return { state: "cancelled", canBook: false, canCancel: false };
  }
  if (userId && session.menteeId === userId) {
    return { state: "mine", canBook: false, canCancel: !isPast };
  }
  if (isPast) return { state: "past", canBook: false, canCancel: false };
  if (session.status === "open" && !session.menteeId) {
    return { state: "open", canBook: true, canCancel: false };
  }
  return { state: "booked-by-other", canBook: false, canCancel: false };
}

/* ---------------- Case study: deterministic rubric grading ---------- */

const ACCOUNTING_KEYWORDS = [
  "ifrs", "ias", "معيار", "إيراد", "أصل", "التزام", "قيد", "إفصاح",
  "قياس", "اعتراف", "مخصص", "انخفاض", "قيمة عادلة", "استهلاك",
  "revenue", "asset", "liability", "journal", "disclosure",
  "recognition", "measurement", "provision", "impairment", "fair value",
];

export type CaseStudyGrade = {
  score: number;
  passed: boolean;
  answeredCount: number;
  questionCount: number;
  coveredTopics: string[];
  missedTopics: string[];
  feedback: Bilingual;
};

export const CASE_STUDY_PASS_THRESHOLD = 70;
const MIN_ANSWER_CHARS = 40;
const DEPTH_TARGET_CHARS = 400;

/**
 * Transparent rubric (the UI labels it as such): completion 40,
 * depth of reasoning 30, coverage of the case's IFRS topics (or core
 * accounting vocabulary when the case lists none) 30.
 */
export function gradeCaseStudy(
  questions: string[],
  answers: string[],
  topics: string[],
): CaseStudyGrade {
  const questionCount = questions.length;
  const trimmed = questions.map((_, i) => (answers[i] ?? "").trim());
  const answered = trimmed.filter((a) => a.length >= MIN_ANSWER_CHARS);
  const answeredCount = answered.length;
  const completion =
    questionCount === 0 ? 0 : (answeredCount / questionCount) * 40;
  const avgChars =
    answeredCount === 0
      ? 0
      : answered.reduce((s, a) => s + a.length, 0) / answeredCount;
  const depth = Math.min(1, avgChars / DEPTH_TARGET_CHARS) * 30;

  const haystack = trimmed.join(" \n ").toLowerCase();
  const targets = topics.filter((t) => t.trim().length > 0);
  let coveredTopics: string[] = [];
  let missedTopics: string[] = [];
  let coverage: number;
  if (targets.length > 0) {
    coveredTopics = targets.filter((t) => haystack.includes(t.toLowerCase()));
    missedTopics = targets.filter((t) => !coveredTopics.includes(t));
    coverage = (coveredTopics.length / targets.length) * 30;
  } else {
    const hits = ACCOUNTING_KEYWORDS.filter((k) =>
      haystack.includes(k.toLowerCase()),
    ).length;
    coverage = Math.min(1, hits / 6) * 30;
  }

  const score = Math.round(completion + depth + coverage);
  const passed = score >= CASE_STUDY_PASS_THRESHOLD;
  const feedback: Bilingual = passed
    ? {
        ar: "إجابة مكتملة ومؤسسة على المعايير. راجع أي موضوع لم تغطه، ثم انتقل إلى حالة جديدة لتثبيت المهارة.",
        en: "A complete, standards-based answer. Review any topic you missed, then move to a new case to consolidate the skill.",
      }
    : {
        ar: "إجابتك تحتاج إلى استكمال: أجب عن كل سؤال بفقرة واضحة، واذكر المعيار المحاسبي ذا الصلة، واشرح أثر المعالجة في القوائم المالية والإفصاح.",
        en: "Your answer needs completion: answer every question in a clear paragraph, name the relevant standard, and explain the effect on the financial statements and disclosure.",
      };
  return {
    score,
    passed,
    answeredCount,
    questionCount,
    coveredTopics,
    missedTopics,
    feedback,
  };
}
