# Group 2 — Live clean graduate journey: acceptance record (2026-12-19)

Owner order 2026-12-19: execute the next group complete. Group 2 of 9:
live clean graduate journey and acceptance. This record separates what is
proven today from what is blocked, with the exact unblock route. It does
not claim a live clean journey that has not run. ACCEPTED stays 0 until
the run record below exists and the owner accepts it.

## Group 1 state verified before starting Group 2

- Migrations 0016 + 0021 + 0022 applied to production in one transaction
  (PR #200 merged 4f465d4; PR #201 merged 993a869, qa green on exact head
  edde0b9, run 50475124620). 0023 also applied per PR #200 record
  (profiles already own/admin, legacy reward functions absent, view
  security_invoker, application search_path pinned).
- Lovable project latest_commit_sha = 993a869 = GitHub main; published;
  careersimulation.org, /auth and /pricing answer 200 (2026-12-19).
- Live database read-back: 95 non-internal triggers, 300 public policies,
  4 auth users (1 admin + existing learners; no fresh graduate account).
- Still open from Group 1: security-panel re-run after PR #200/#201
  (zero not claimed), leaked-password Auth setting (owner/admin step,
  not SQL), isolated staging environment (preview and production share
  one Lovable Cloud database).

## Acceptance matrix — stage by stage

| # | Stage | Route(s) | Pass evidence required | Status 2026-12-19 |
|---|-------|----------|------------------------|-------------------|
| 1 | Visitor + public AI | `/`, public assistant | Arabic + English answer, limits shown, Powered by AI | Proven live 2026-12-19 (general Arabic accounting answer as visitor); English pass still to record |
| 2 | Signup + consent | `/auth` | Fresh account, terms/privacy versions recorded, lands on onboarding | Code fixed + contract-tested; live fresh run BLOCKED (no isolated env / approved test account) |
| 3 | Onboarding | `/onboarding` | Preferred name + أستاذ/أستاذة, Egypt first (then Saudi, UAE), server-validated save, persists relogin | Code + harness ready; live run BLOCKED |
| 4 | Diagnostic | `/assessment` | Result stored for this learner only | Live run BLOCKED |
| 5 | Virtual jobs, offer, interview, contract | `/virtual-jobs`, `/virtual-offers`, `/interview/$id`, `/contracts` | Offer accepted is not contract signed; contract signed before workspace; AI interview observed, never credential | Live run BLOCKED; AI grading observed-only by contract |
| 6 | Workspace tasks under manager | `/workspace`, `/dashboard`, `/meetings` | Manager brief/feedback from own evidence; overdue memory; no admin intervention | Live run BLOCKED |
| 7 | ERP task | `/erp-sap/fb60` (or chosen simulator) | Balanced posting, VAT to 1150/2050, server re-grade, evidence envelope | Deterministic leg contract-tested; live run BLOCKED |
| 8 | Excel/Microsoft task | `/office-skills` | Server-graded attempt, idempotent retry replayed, conflict on edited reuse | Contract-tested (attempt store simulation); live run BLOCKED |
| 9 | Country task | `/country-packs` | Egypt/Saudi/UAE graded task server-side, answers never in client | Code shipped Group 1 (server-gated packs); live run BLOCKED |
| 10 | Transcript + certificate gate | `/transcript`, `/certificates`, `/verify/$ref` | Practice at 100% mints no certificate; certificate only on credential-eligible evidence | Contract-tested; live run BLOCKED |
| 11 | CV | `/cv-builder` | CV builds from own evidence, no invented experience | Live run BLOCKED |
| 12 | Persistence + cross-user denial | relogin, second learner | Progress unchanged; second learner denied first learner data, no existence leak | Harness covers relogin; live run BLOCKED |
| 13 | Mobile + desktop, Arabic + English | all above | 390x844 and 1280x1000, RTL Arabic formal wording, English complete, theme switcher reachable | Harness supports BMK_E2E_MOBILE=1; live run BLOCKED |

## Why the live run is blocked — proven, not assumed

1. No isolated staging: preview and production share one database
   (recorded in docs/AI_STATE.md and docs/graduate-journey-e2e-contract.md).
   A fresh account on production would pollute the live database and any
   evidence would mix with real records.
2. No owner-approved named production test account exists for this run.
   The harness (tests/e2e/graduate_journey.py) therefore refuses the
   production host without BMK_E2E_ALLOW_PRODUCTION=1, by design.
3. The 4 existing auth users are the admin and prior learners; reusing
   any of them is not a clean graduate journey and does not count.
4. AI-live surfaces beyond the public assistant (interview, workspace
   evaluation, manager) have no recorded live provider proof with keys
   and quotas; that is Group 5. In Group 2 they are observed-only and
   can never mint a credential.

## Exact unblock route (either one)

