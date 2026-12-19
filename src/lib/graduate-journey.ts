/**
 * Clean graduate journey — pure entry/progress rules (IR-18).
 *
 * These rules are deliberately framework-free so the exact behaviour a
 * fresh graduate hits (where signup lands, where the confirmation email
 * returns to, and what counts as a completed journey stage) is unit
 * tested without a live account. Live proof still requires a fresh
 * account on an isolated environment; see
 * docs/graduate-journey-e2e-contract.md.
 */

export type AuthMode = "signin" | "signup";
export type AuthTrack = "pro" | "teens";

/** Internal paths only: no protocol-relative, backslash, or control chars. */
export function safeInternalPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const path = value.trim();
  if (path.length === 0 || path.length > 200) return null;
  if (!path.startsWith("/") || path.startsWith("//")) return null;
  if (/[\\\u0000-\u001f\u007f]/.test(path)) return null;
  return path;
}

/**
 * Where a learner lands after authentication.
 *
 * A fresh professional signup must enter onboarding (country + industry +
 * level) — previously a direct /auth signup landed on the CV builder and
 * the virtual-employment journey never started unless the homepage link
 * happened to carry ?redirect=/onboarding. An explicit safe redirect
 * still wins; teens keep their own track; sign-in returns to dashboard.
 */
export function resolvePostAuthDestination(input: {
  mode: AuthMode;
  track?: AuthTrack;
  redirect?: unknown;
}): string {
  const redirect = safeInternalPath(input.redirect);
  if (redirect) return redirect;
  if (input.track === "teens") return "/future-leaders";
  return input.mode === "signup" ? "/onboarding" : "/dashboard";
}

/**
 * Confirmation-email return URL. The destination survives verification:
 * previously emailRedirectTo was the bare origin, so a verified graduate
 * landed on the homepage and had to find onboarding unaided.
 */
export function authConfirmationUrl(origin: string, destination: string): string {
  const safeDestination = safeInternalPath(destination) ?? "/onboarding";
  const url = new URL("/auth", origin);
  url.searchParams.set("mode", "signin");
  url.searchParams.set("redirect", safeDestination);
  return url.toString();
}

export type JourneyStageKey =
  | "discover"
  | "jobs"
  | "interview"
  | "training"
  | "contract"
  | "workspace"
  | "certificate";

export const JOURNEY_STAGE_ORDER: JourneyStageKey[] = [
  "discover",
  "jobs",
  "interview",
  "training",
  "contract",
  "workspace",
  "certificate",
];

export type JourneyEvidence = {
  onboarding: {
    completed: boolean;
    countryId: string | null;
    industryId: string | null;
    jobLevelId: string | null;
  } | null;
  cvAnalysisCount: number;
  interviews: { status: string | null; completedAt: string | null; hasTrainingPlan: boolean }[];
  contracts: { status: string | null; signedAt: string | null; hasTrainingPath: boolean }[];
  offers: { status: string | null }[];
  workspaceSessions: { tasksCompleted: number | null }[];
  certificateCount: number;
};

export type JourneyProgress = Record<JourneyStageKey, boolean>;

/**
 * A stage flips only on its own server evidence:
 * - discover: onboarding completed WITH country, industry and level
 *   (a bare completed flag with null selections proves nothing), or a
 *   stored CV analysis.
 * - jobs: an application actually started (interview or offer exists).
 * - interview: a completed interview, not merely a started one.
 * - training: a training plan/path was actually produced.
 * - contract: a SIGNED contract. An accepted offer is not a contract;
 *   previously offer acceptance flipped the contract stage.
 * - workspace: work actually done (tasks completed > 0). Opening a
 *   session is enrolment, not experience; previously any session row
 *   flipped the stage.
 * - certificate: an issued certificate row exists.
 */
export function deriveJourneyProgress(evidence: JourneyEvidence): JourneyProgress {
  const onboardingComplete =
    evidence.onboarding?.completed === true &&
    !!evidence.onboarding.countryId &&
    !!evidence.onboarding.industryId &&
    !!evidence.onboarding.jobLevelId;
  return {
    discover: onboardingComplete || evidence.cvAnalysisCount > 0,
    jobs: evidence.interviews.length > 0 || evidence.offers.length > 0,
    interview: evidence.interviews.some(
      (row) => row.status === "completed" || !!row.completedAt,
    ),
    training:
      evidence.interviews.some((row) => row.hasTrainingPlan) ||
      evidence.contracts.some((row) => row.hasTrainingPath),
    contract: evidence.contracts.some(
      (row) => !!row.signedAt || row.status === "signed" || row.status === "active",
    ),
    workspace: evidence.workspaceSessions.some((row) => (row.tasksCompleted ?? 0) > 0),
    certificate: evidence.certificateCount > 0,
  };
}

/** First incomplete stage in journey order, or null when all are done. */
export function nextJourneyStage(progress: JourneyProgress): JourneyStageKey | null {
  return JOURNEY_STAGE_ORDER.find((stage) => !progress[stage]) ?? null;
}

export type OnboardingSelectionInput = {
  countryId: string | null;
  industryId: string | null;
  levelId: string | null;
};

/** Completion requires every selection; partial saves stay incomplete. */
export function onboardingSelectionComplete(selection: OnboardingSelectionInput): boolean {
  return !!selection.countryId && !!selection.industryId && !!selection.levelId;
}

/** Quest tasks logically implied by the same server evidence that flips a
 * journey stage, so dashboard checklist and journey page never contradict
 * (live defect 2026-12-19: journey 7/7 while dashboard showed 0/30).
 * Only implied tasks are credited; browsing/reading tasks stay manual. */
export function deriveQuestTasks(evidence: JourneyEvidence): Record<string, string[]> {
  const progress = deriveJourneyProgress(evidence);
  const onboardingComplete = evidence.onboarding?.completed === true && !!evidence.onboarding.countryId && !!evidence.onboarding.industryId && !!evidence.onboarding.jobLevelId;
  return {
    discover: [
      ...(onboardingComplete ? ["fill_country", "pick_level"] : []),
      ...(evidence.cvAnalysisCount > 0 ? ["upload_cv", "ai_analysis"] : []),
    ],
    jobs: progress.jobs ? ["shortlist", "apply"] : [],
    interview: progress.interview ? ["pick_mode", "review_score"] : [],
    training: progress.training ? ["generate_plan"] : [],
    contract: progress.contract ? ["review_offer", "review_terms", "review_training", "sign"] : [],
    workspace: progress.workspace ? ["open_workspace", "complete_task"] : [],
    certificate: progress.certificate ? ["finish_path", "pass_assessment", "generate_certificate"] : [],
  };
}
