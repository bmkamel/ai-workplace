# ECS engineering validation ledger
Work ID ECS-INT-20261130-1656 | MP-01/12 | 2026-11-30
Canonical candidate ledger branch: ecs/mp-01/validation-20261130-1656. Not merged into main.
Approved reference: 94504ba98d7848b7add0bf5fc83597d327d54330.
Base SHA: 94504ba98d7848b7add0bf5fc83597d327d54330.
Claim: docs/ecs-engineering-validation.md and docs/ecs-requirements-traceability.tsv only; no application files claimed.
## Verified
- Approved plan and scope read from pinned commit; 136 unique scope IDs extracted.
- Main SHA 97ef9f53a278cb6776aa815c26cc32c88524ad7c; source d61f5841731766a0736f8c33c545f79c4c577f31; common ancestor f81dc4d42c031cde35d0780a60f9aa28ce6b299a. Compare API: diverged, 14 ahead/2 behind, 12 source-side changed paths.
- Branch search paginated to exhaustion: nine branches before this work. Open PR search returned zero. This does not prove no local work is active.
- Ledger absent (404) on main, approved docs, lovable-sync and phase-a/ai-provider-independence.
- PR-triggered workflow-run lookup returned no runs for both source and main SHA; not proof that no CI ever ran.
- Five active tasks listed; historical run payloads not returned by listing. Batch artifacts and binary recovery not verified this cycle.
- Traceability file created in commit 1f0cfddf698453d3bdc5c1ab93f0a89116a2addf. All statuses UNVERIFIED, not failed or passed.
## Gates
G1–G12 OPEN / evidence incomplete. No production SHA attestation, restore, build, live AI, accounting or E2E executed in this cycle. No PR created to avoid triggering existing production-linked E2E workflows.
## Handoff
All tracks should read this branch before creating claims. Use separate append-only per-work evidence files, not concurrent edits to this ledger. Integration owner reconciles via reviewed commits; no force push. Next: verify deployed artifact identity and recover source/patch bytes; compare both histories; establish isolated restore and CI before merge. Traceability owner and gate assignments are initial routing, not individual acceptance criteria; add per-item criteria and dependencies before closure.
## Rollback
No runtime changes. Revert documentation commits on this branch only if necessary; preserve existing branches and approved reference. No production, ERP or BADP changes.

---
# Integration checkpoint ECS-INT-20261201-2330 (integration branch `ecs/integration-20261201`)
Base main `7cef7ad` (PR #7 merged). Merged, unmerged-to-main work branches:
`ecs/mp-02/prod-acl-reconcile-20261201` 71b43f0 · `ecs/mp-01/pg17-restore-20261201` d2da896, 050d283 · `ecs/mp-04/atomic-posting-20261201` 575d381 · `ecs/mp-03/atomic-usage-20261201` 7aa918b.

## Verified this checkpoint
| Area | Result | Evidence |
|---|---|---|
| Deployment identity | careersimulation.org bundle → Supabase `qanvrvgdqmobtegmwzfd` (PG 17.6.1.127); published build is **pre-PR #7** (Lovable runtime refs present) | ECS-SEC-20261201-prod-acl |
| Prod vs repo drift | `20261201124319_mp02_security_hardening` not applied in prod; prod migration history had 1 row | same |
| pg_net blocker | Resolved by switching to `supabase/postgres:17.6.1.127` (pg_net 0.20.3 bundled), network=none, egress proven blocked — CI run 46768135311 success | ECS-INT-20261201-pg17-restore-env |
| Security (prod) | 13 anon-executable SECURITY DEFINER fns → 1 intentional; answer key column guard; PayPal live checkout disabled; live negative tests 401/42501 | ECS-SEC-20261201-prod-acl |
| Accounting (prod) | 0012 posted-journal immutability + reversal + audit trigger applied; live owner test: 5 tamper paths blocked, balanced post + reversal OK, rolled back | ECS-ACC-20261201-unified-posting |
| Accounting (code) | 8 simulator postings made atomic; tax account and AR account mis-postings fixed; 9 unit tests | same |
| AI (code+isolated DB) | Atomic reservation: 1000 concurrent / limit 200 → 200 allowed; global budget; voice paths reserve | ECS-AI-20261201-atomic-usage |

## Requirement status (from traceability TSV, not estimates)
CI_VERIFIED 3 · ISOLATED_VERIFIED 4 · IN_PROGRESS 14 · UNVERIFIED 115 · ACCEPTED 0. Gates G1–G12: all OPEN.
`docs/ecs-requirements-gap-register.tsv` adds candidate code paths per requirement (static scan — presence only, not proof), dependencies and risk tier.

## Production changes made today (all reversible, rollback documented in evidence files)
1. `mp02_secdef_execute_hardening` 2. `mp02_academy_quiz_answer_column_guard` 3. `paypal_settings.enabled=false` 4. `mp04_0012_journal_posted_immutability`.

## Next executable steps (ordered)
1. Owner decision: deploy `main`/integration build to careersimulation.org (G1 deploy + rollback test), then apply remaining table section of `20261201124319` and `0017` (AI reservation) **before** the new code serves traffic.
2. Operator: run `scripts/recovery/restore-isolated.sh` on the private backup; record fingerprint, RTO, RPO (G1).
3. Two synthetic test accounts + two orgs for authenticated cross-tenant negative tests on an isolated restore (G2).
4. G4 independent accounting cycle test (trial balance / statements recomputed independently), idempotency keys for retried postings.
5. G3 live provider/failover/voice tests require provider keys present in the runtime environment.
Known environment note: `tests/unit/dev-studio-github.test.ts` fails in this container on unmodified main (passes in CI run 46646843568).

---
# Integration checkpoint ECS-INT-20261202 (branch `ecs/integration-20261201`, after ec555d2)
New since previous checkpoint:
- **G1 schema reproducibility:** CI run 46773943545 — storage schema 49/49 (official supabase/storage v1.33.0), repo + staged migrations 89/89, 0 failures; production-only objects captured in `20261130000000_ecs_capture_production_drift.sql`. Residual drift vs production: +9 policies, +2 triggers, −1 index (item diff pending).
- **G1 deployment identity (P0):** repo `.env`/config pointed builds at non-owned project `rzobfxuqxnqwlkbejtum`; fixed + `prebuild` guard; integration build embeds only `qanvrvgdqmobtegmwzfd`.
- **G2 isolation:** automated two-user matrix on the reproduced schema — 113 user_id tables, 72 seeded, 0 read/update/delete/anon leaks.
- **G2/G8 grade integrity (prod, live-verified):** `mp02_0019_grade_integrity_guards` blocks self-awarded task scores/completion and forged performance reviews.
- **G4:** exact posted-only trial balance + IFRS statements (0018 staged, ledger.ts, hand-computed cycle test); browser aggregation of drafts removed.
Production changes to date (all reversible): mp02_secdef_execute_hardening, mp02_academy_quiz_answer_column_guard, paypal_settings.enabled=false, mp04_0012_journal_posted_immutability, mp02_0019_grade_integrity_guards.
Verification on integration HEAD: tsc 0 errors; vitest 249 passed / 1 environment-only failure (dev-studio-github, fails on unmodified main here); production build OK.
Status counts (traceability): CI_VERIFIED 3 · ISOLATED_VERIFIED 4 · IN_PROGRESS 16 · UNVERIFIED 113 · ACCEPTED 0. Gates G1–G12 OPEN.
Deploy-gated DB changes (apply before/with the new build): remaining table section of 20261201124319, 0017, 0018, then 0020 after deploy.
