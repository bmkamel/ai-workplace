import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  assertAttemptOwnership,
  buildAttemptEvidence,
  decideAttemptReplay,
  type ExistingAttemptRef,
} from "../../src/lib/attempt-evidence";

/**
 * IR-18 clean graduate journey contract.
 *
 * This is a contract test, not a live E2E proof: it simulates the
 * deterministic attempt-evidence leg of the journey in memory (stages 4-9
 * of docs/graduate-journey-e2e-contract.md) and pins the document's stages
 * and honesty boundaries so the contract cannot silently drift. The live
 * fresh-account run remains an owner/infra gate (isolated backend).
 */

const GRADUATE = "11111111-1111-4111-8111-111111111111";
const SECOND_LEARNER = "22222222-2222-4222-8222-222222222222";

/** Minimal in-memory stand-in for the server attempt store + replay rules. */
class AttemptStore {
  rows: (ExistingAttemptRef & { score: number; passed: boolean; credentialEligible: boolean })[] = [];
  private seq = 0;

  async submit(input: Parameters<typeof buildAttemptEvidence>[0]) {
    const envelope = await buildAttemptEvidence(input);
    const existing =
      this.rows.find(
        (r) => r.ownerUserId === envelope.ownerUserId && r.submissionId === envelope.submissionId,
      ) ?? null;
    const decision = decideAttemptReplay(existing, envelope);
    if (decision.action === "conflict") {
      throw new Error(`Submission id conflict (${decision.reason})`);
    }
    if (decision.action === "replay" && existing) {
      return { attemptId: existing.id, score: existing.score, passed: existing.passed, replayed: true, envelope };
    }
    const row = {
      id: `attempt-${++this.seq}`,
      ownerUserId: envelope.ownerUserId,
      purpose: envelope.purpose,
      scenarioKey: envelope.scenarioKey,
      scenarioVersion: envelope.scenarioVersion,
      submissionId: envelope.submissionId,
      submissionHash: envelope.submissionHash,
      score: envelope.score,
      passed: envelope.passed,
      credentialEligible: envelope.credentialEligible,
    };
    this.rows.push(row);
    return { attemptId: row.id, score: row.score, passed: row.passed, replayed: false, envelope };
  }
}

function practiceSubmission(over: Record<string, unknown> = {}) {
  return {
    ownerUserId: GRADUATE,
    purpose: "practice" as const,
    scenarioKey: "practice:excel:vat-return",
    scenarioVersion: "excel-tasks/v1",
    rubricVersion: "practice-rubric/v1",
    graderId: "practice-excel",
    graderVersion: "practice-grader/v1",
    graderKind: "deterministic" as const,
    submissionId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    submission: { kind: "excel", taskId: "vat-return", input: "output_vat,1500" },
    score: 100,
    maxScore: 100,
    passed: true,
    ...over,
  };
}

describe("clean graduate journey — deterministic attempt leg (IR-18 stages 4-9)", () => {
  it("submit → idempotent retry → conflict on edit → new intent → practice never credentials", async () => {
    const store = new AttemptStore();

    // Stage 4: first practice submission, perfect score.
    const first = await store.submit(practiceSubmission());
    expect(first.replayed).toBe(false);
    expect(first.envelope.purpose).toBe("practice");
    expect(first.envelope.credentialEligible).toBe(false);
    expect(first.envelope.scenarioVersion).toBe("excel-tasks/v1");
    expect(first.envelope.submissionHash).toMatch(/^[0-9a-f]{64}$/);

    // Stage 5: network retry with the same submission id replays, one row.
    const retry = await store.submit(practiceSubmission());
    expect(retry.attemptId).toBe(first.attemptId);
    expect(retry.replayed).toBe(true);
    expect(store.rows).toHaveLength(1);

    // Stage 6: same id, edited answer => conflict, original untouched.
    await expect(
      store.submit(
        practiceSubmission({
          submission: { kind: "excel", taskId: "vat-return", input: "output_vat,9999" },
          score: 0,
          passed: false,
        }),
      ),
    ).rejects.toThrow(/conflict/);
    expect(store.rows).toHaveLength(1);
    expect(store.rows[0].score).toBe(100);

    // Stage 7: edited answer under a fresh id is a genuine new attempt.
    const second = await store.submit(
      practiceSubmission({
        submissionId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        submission: { kind: "excel", taskId: "vat-return", input: "output_vat,1400" },
        score: 80,
      }),
    );
    expect(second.attemptId).not.toBe(first.attemptId);
    expect(store.rows).toHaveLength(2);

    // Stage 8: no practice row is credential-eligible, even at 100%.
    expect(store.rows.every((r) => r.credentialEligible === false)).toBe(true);

    // Stage 9: the second learner cannot claim the graduate's attempt.
    expect(() => assertAttemptOwnership(store.rows[0].ownerUserId, SECOND_LEARNER)).toThrow(
      "Attempt not found",
    );
    // ...and the same submission id under their own account is their own intent.
    const theirs = await store.submit(practiceSubmission({ ownerUserId: SECOND_LEARNER }));
    expect(theirs.replayed).toBe(false);
    expect(theirs.attemptId).not.toBe(first.attemptId);
  });

  it("scenario version change makes old and new attempts distinguishable", async () => {
    const store = new AttemptStore();
    const v1 = await store.submit(practiceSubmission());
    const v2 = await store.submit(
      practiceSubmission({
        submissionId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
        scenarioVersion: "excel-tasks/v2",
      }),
    );
    expect(v1.envelope.scenarioVersion).not.toBe(v2.envelope.scenarioVersion);
    expect(v1.envelope.submissionHash).toBe(v2.envelope.submissionHash);
  });
});

describe("journey contract document stays honest and complete", () => {
  const doc = readFileSync("docs/graduate-journey-e2e-contract.md", "utf8");

  it("covers every journey stage route", () => {
    for (const route of ["/auth", "/onboarding", "/assessment", "/certificates", "/transcript", "/dashboard", "/journey"]) {
      expect(doc).toContain(route);
    }
  });

  it("states it is a contract, not live proof, and names the remaining gates", () => {
    expect(doc).toContain("contract, not proof");
    expect(doc).toContain("not** been executed");
    expect(doc).toContain("0016");
    expect(doc).toContain("not applied");
    expect(doc).toContain("replayed: true");
    expect(doc).toContain("credentialEligible: false");
  });
});
