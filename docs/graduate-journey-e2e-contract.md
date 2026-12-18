# Clean graduate journey — E2E contract (IR-18) + attempt evidence (IR-07)

Status: **contract, not proof** — now with a runnable harness. The unit contract
tests (`tests/unit/graduate-journey-contract.test.ts`,
`tests/unit/graduate-journey.test.ts`, `tests/unit/attempt-evidence.test.ts`)
pin the behaviour below in code, and `tests/e2e/graduate_journey.py`
executes the deterministic legs against a fresh account and writes an
evidence record. A live clean-journey run has **not** been executed yet:
it needs a genuinely fresh graduate account on an isolated environment
(preview and production share one database), which is an owner/infra
gate. Do not claim IR-18 closed until a run record (below) exists.

Entry blockers fixed 2026-12-19 (owner order: start the complete
graduate journey): direct /auth signup now lands on onboarding (was the
CV builder); the confirmation email returns to the intended step (was
the bare origin); OAuth signup records consent versions and continues
to onboarding after the origin return; onboarding saves are
server-validated (`saveOnboarding`: session-derived user, active
country/industry/level references, no completion with null selections)
and the preferred form of address persists in auth metadata across
devices; onboarding/virtual-jobs load failures show an honest error
with retry instead of an empty grid; journey stages flip only on their
own evidence (accepted offer ≠ signed contract, opened workspace
session ≠ work done, completed flag with null selections ≠ discover).

## Environment preconditions

1. Isolated backend (separate Supabase project or approved test tenant);
   never a fresh account polluting the shared production database, and
   never the admin account — prior walkthroughs on the admin account do
   not count as a clean graduate journey.
2. Fresh graduate identity created during the run (signup path, not seeded
   rows), plus a second fresh learner for cross-user denial checks.
3. Deterministic legs only for pass/fail: AI-graded steps (interview,
   workspace evaluation) are recorded as observed behaviour, never as
   reproducible-grade evidence, and can never mint a credential.
4. Record: commit SHA, environment, timestamps (Asia/Dubai), screenshots
   or video per stage, and the attempt ids returned by the server.

## Journey stages and assertions

| # | Stage (route) | Action | Assertion |
|---|---------------|--------|-----------|
| 1 | Signup (`/auth`) | Register with terms/privacy consent | Consent versions recorded server-side; no account exists before consent |
| 2 | Onboarding (`/onboarding`) | Preferred name + formal title, country Egypt, then repeat profile check with UAE | Selections persist after reload; navigation advances only after a successful save; country pack order Egypt → Saudi → UAE respected |
| 3 | Assessment (`/assessment`) | Complete level assessment | Result stored server-side for this learner only; retake does not overwrite another learner's record |
| 4 | Practice attempt (email/Excel panel) | Submit a deterministic practice task | Server returns `attemptId`, `purpose: "practice"`, `credentialEligible: false`, `scenarioVersion`, `rubricVersion`, `submissionHash`; score equals the server rubric, ignoring any client-sent score |
| 5 | Idempotent retry | Resend the identical submission with the same `submissionId` (simulated network retry) | Same `attemptId` returned with `replayed: true`; exactly one attempt row exists |
| 6 | Id reuse conflict | Resend the same `submissionId` with an edited answer | Server rejects with a submission-id conflict; no new row, original score unchanged |
| 7 | New intent | Edit the answer and submit (new `submissionId`) | New `attemptId`; attempt history shows both attempts with their versions |
| 8 | Practice ≠ credential | Open `/certificates` after passing practice at 100% | No certificate is issued or made eligible by practice evidence; practice appears on the transcript (`/transcript`) labelled as practice, pressure items labelled self-reported |
| 9 | Cross-user denial | Second learner requests/reads the first learner's attempt and transcript data | Denied / empty (RLS read-own + server ownership); no existence leak |
| 10 | Persistence | Sign out, sign in again, open `/dashboard` + `/transcript` | Journey progress, practice evidence and versions unchanged; dashboard next-step reflects only this learner's records |
| 11 | Journey stages (`/journey`) | Walk discover → jobs → interview → training → contract → workspace → certificate gates | Each stage flips only on its own server evidence (enrollment/submitted-unreviewed work is not completion); certificate stage stays locked until its real eligibility rule is met |

## Attempt-evidence rules under test (IR-07)

- Ownership: `user_id` is taken from the authenticated session in
  `submitPracticeEvidence`; the input schema has no `userId`, `score`, or
  `purpose` field for a client to forge. Client INSERT/UPDATE on
  `mini_challenge_attempts` is revoked; learners read only their own rows.
- Scenario/version: every attempt records `scenario_key`,
  `scenario_version`, `rubric_version`, `grader_id`, `grader_version`,
  `grader_kind` (envelope `attempt-evidence/v1` in `payload` today;
  columns + constraints in proposed migration
  `db/proposed/0016_graded_attempt_evidence.sql`, **not applied**).
  Bump the scenario version when scenario content/expected answers change
  and the rubric version when weights/thresholds change.
- Submission idempotency: one client UUID per submit intent
  (`useSubmissionId`), reused on retry, reset after a confirmed save or
  when the answer changes. Server: exact retry replays, id reuse with a
  different submission/scenario/version/purpose conflicts. The unique
  index in 0016 closes the concurrent-duplicate race once approved;
  until then enforcement is a pre-insert lookup.
- Practice vs credential separation: `purpose: "practice"` is never
  credential-eligible at any score. Eligibility is re-derived from fields
  (`isCredentialEligible`), never trusted from a stored flag, and requires
  credential purpose + pass + deterministic grader + not self-reported +
  scenario/rubric versions + submission id + fingerprint. AI-graded and
  self-reported work can never mint a credential through this envelope.
- Reproducible grading: `submission_hash` is SHA-256 of the canonical
  (key-sorted) submission exactly as graded, so the same input + versions
  always reproduce the same fingerprint and score; raw learner content is
  not stored in the envelope.

## Running the harness

```bash
BMK_BASE_URL=https://<isolated-staging-origin> \
BMK_E2E_EMAIL=<fresh-graduate-test-account> \
BMK_E2E_PASSWORD=<test-account-password> \
python tests/e2e/graduate_journey.py
# add BMK_E2E_MOBILE=1 for the mobile-viewport pass
```

The harness refuses the production host unless
`BMK_E2E_ALLOW_PRODUCTION=1` is set for an owner-approved test account,
never creates accounts, masks the account in evidence, and exits 2 with
a BLOCKED record naming the exact missing input. Deterministic legs:
sign-in → onboarding (Egypt, skip CV, industry, level, save) → journey →
virtual jobs → dashboard → transcript → certificates → relogin
persistence. Interview/workspace AI grading remains observed-only.

## Evidence to file per live run

- Run record: date/time, commit SHA, environment, tester, fresh-account
  identifiers (no passwords), stage-by-stage pass/fail against the table.
- Server evidence: attempt ids, `submissionId`s, hashes, versions, and the
  single-row proof for stage 5 (row count query scoped to the learner).
- Screenshots/video per stage; any AI step labelled observed, not graded.
- Defects found, each linked to the stage and assertion that caught it.

## Explicitly not proven by this contract

- Live AI interview/workspace grading quality or availability (IR-12).
- Video lessons (IR-13), payments, or legal/entity readiness.
- Concurrent-duplicate safety before migration 0016 is owner-approved
  and applied; the contract tests prove the decision logic and the
  proposed DDL in a throwaway Postgres (`tests/db/run_graded_attempt_evidence.sh`),
  not production schema state.
