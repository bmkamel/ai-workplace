# Published-site verification — 21 October 2026

## Scope and outcome

Read-only verification against **https://careersimulation.org**, beginning at 05:27 UTC. The published domain served HTTP 200 and the current Studio controls rendered successfully. This confirms a reachable deployed application with the checked features; it does not assert an exact deployed Git SHA because the deployment header does not expose one.

- Local checkout inspected: `10b9e67e9f69f564a6992bd63c148c3dae339e2c`.
- Deployment header observed: `psr2.e5876ddc-f5ed-4a55-b178-c12985f9a4a0.1793165246.V2BMENcLEfUzA3bFg4-XZigdaoSlEUfgCLfvcVycoxs`.
- Published Studio fetched actual GitHub `main` history: head `97ef9f5`, including PR #3 and PR #5 merge commits. Open PR list was empty.
- No republish, merge, AI generation, CI rerun/cancel, migration, standards/configuration write, payment operation or secret change was performed. Session minting was used solely to verify the requesting owner's access.

## Live browser checks

| Check | Observed result |
|---|---|
| Public home | HTTP 200; rendered successfully |
| Signed-out `/admin/dev-studio` | Redirected to `/auth`; Studio not exposed |
| Signed-out `/admin/standards` | Redirected to `/auth`; configuration not exposed |
| Owner role | Live read-only `am_i_admin()` returned true |
| Owner Studio, Arabic / English | HTTP 200; RTL / LTR respectively; GitHub repository visible |
| Branch history | Selecting `main` displayed real commit history including `97ef9f5` and `0a06a9b` |
| IFRS / IPSAS monitor | Official links and manual-entry form displayed; browser-only log empty in this fresh browser |
| Owner standards page, Arabic / English | Rendered seven legacy **configuration** entries, not the refreshed registry |
| Browser errors | No uncaught page errors or HTTP failures during the initial home / Studio / configuration checks |

Three authenticated Studio GET requests captured from the deployed UI were replayed without credentials. All returned serialized authorization denial and no repository details. Their HTTP transport status was 200, so the error payload—not status alone—is the evidence of rejection. One other captured server function was public; it was not counted as a Studio authorization check.

Screenshots and machine-readable evidence were inspected under `/tmp/browser/post-publish/` (temporary sandbox evidence, not repository deliverables). No credentials are included in this report.

## Registry data and actual visibility

The owner's real session read **97 registry rows**. Key values were confirmed:

| Standard | Status | Effective date | Additional confirmation |
|---|---|---|---|
| IFRS 18 | not_yet_effective | 2027-01-01 | Published 2024-04-09 |
| IFRS 19 | not_yet_effective | 2027-01-01 | Published 2024-05-09 |
| IPSAS 13 | superseded | 2003-01-01 | Historical effective date retained |
| IPSAS 18 | active | 2003-07-01 | Not superseded |
| IPSAS 47 / 48 | active | 2026-01-01 | Present in refreshed registry |
| IPSAS 49 | active | 2026-01-01 | Published 2023-11-07 |
| IPSASB-SRS1 | not_yet_effective | 2028-01-01 | Present in refreshed registry |

Anonymous registry SELECT returned **83 active rows**, as intended by the deployed `standards_registry public read active` policy (`status = 'active'`). The admin policy permits management via `am_i_admin()`. This public read is not evidence of an authorization leak; superseded and future-effective records are not included in anonymous results.

**Display blocker:** no current content route calls `listStandards` to render the 97-row registry. `/admin/standards` instead reads `standards_config`, which still has seven legacy entries, including enabled IPSAS-23. The Studio monitor is a separate, manual, browser-local log; it does not display the database registry. Thus the refresh is verified in stored data, but a complete refreshed registry UI is **not implemented**. No configuration or accounting behavior was changed during this audit.

## Permission evidence and limitations

- Source review: shared `PageGate` protects admin URLs; Studio server functions require authentication and strict `assertStudioAdmin` authorization.
- Live checks covered the real owner-admin session and signed-out access, including read-request rejection.
- An authenticated non-admin session was **not exercised**: no second account was selected or impersonated. Non-admin UI/server rejection is supported by source and unit tests, not claimed as live verified.
- No financial writes, cross-user writes or mutation permission tests were attempted against the shared database.
- Live policy inspection confirmed admin-only `standards_config` writes and public configuration reads. Legacy configuration remains separate from registry statuses.

## Tests and remaining blockers

**56/56 targeted unit tests passed** across Studio rules, GitHub adapter, new standards validation rules and production test-bypass protection. `git diff --check` passed. No application code changed; no manual build/typecheck was run.

Remaining work:
1. A read-only registry screen must be separately implemented to display all updated standards and distinguish active, superseded and future-effective entries. No database change is required merely to display existing rows.
2. Legacy accounting configuration remains unchanged; do not equate registry refresh with replacement of accounting validation/configuration.
3. Durable Studio session/audit storage remains blocked on approval for proposal 0014; this audit did not apply it.
4. Authenticated non-admin end-to-end verification needs an explicitly identified test account/session.
5. CI execution, deployment automation and rollback were not exercised in this read-only audit; no claims of fresh CI success are made.