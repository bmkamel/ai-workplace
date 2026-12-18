/**
 * Attempt evidence envelope (IR-07).
 *
 * One server-side record of *who* attempted *which version* of a scenario,
 * with *which submission*, graded by *which version* of a rubric/grader.
 * The envelope is built only on the server: `ownerUserId` comes from the
 * authenticated session (never from client input), the score comes from the
 * server grader, and the submission is stored as a SHA-256 fingerprint of
 * its canonical form so the exact graded input can be re-verified later
 * without persisting raw learner content here.
 *
 * Practice vs credential separation is structural, not a label:
 * - `purpose: "practice"` attempts are NEVER credential-eligible, whatever
 *   the score. Practice feeds the transcript/competency record only.
 * - `purpose: "credential"` attempts are eligible only when they passed,
 *   were graded by a deterministic (reproducible) grader, are not
 *   self-reported, and carry scenario + rubric versions and a submission id.
 *   AI-graded or self-reported work can never mint a credential through
 *   this envelope.
 * Eligibility is always re-derived from the fields (`isCredentialEligible`),
 * never trusted from a stored boolean, so a tampered flag cannot upgrade a
 * practice attempt.
 *
 * Idempotency: the client generates one `submissionId` (UUID) per submit
 * intent and reuses it on retry. The server scopes it to the owner: a retry
 * with the same id + same scenario/version/submission fingerprint replays
 * the original attempt; the same id with anything different is a conflict.
 * Until proposed migration 0016 adds the unique index, the server enforces
 * this with a pre-insert lookup (see practice-evidence.functions.ts); the
 * index closes the concurrent-duplicate race when the owner approves it.
 */

import {
  ledgerEvidencePayload,
  parseLedgerEvidencePayload,
  type LedgerEvent,
} from "@/lib/ledger-evidence";

export type AttemptPurpose = "practice" | "credential";
export type GraderKind = "deterministic" | "ai" | "self_reported";

export const ATTEMPT_EVIDENCE_SCHEMA = "attempt-evidence/v1";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256_HEX_RE = /^[0-9a-f]{64}$/;

export type AttemptEvidenceInput = {
  /** Authenticated session user id. Server-derived; never client-supplied. */
  ownerUserId: string;
  purpose: AttemptPurpose;
  /** Stable scenario identity, e.g. `practice:email:invoice-follow-up`. */
  scenarioKey: string;
  /** Version of the scenario definition that was graded against. Bump when
   *  scenario content/expected answers change, or old attempts become
   *  indistinguishable from new ones. */
  scenarioVersion: string;
  /** Version of the scoring rubric. Bump when weights/thresholds change. */
  rubricVersion: string;
  graderId: string;
  graderVersion: string;
  graderKind: GraderKind;
  /** Client-generated UUID per submit intent; reused verbatim on retry. */
  submissionId?: string | null;
  /** The validated submission exactly as graded. Hashed, not stored raw. */
  submission: unknown;
  score: number;
  maxScore: number;
  passed: boolean;
  selfReported?: boolean;
  /** Server-validated ledger events (ERP simulator evidence, IR-07). Stored
   *  in the payload so grading is reproducible from the server record. */
  ledgerEvents?: LedgerEvent[];
};

export type AttemptEvidenceEnvelope = {
  schema: typeof ATTEMPT_EVIDENCE_SCHEMA;
  ownerUserId: string;
  purpose: AttemptPurpose;
  scenarioKey: string;
  scenarioVersion: string;
  rubricVersion: string;
  graderId: string;
  graderVersion: string;
  graderKind: GraderKind;
  submissionId: string | null;
  submissionHash: string;
  score: number;
  maxScore: number;
  passed: boolean;
  selfReported: boolean;
  serverVerified: true;
  credentialEligible: boolean;
  ledgerEvents: LedgerEvent[] | null;
};

