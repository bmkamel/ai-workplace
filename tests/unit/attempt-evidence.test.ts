import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  assertAttemptOwnership,
  attemptEvidencePayload,
  buildAttemptEvidence,
  canonicalSubmissionJson,
  decideAttemptReplay,
  isCredentialEligible,
  parseAttemptEvidencePayload,
  submissionFingerprint,
  type AttemptEvidenceInput,
  type ExistingAttemptRef,
} from "../../src/lib/attempt-evidence";

const OWNER = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";
const SUBMISSION_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function practiceInput(over: Partial<AttemptEvidenceInput> = {}): AttemptEvidenceInput {
  return {
    ownerUserId: OWNER,
    purpose: "practice",
    scenarioKey: "practice:email:invoice-follow-up",
    scenarioVersion: "email-scenarios/v1",
    rubricVersion: "practice-rubric/v1",
    graderId: "practice-email",
    graderVersion: "practice-grader/v1",
    graderKind: "deterministic",
    submissionId: SUBMISSION_ID,
    submission: { kind: "email", scenarioId: "invoice-follow-up", subject: "Re", body: "Paid 500" },
    score: 90,
    maxScore: 100,
    passed: true,
    ...over,
  };
}

describe("attempt evidence envelope (IR-07)", () => {
  it("records owner, scenario/rubric/grader versions and a submission fingerprint", async () => {
    const env = await buildAttemptEvidence(practiceInput());
    expect(env.ownerUserId).toBe(OWNER);
    expect(env.scenarioVersion).toBe("email-scenarios/v1");
    expect(env.rubricVersion).toBe("practice-rubric/v1");
    expect(env.submissionHash).toMatch(/^[0-9a-f]{64}$/);
    expect(env.serverVerified).toBe(true);
    const payload = attemptEvidencePayload(env);
    expect(payload.evidence_schema).toBe("attempt-evidence/v1");
    expect(payload.submission_id).toBe(SUBMISSION_ID);
  });

  it("grading is reproducible: same submission + versions => same fingerprint, key order irrelevant", async () => {
    const a = await submissionFingerprint({ b: 2, a: { d: [1, 2], c: "x" } });
    const b = await submissionFingerprint({ a: { c: "x", d: [1, 2] }, b: 2 });
    expect(a).toBe(b);
    expect(canonicalSubmissionJson({ b: 2, a: 1 })).toBe('{"a":1,"b":2}');
    const changed = await submissionFingerprint({ b: 2, a: { d: [2, 1], c: "x" } });
    expect(changed).not.toBe(a);
  });

  it("practice is never credential-eligible, even with a perfect score", async () => {
    const env = await buildAttemptEvidence(practiceInput({ score: 100 }));
    expect(env.credentialEligible).toBe(false);
    expect(attemptEvidencePayload(env).credential_eligible).toBe(false);
  });

  it("a tampered stored flag cannot upgrade a practice attempt on read", async () => {
    const env = await buildAttemptEvidence(practiceInput({ score: 100 }));
    const payload = { ...attemptEvidencePayload(env), credential_eligible: true };
    const parsed = parseAttemptEvidencePayload(payload, true);
    expect(parsed?.credentialEligible).toBe(false);
    expect(parseAttemptEvidencePayload({ purpose: "practice" }, true)).toBeNull();
    expect(parseAttemptEvidencePayload(null, true)).toBeNull();
  });

  it("credential eligibility requires deterministic, versioned, non-self-reported pass", async () => {
    const ok = await buildAttemptEvidence(practiceInput({ purpose: "credential" }));
    expect(ok.credentialEligible).toBe(true);
    for (const over of [
      { graderKind: "ai" as const },
      { graderKind: "self_reported" as const },
      { selfReported: true },
      { passed: false, score: 40 },
    ]) {
      const env = await buildAttemptEvidence(practiceInput({ purpose: "credential", ...over }));
      expect(env.credentialEligible).toBe(false);
    }
    expect(
      isCredentialEligible({
        purpose: "credential", passed: true, graderKind: "deterministic",
        scenarioVersion: "", rubricVersion: "r/v1",
        submissionId: SUBMISSION_ID, submissionHash: ok.submissionHash,
      }),
    ).toBe(false);
  });

  it("credential attempts without a submission id are refused (double-mint guard)", async () => {
    await expect(
      buildAttemptEvidence(practiceInput({ purpose: "credential", submissionId: null })),
    ).rejects.toThrow(/submissionId/);
    await expect(
      buildAttemptEvidence(practiceInput({ submissionId: "not-a-uuid" })),
    ).rejects.toThrow(/UUID/);
    await expect(
      buildAttemptEvidence(practiceInput({ scenarioVersion: " " })),
    ).rejects.toThrow(/scenarioVersion/);
    await expect(
      buildAttemptEvidence(practiceInput({ score: 101 })),
    ).rejects.toThrow(/outside/);
  });

  it("ownership gate rejects other learners without leaking existence", () => {
    expect(() => assertAttemptOwnership(OWNER, OWNER)).not.toThrow();
    expect(() => assertAttemptOwnership(OWNER, OTHER)).toThrow("Attempt not found");
    expect(() => assertAttemptOwnership(null, OWNER)).toThrow("Attempt not found");
  });
});

