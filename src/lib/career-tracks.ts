/**
 * Scoring, mock-exam assembly, readiness gate and certificate evidence for
 * the non-accountant and CMA-foundation tracks. Pure and deterministic so
 * the same functions can re-score server-side before any certificate is
 * issued — a client-supplied score must never be trusted (same rule as
 * practice-evidence.ts).
 */
import {
  CAREER_TRACKS,
  TRACK_IP_DISCLAIMER,
  TRACK_QUESTIONS,
  getTrack,
  type TrackId,
  type TrackQuestion,
} from "@/data/career-tracks";

export const MOCK_PASS_THRESHOLD = 75;
export const MODULE_FLOOR = 50;
export const READINESS_MIN_MOCKS = 2;

export function questionsForTrack(trackId: TrackId): TrackQuestion[] {
  return TRACK_QUESTIONS.filter((q) => q.trackId === trackId);
}

/** Deterministic seeded shuffle (mulberry32) — same seed, same exam. */
function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed >>> 0 || 1;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Balanced mock exam: round-robin across modules so every module is
 * represented before any module repeats. Defaults to the whole bank.
 */
export function buildMockExam(
  trackId: TrackId,
  seed = 42,
  count?: number,
): TrackQuestion[] {
  const track = getTrack(trackId);
  if (!track) return [];
  const bank = questionsForTrack(trackId);
  const byModule = track.modules.map((mod) =>
    seededShuffle(bank.filter((q) => q.moduleId === mod.id), seed + mod.id.length),
  );
  const picked: TrackQuestion[] = [];
  let round = 0;
  while (picked.length < bank.length) {
    let progressed = false;
    for (const list of byModule) {
      if (list[round]) {
        picked.push(list[round]);
        progressed = true;
      }
    }
    if (!progressed) break;
    round++;
  }
  return count ? picked.slice(0, Math.max(1, count)) : picked;
}

export type MockResult = {
  trackId: TrackId;
  total: number;
  correct: number;
  scorePct: number;
  passed: boolean;
  byModule: { moduleId: string; total: number; correct: number; scorePct: number }[];
  weakModules: string[];
};

/** answers: questionId -> chosen option index. Unknown ids are ignored. */
export function scoreMockExam(
  trackId: TrackId,
  answers: Record<string, number>,
  exam: TrackQuestion[] = questionsForTrack(trackId),
): MockResult {
  const track = getTrack(trackId);
  const byModule = (track?.modules ?? []).map((mod) => {
    const qs = exam.filter((q) => q.moduleId === mod.id);
    const correct = qs.filter((q) => answers[q.id] === q.correct).length;
    return {
      moduleId: mod.id,
      total: qs.length,
      correct,
      scorePct: qs.length ? Math.round((correct / qs.length) * 100) : 0,
    };
  });
  const correct = exam.filter((q) => answers[q.id] === q.correct).length;
  const scorePct = exam.length ? Math.round((correct / exam.length) * 100) : 0;
  return {
    trackId,
    total: exam.length,
    correct,
    scorePct,
    passed: scorePct >= MOCK_PASS_THRESHOLD,
    byModule,
    weakModules: byModule
      .filter((m) => m.total > 0 && m.scorePct < MODULE_FLOOR)
      .map((m) => m.moduleId),
  };
}

export type ReadinessGate = {
  ready: boolean;
  reasons: { ar: string; en: string }[];
  bestMockPct: number | null;
  mocksTaken: number;
};

/**
 * Readiness gate — honest, not a guarantee: at least READINESS_MIN_MOCKS
 * attempts, best mock >= 75%, and no module below the floor in the best
 * attempt. Passing means "ready to attempt the next step", never a promise
 * about any external exam.
 */