/** Deterministic JSON: object keys sorted recursively, array order kept. */
export function canonicalSubmissionJson(value: unknown): string {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("Submission contains a non-finite number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalSubmissionJson(v ?? null)).join(",")}]`;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalSubmissionJson(v)}`)
      .join(",")}}`;
  }
  throw new Error("Submission is not JSON-serializable");
}

/** SHA-256 hex fingerprint of the canonical submission. Fails closed. */
export async function submissionFingerprint(submission: unknown): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) throw new Error("Web Crypto unavailable; cannot fingerprint submission");
  const bytes = new TextEncoder().encode(canonicalSubmissionJson(submission));
  const digest = await subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function requireText(value: string, field: string): string {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new Error(`Attempt evidence requires ${field}`);
  return trimmed;
}

/**
 * Re-derive credential eligibility from evidence fields. This is the only
 * gate: a stored `credential_eligible: true` on a practice / AI-graded /
 * self-reported / unversioned attempt still returns false here.
 */
export function isCredentialEligible(fields: {
  purpose: string;
  passed: boolean;
  graderKind: string;
  selfReported?: boolean;
  scenarioVersion?: string | null;
  rubricVersion?: string | null;
  submissionId?: string | null;
  submissionHash?: string | null;
}): boolean {
  return (
    fields.purpose === "credential" &&
    fields.passed === true &&
    fields.graderKind === "deterministic" &&
    fields.selfReported !== true &&
    !!fields.scenarioVersion?.trim() &&
    !!fields.rubricVersion?.trim() &&
    !!fields.submissionId &&
    UUID_RE.test(fields.submissionId) &&
    !!fields.submissionHash &&
    SHA256_HEX_RE.test(fields.submissionHash)
  );
}

export async function buildAttemptEvidence(
  input: AttemptEvidenceInput,
): Promise<AttemptEvidenceEnvelope> {
  const ownerUserId = requireText(input.ownerUserId, "ownerUserId");
  const scenarioKey = requireText(input.scenarioKey, "scenarioKey");
  const scenarioVersion = requireText(input.scenarioVersion, "scenarioVersion");
  const rubricVersion = requireText(input.rubricVersion, "rubricVersion");
  const graderId = requireText(input.graderId, "graderId");
  const graderVersion = requireText(input.graderVersion, "graderVersion");
  if (input.purpose !== "practice" && input.purpose !== "credential") {
    throw new Error("Attempt evidence requires a valid purpose");
  }
  const submissionId = input.submissionId ?? null;
  if (submissionId !== null && !UUID_RE.test(submissionId)) {
    throw new Error("submissionId must be a UUID");
  }
  if (input.purpose === "credential" && submissionId === null) {
    // A credential-bearing attempt without an idempotency key could be
    // double-minted by a retry; refuse rather than record it.
    throw new Error("Credential attempts require a submissionId");
  }
  if (!Number.isFinite(input.score) || !Number.isFinite(input.maxScore) || input.maxScore <= 0) {
    throw new Error("Attempt evidence requires a finite score and positive maxScore");
  }
  if (input.score < 0 || input.score > input.maxScore) {
    throw new Error("Attempt score is outside [0, maxScore]");
  }
  const selfReported = input.selfReported === true || input.graderKind === "self_reported";
  const submissionHash = await submissionFingerprint(input.submission);
  const envelope: AttemptEvidenceEnvelope = {
    schema: ATTEMPT_EVIDENCE_SCHEMA,
    ownerUserId,
    purpose: input.purpose,
    scenarioKey,
    scenarioVersion,
    rubricVersion,
    graderId,
    graderVersion,
    graderKind: input.graderKind,
    submissionId,
    submissionHash,
    score: input.score,
    maxScore: input.maxScore,
    passed: input.passed === true,
    selfReported,
    serverVerified: true,
    credentialEligible: false,
    ledgerEvents: input.ledgerEvents?.length ? input.ledgerEvents : null,
  };
  envelope.credentialEligible = isCredentialEligible(envelope);
  return envelope;
}

/** Snake-case payload stored in `mini_challenge_attempts.payload` today and
 *  promoted to columns by proposed migration 0016. */
export function attemptEvidencePayload(
  envelope: AttemptEvidenceEnvelope,
): Record<string, unknown> {
  return {
    evidence_schema: envelope.schema,
    purpose: envelope.purpose,
    credential_eligible: envelope.credentialEligible,
    scenario_key: envelope.scenarioKey,
    scenario_version: envelope.scenarioVersion,
    rubric_version: envelope.rubricVersion,
    grader_id: envelope.graderId,
    grader_version: envelope.graderVersion,
    grader_kind: envelope.graderKind,
    submission_id: envelope.submissionId,
    submission_hash: envelope.submissionHash,
    self_reported: envelope.selfReported,
    server_verified: true,
    ...(envelope.ledgerEvents ? ledgerEvidencePayload(envelope.ledgerEvents) : {}),
  };
}

export type StoredAttemptEvidence = {
  purpose: string;
  scenarioKey: string;
  scenarioVersion: string;
  rubricVersion: string;
  graderKind: string;
  submissionId: string | null;
  submissionHash: string;
  selfReported: boolean;
  credentialEligible: boolean;
  ledgerEvents: LedgerEvent[] | null;
};

/** Parse the envelope back out of a stored payload; null for legacy rows. */
export function parseAttemptEvidencePayload(
  payload: Record<string, unknown> | null | undefined,
  passed: boolean,
): StoredAttemptEvidence | null {
  if (!payload || payload.evidence_schema !== ATTEMPT_EVIDENCE_SCHEMA) return null;
  const str = (k: string) => (typeof payload[k] === "string" ? (payload[k] as string) : "");
  const parsed: StoredAttemptEvidence = {
    purpose: str("purpose"),
    scenarioKey: str("scenario_key"),
    scenarioVersion: str("scenario_version"),
    rubricVersion: str("rubric_version"),
    graderKind: str("grader_kind"),
    submissionId: typeof payload.submission_id === "string" ? payload.submission_id : null,
    submissionHash: str("submission_hash"),
    selfReported: payload.self_reported === true,
    credentialEligible: false,
    ledgerEvents: parseLedgerEvidencePayload(payload),
  };
  // Never trust the stored flag; re-derive from the fields + row outcome.
  parsed.credentialEligible = isCredentialEligible({ ...parsed, passed });
  return parsed;
}

/**
 * Ownership gate for any attempt read/write by id. Throws a generic
 * not-found so existence of another learner's attempt is not leaked.
 */
export function assertAttemptOwnership(
  attemptOwnerUserId: string | null | undefined,
  callerUserId: string,
): void {
  if (!attemptOwnerUserId || !callerUserId || attemptOwnerUserId !== callerUserId) {
    throw new Error("Attempt not found");
  }
}

export type ExistingAttemptRef = {
  id: string;
  ownerUserId: string;
  purpose: string;
  scenarioKey: string;
  scenarioVersion: string;
  submissionId: string | null;
  submissionHash: string;
};

export type AttemptReplayDecision =
  | { action: "insert" }
  | { action: "replay"; attemptId: string }
  | { action: "conflict"; reason: string };

/**
 * Decide what a submission carrying `envelope.submissionId` means given the
 * attempt already stored under that id (looked up scoped to the owner).
 * First write wins: an exact retry replays the original result even if the
 * rubric has since changed; reusing the id for anything else conflicts.
 */
export function decideAttemptReplay(
  existing: ExistingAttemptRef | null,
  envelope: AttemptEvidenceEnvelope,
): AttemptReplayDecision {
  if (!envelope.submissionId || !existing) return { action: "insert" };
  if (existing.submissionId !== envelope.submissionId) return { action: "insert" };
  if (existing.ownerUserId !== envelope.ownerUserId) {
    return { action: "conflict", reason: "submission_id_owned_by_another_learner" };
  }
  if (existing.purpose !== envelope.purpose) {
    return { action: "conflict", reason: "submission_id_reused_across_purpose" };
  }
  if (existing.scenarioKey !== envelope.scenarioKey) {
    return { action: "conflict", reason: "submission_id_reused_for_other_scenario" };
  }
  if (existing.scenarioVersion !== envelope.scenarioVersion) {
    return { action: "conflict", reason: "submission_id_reused_for_other_scenario_version" };
  }
  if (existing.submissionHash !== envelope.submissionHash) {
    return { action: "conflict", reason: "submission_id_reused_with_different_submission" };
  }
  return { action: "replay", attemptId: existing.id };
}
