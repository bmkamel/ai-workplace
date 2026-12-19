# WS4 — Content quality audit (Arabic/English)

Issue #217 · Workstream 4 · 2026-12-19 · Scope: user-facing copy in `src/routes`, `src/components`, `src/data`. Coverage stated honestly below.

## What was checked (by search, not row-by-row reading)
- Risky-claim terms: guarantee/مضمون/ضمان, accredited/IMA, 100% pass, unlimited/غير محدود.
- Assistant naming and "Powered by AI" wording (per the issue's binding constraints).
- Legal and career-track disclaimers.

## Findings

| # | Finding | Location | Action |
|---|---|---|---|
| C-1 | "No employment guarantee" present on jobs page, EN and AR | `jobs.index.tsx` | OK, compliant |
| C-2 | "BMK is not affiliated with IMA and guarantees no external exam result" present | `academies.index.tsx`, `career-tracks.ts`, `tracks.$trackId.tsx` | OK, compliant |
| C-3 | AI described as "generous daily usage limits", not "unlimited" | `pricing.tsx` | OK; key name `unlimited_ai` is an internal identifier, not shown to users |
| C-4 | Donation terms final, non-refundable, no ownership | `legal.ts` | OK |
| C-5 | Academy "ضمانات" and "guarantee" hits are accounting terms (sovereign guarantees, bonds) | `academies.ts`, `career-paths.ts` | OK, domain usage |
| C-6 | Saudi country task names legacy GOSI cohort without stating it | `country-tasks.ts` | **Defect for Claude/BMK** (see WS1 D1). Not a copy-only fix: changes a graded scenario. Not changed here. |
| C-7 | UAE pack employer-rate sentence merges three figures | `country-packs.ts` AE payroll | **Content defect candidate**; wording change waits for SME (WS1 D2). Not changed here. |

## Changes made
- None. No conflict-free content-only defect was found that needed fixing without SME input, so no content PR is opened from this workstream.

## Coverage statement
- Checked by targeted search on risky-claim terms and disclaimers across routes, components and data.
- Not checked: every row of academies (79 teaching entries), library, career paths, and every Arabic sentence for register. Those are not claimed as audited.

## Code-level defects for Claude/BMK
- C-6 and C-7 above (rule-data changes, owned by Claude's scope and SME).