describe("submission idempotency (IR-07)", () => {
  async function existingFrom(over: Partial<AttemptEvidenceInput> = {}): Promise<{
    env: Awaited<ReturnType<typeof buildAttemptEvidence>>;
    ref: ExistingAttemptRef;
  }> {
    const env = await buildAttemptEvidence(practiceInput(over));
    return {
      env,
      ref: {
        id: "attempt-1",
        ownerUserId: env.ownerUserId,
        purpose: env.purpose,
        scenarioKey: env.scenarioKey,
        scenarioVersion: env.scenarioVersion,
        submissionId: env.submissionId,
        submissionHash: env.submissionHash,
      },
    };
  }

  it("first submission inserts; exact retry replays the original attempt", async () => {
    const { env, ref } = await existingFrom();
    expect(decideAttemptReplay(null, env)).toEqual({ action: "insert" });
    expect(decideAttemptReplay(ref, env)).toEqual({ action: "replay", attemptId: "attempt-1" });
  });

  it("reusing the id for a different submission/scenario/version/purpose conflicts", async () => {
    const { ref } = await existingFrom();
    const variants: Partial<AttemptEvidenceInput>[] = [
      { submission: { kind: "email", scenarioId: "invoice-follow-up", subject: "Re", body: "Edited" } },
      { scenarioKey: "practice:email:other" },
      { scenarioVersion: "email-scenarios/v2" },
      { purpose: "credential" },
      { ownerUserId: OTHER },
    ];
    for (const over of variants) {
      const env = await buildAttemptEvidence(practiceInput(over));
      expect(decideAttemptReplay(ref, env).action).toBe("conflict");
    }
  });

  it("a fresh submission id is a new attempt, not a replay", async () => {
    const { ref } = await existingFrom();
    const env = await buildAttemptEvidence(
      practiceInput({ submissionId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }),
    );
    expect(decideAttemptReplay(ref, env)).toEqual({ action: "insert" });
    const noId = await buildAttemptEvidence(practiceInput({ submissionId: null }));
    expect(decideAttemptReplay(ref, noId)).toEqual({ action: "insert" });
  });
});

describe("practice-evidence server wiring (source contract)", () => {
  const src = readFileSync("src/lib/practice-evidence.functions.ts", "utf8");

  it("owner and purpose are server-derived; client cannot supply score/owner/purpose", () => {
    expect(src).toContain("requireSupabaseAuth");
    expect(src).toContain("ownerUserId: userId");
    expect(src).toContain('purpose: "practice"');
    expect(src).toContain("user_id: userId");
    // Input schema has no score/userId/purpose fields for the client to forge.
    const inputBlock = src.slice(src.indexOf("const Input"), src.indexOf("type Graded"));
    expect(inputBlock).not.toMatch(/\bscore:/);
    expect(inputBlock).not.toMatch(/\buserId:/);
    expect(inputBlock).not.toMatch(/\bpurpose:/);
    expect(inputBlock).toContain("submissionId: z.string().uuid().optional()");
  });

  it("idempotent replay/conflict is enforced before insert and on unique violation", () => {
    expect(src).toContain("decideAttemptReplay");
    expect(src).toContain('contains("payload", { submission_id: envelope.submissionId }');
    expect(src).toContain('eq("user_id", userId)');
    expect(src).toContain('"23505"');
    expect(src).toContain("attemptEvidencePayload(envelope)");
  });

  it("0016 applied 2026-12-19: no Drizzle migration file carries it", () => {
    const proposed = readFileSync("db/proposed/0016_graded_attempt_evidence.sql", "utf8");
    expect(proposed).toContain("APPLIED to production 2026-12-19");
    expect(proposed).toContain("mini_attempts_user_submission_uidx");
    expect(proposed).toContain("mini_attempts_credential_gate_check");
  });
});
