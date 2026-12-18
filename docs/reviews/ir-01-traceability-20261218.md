# IR-01 — Requirements traceability reconciliation (2026-12-18)

Source: `docs/ecs-requirements-traceability.tsv` (136 approved requirements,
ECS-MDP-001 V1.0) validated in CI by
`tests/unit/requirements-traceability.test.ts` +
`src/lib/requirements-traceability.ts`.

## What changed
Every requirement now carries: named owner, gate, dependencies (existing
requirement IDs or NONE), a formal-Arabic acceptance test naming the
requirement, release scope (`pre-launch` / `institutional` / `future`,
derived from the existing gates — the owner may re-scope), status, evidence,
and commit/PR reference.

Status vocabulary distinguishes UNVERIFIED, DESIGNED, IMPLEMENTED, TESTED,
DEPLOYED, ACCEPTED and NOT_APPLICABLE. The validator rejects any claimed
status without evidence, and TESTED/DEPLOYED/ACCEPTED without a PR or commit
reference. NOT_APPLICABLE requires a recorded reason.

## Honest counts (no derived percentage)
- Total: 136
- UNVERIFIED: 107 · IMPLEMENTED: 11 · TESTED: 14 · DEPLOYED: 4 · ACCEPTED: 0
- Pre-launch scope: 101 requirements, of which 72 are still UNVERIFIED.
- Institutional scope: 22, all UNVERIFIED. Future scope: 13, all UNVERIFIED.

Only rows with hard evidence already recorded in `docs/AI_STATE.md` or a
merged PR were moved out of UNVERIFIED; everything else stayed UNVERIFIED
rather than being upgraded on plausibility.

## Reconciliation with the ~62% estimate
The ~62% completion estimate is **not** derived from this matrix and must
not be used as a release metric. By requirement count, 29/136 requirements
have any evidence-backed status and 0/136 are ACCEPTED; the estimate reflects
depth in built areas (simulators, country packs, office skills), not
requirement closure. Release decisions use the counts above: paid launch
remains blocked while pre-launch requirements are UNVERIFIED and the
owner/legal gates (IR-03/15/16/17/18) are open.

## Remaining for full IR-01 closure
- Owner confirmation of release scopes and any NOT_APPLICABLE decisions.
- Evidence upgrades row by row as IR-07 (server evidence), IR-10/11
  (Egypt/UAE matrix) and IR-12/13 (live AI/video) land; the validator
  enforces evidence at each upgrade.
