# IR-01 traceability assessment — 2026-12-18

Baseline assessed: main `2c07873131ba858e106701359a0352aa10e41ae0`
(merge of PR #122, IR-02). Source of truth:
`docs/ecs-requirements-traceability.tsv` (136 approved requirements).

## What changed
The ledger previously carried 136/136 `UNVERIFIED` rows with empty
evidence, so no completion claim could be checked against it. Each row
now carries owner, gate, dependencies, release scope, a named
acceptance test, an honest status, an evidence path that exists in the
repo, and the assessed baseline SHA for every claim above `DESIGNED`.
`tests/unit/traceability.test.ts` enforces this in CI: a status claim
without existing evidence, a `TESTED` claim without a test file, a
dangling dependency, or a self-declared `ACCEPTED` row fails the build.

## Status definitions (claims, not marketing)
- `DESIGNED` — approved scope only; no code evidence claimed.
- `IMPLEMENTED` — code path exists in the repo; not proven live,
  complete, or accepted.
- `TESTED` — a named automated test file covers the requirement and
  runs in the QA gate.
- `DEPLOYED` — verified on the published site.
- `ACCEPTED` — owner/independent acceptance recorded. **Zero rows.**
- `BLOCKED_OWNER` — cannot proceed without an owner/legal decision.

## Counts at baseline (not a completion percentage)
| Status | Rows |
|---|---:|
| IMPLEMENTED | 81 |
| TESTED | 29 |
| DESIGNED | 23 |
| BLOCKED_OWNER | 2 |
| DEPLOYED | 1 |
| ACCEPTED | 0 |
| **Total** | **136** |

Release scope: FREE_PILOT 105, INSTITUTIONAL 11, PAID_LAUNCH 4,
OWNER_GATE 3, FUTURE 13.

These counts replace any single completion percentage: 110 rows have
code or test evidence, 23 are design-only, and none is accepted.
`IMPLEMENTED` deliberately does not mean complete — depth gaps found
by the independent audits (IR-03/06/07/09/10/11/12/13/18) remain open
against their rows until their acceptance tests pass.

## Remaining for full IR-01 closure
Independent reviewer re-check of each status against its evidence,
then row-by-row promotion only as acceptance tests pass on an exact
SHA. Next IR batch: IR-07 server-side evidence (migration 0016 is
proposed only, not applied — applying it needs the managed-database
route and owner say-so if it consumes Lovable credits).
