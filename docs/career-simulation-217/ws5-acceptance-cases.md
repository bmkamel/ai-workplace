# WS5 — Independent acceptance test cases and run results

Issue #217 · Workstream 5 · 2026-12-19 · Each case is independent of Claude's implementation. **ACCEPTED stays 0** (owner acceptance only). No production account was created.

## Run evidence (this run, repo HEAD 96560ac)
| Check | Command | Result |
|---|---|---|
| Unit suite | `npx vitest run` | 128 files, **873 tests passed** |
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | not run in this pass (recorded as not-run, not as pass) |
| Public home | `GET https://careersimulation.org/` | **200** |
| Public pricing | `GET https://careersimulation.org/pricing` | **200** |

## Cases

| ID | Area | Precondition | Steps | Expected | Result |
|---|---|---|---|---|---|
| AT-01 | Journey stages | none | Unit suite graduate-journey | all stages pass | **pass** (unit) |
| AT-02 | Country-task grading vectors | Egypt NOSI floor/ceiling | run V-EG-1, V-EG-2 (WS1) | 506.25/297.00 and 3,131.25/1,837.00 | **pass by hand recalculation**; automated vector test **not yet added** → blocked on Claude/BMK injection |
| AT-03 | Saudi cohort | legacy vs new hire | run V-SA-1..4 | rates by cohort and date | **blocked** — current task uses legacy rate without cohort (WS1 D1) |
| AT-04 | Certificate gate | signed-out user | public certificate verify | no credential issued | **not run** — requires account state; no account created |
| AT-05 | CV evidence-only | learner profile | inspect CV source | only evidence-backed items | **not run** — requires logged-in account |
| AT-06 | Public AI limits | visitor | ask one question on public page | limit wording and "Powered by AI" shown | **not run** — requires live AI call; prior owner proof in AI_STATE exists, not re-executed |
| AT-07 | Accessibility/mobile | public pages | render at 390 px | no horizontal scroll | **not run** — no browser pass in this session |
| AT-08 | Arabic/English parity | public routes | inspect `/`, `/pricing` for EN/AR | both present | **partial** — pages reach 200; copy parity covered only by existing i18n unit tests |
| AT-09 | Risky claims absent | copy | WS4 terms search | no guarantee/accreditation claim | **pass** (WS4 search) |
| AT-10 | Legal pages | public | fetch `/terms`, `/privacy`, `/refund-policy` | route exists, versioned text | **not run this pass** |

## Summary
- Pass: AT-01, AT-09 (and AT-02 by hand recalculation only).
- Blocked: AT-02 automation, AT-03 (content defect).
- Not run: AT-04–AT-07, AT-10 (need account, browser or live AI).
- No account was created; no production DDL; no payments.