Route A — isolated staging (preferred, reusable for Groups 3-9):
create a separate Supabase project (free tier) or Lovable staging
project, apply migrations, seed reference data only, set
BMK_BASE_URL to its origin, create the fresh graduate through the real
signup path, then run the harness desktop + mobile, Arabic + English.

Route B — owner-approved production test account (one named account):
owner approves in writing one named test email on production; set
BMK_E2E_ALLOW_PRODUCTION=1 with that account only; run desktop + mobile;
afterwards delete or clearly retire the test account and its rows so
production evidence stays clean. No other production account creation.

Either route: record commit SHA, environment, Asia/Dubai timestamps,
screenshots per stage, server attempt ids/hashes/versions, console
errors, and defects linked to the matrix row that caught them. Only
then may IR-18 close and ACCEPTED move.

## Guardrails held in this batch

Zero Lovable credits; subscriptions OFF; no deletion of any part;
Arab/Gulf gate respected (Egypt, Saudi Arabia, UAE order); formal
Arabic product wording; «مساعدك الذكي»; Powered by AI only; merge only
on qa green on the exact head; publish free only.

## Harness v2 + evidence matrix update (2026-12-19 23:03 Dubai, Group 2)

State read before this batch: main `4ec725d` (#240); open PR #239
(Group 1 panel 22:32, head `f8272e3`, base `93bcbf7`, 3 files incl.
`docs/AI_STATE.md`) and Dependabot #186. This batch touches none of
#239's files; coordinate merge order: #239 first or rebase either way,
no file overlap expected except none. Zero Lovable credits.

Defects found in harness v1 (static audit, no live browser, no clean
live claim): (1) denylist guard let Lovable preview hosts through even
though preview and production share one database — a "clean" run there
would pollute production; (2) an already-onboarded account passed
onboarding, so a reused account could produce a PASS; (3) only 8 of 13
matrix stages existed, and visit-only checks could PASS the whole
journey; (4) console errors were recorded but never failed the run;
(5) evidence overwrote the same `evidence.json`/screenshots each run,
with no commit SHA, Asia/Dubai time, language, or second learner.

Harness v2 (`tests/e2e/graduate_journey.py`) fixes all five: origin
allowlist (localhost or exact `BMK_E2E_ISOLATED_ORIGIN`; production only
with `BMK_E2E_ALLOW_PRODUCTION=1`; `*.lovable.app/.dev` refused),
already-onboarded = FAIL unless `BMK_E2E_ALLOW_RESUME=1` (then never a
clean PASS), 20 stages mapped to the 13-row matrix, console errors fail,
timestamped evidence dir with commit SHA + Asia/Dubai + viewport +
language, optional second learner for cross-user denial. Overall
status: PASS only if every required stage passed; blocked required
stages (real signup+consent, and any missing second learner) yield
PARTIAL (exit 3), guard/credential problems BLOCKED (exit 2), failures
FAIL (exit 1). AI interview stays observed-only. Visit stages explicitly
claim no server-graded attempt; attempt-id/idempotency/certificate-mint
proof still needs the staging run with server read-back. ACCEPTED stays 0.

### Evidence matrix v2 (what proves what)

| Leg | Automated now | Still needs live/staging proof |
|---|---|---|
| Origin isolation guard | Unit-pinned allowlist + preview refusal | Isolated staging origin itself (Route A) |
| Onboarding clean state | FAIL on reused account; Egypt-first flow | Fresh signup account completing it |
| Route rendering (13 stages) | Visit + error-state + console-error fail, desktop/mobile, ar/en env | Screenshots reviewed per stage |
| Signup + consent versions | BLOCKED stage, exact reason | Real signup + server consent read-back |
| ERP/Excel/country graded tasks | Route visit only, no attempt claimed | Server attemptId/hash/versions, idempotent replay, conflict |
| Certificate gate | Route visit only | Practice 100% mints nothing; eligible evidence only |
| Cross-user denial | Second-learner visit when creds supplied | Attempt/transcript row denial, no existence leak |
| Persistence | Relogin + onboarding persisted | Progress/attempts unchanged after relogin |
| AI interview/manager | Observed-only BLOCKED | Group 5 live provider proof |

### Cleanup plan (after any Route A/B run)

1. Record runId, commit SHA, account (masked), attempt ids before cleanup.
2. Route B only: delete or retire the one named production test account
   and its rows (profile/onboarding, attempts, journey progress,
   applications/offers/contracts, workspace rows, transcript/certificate
   rows) through the admin path; never touch real learner rows.
3. Verify leftover rows for that user id = 0 in each table; record the
   counts in the run record. Route A: drop/reset the staging project.
4. Keep evidence JSON + screenshots; remove any credential from artifacts.
5. Only then update IR-18/ACCEPTED, with owner acceptance.