export function evaluateReadiness(results: MockResult[]): ReadinessGate {
  const reasons: { ar: string; en: string }[] = [];
  const best = results.length
    ? [...results].sort((a, b) => b.scorePct - a.scorePct)[0]
    : null;
  if (results.length < READINESS_MIN_MOCKS) {
    reasons.push({
      ar: `أكمل ${READINESS_MIN_MOCKS} امتحانات تجريبية على الأقل (أنجزت ${results.length}).`,
      en: `Complete at least ${READINESS_MIN_MOCKS} mock exams (done ${results.length}).`,
    });
  }
  if (!best || best.scorePct < MOCK_PASS_THRESHOLD) {
    reasons.push({
      ar: `حقق ${MOCK_PASS_THRESHOLD}% على الأقل في امتحان تجريبي (أفضل نتيجة ${best?.scorePct ?? 0}%).`,
      en: `Score at least ${MOCK_PASS_THRESHOLD}% on a mock (best ${best?.scorePct ?? 0}%).`,
    });
  }
  if (best && best.weakModules.length > 0) {
    reasons.push({
      ar: `ارفع الوحدات الضعيفة فوق ${MODULE_FLOOR}%: ${best.weakModules.join("، ")}.`,
      en: `Lift weak modules above ${MODULE_FLOOR}%: ${best.weakModules.join(", ")}.`,
    });
  }
  return {
    ready: reasons.length === 0,
    reasons,
    bestMockPct: best?.scorePct ?? null,
    mocksTaken: results.length,
  };
}

export type TrackAttemptEvidence = {
  trackId: TrackId;
  scorePct: number;
  correct: number;
  total: number;
  weakModules: string[];
  takenAt: string;
  /** true only when re-scored by a server function; local attempts stay false */
  serverVerified: boolean;
};

/** Certificate-ready evidence rows (one per track with attempts). */
export function buildTrackEvidence(attempts: TrackAttemptEvidence[]) {
  return CAREER_TRACKS.map((track) => {
    const mine = attempts.filter((a) => a.trackId === track.id);
    if (!mine.length) return null;
    const best = [...mine].sort((a, b) => b.scorePct - a.scorePct)[0];
    const gate = evaluateReadiness(
      mine.map((a) => ({
        trackId: a.trackId,
        total: a.total,
        correct: a.correct,
        scorePct: a.scorePct,
        passed: a.scorePct >= MOCK_PASS_THRESHOLD,
        byModule: [],
        weakModules: a.weakModules,
      })),
    );
    return {
      trackId: track.id,
      name_ar: track.name.ar,
      name_en: track.name.en,
      modules: track.modules.length,
      mockAttempts: mine.length,
      bestMockPct: best.scorePct,
      bestMockAt: best.takenAt,
      readinessGatePassed: gate.ready,
      serverVerified: mine.some((a) => a.serverVerified),
      disclaimer_ar: TRACK_IP_DISCLAIMER.ar,
      disclaimer_en: TRACK_IP_DISCLAIMER.en,
    };
  }).filter((r): r is NonNullable<typeof r> => r !== null);
}

export type TrackEvidenceRow = ReturnType<typeof buildTrackEvidence>[number];

/** Bank integrity: bilingual completeness, valid keys, module coverage. */
export function validateQuestionBank(): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const q of TRACK_QUESTIONS) {
    if (ids.has(q.id)) errors.push(`duplicate id ${q.id}`);
    ids.add(q.id);
    const track = getTrack(q.trackId);
    if (!track) errors.push(`${q.id}: unknown track`);
    else if (!track.modules.some((m) => m.id === q.moduleId))
      errors.push(`${q.id}: module ${q.moduleId} not in track`);
    if (q.options.ar.length !== 4 || q.options.en.length !== 4)
      errors.push(`${q.id}: must have 4 options in each language`);
    if (q.correct < 0 || q.correct > 3) errors.push(`${q.id}: bad correct index`);
    if (!q.prompt.ar || !q.prompt.en || !q.explanation.ar || !q.explanation.en)
      errors.push(`${q.id}: missing bilingual text`);
  }
  for (const track of CAREER_TRACKS) {
    for (const mod of track.modules) {
      const n = TRACK_QUESTIONS.filter(
        (q) => q.trackId === track.id && q.moduleId === mod.id,
      ).length;
      if (n < 2) errors.push(`${mod.id}: only ${n} questions`);
    }
  }
  return errors;
}
