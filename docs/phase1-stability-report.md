# BMK — Phase 1 (stability & security) report

Baseline: HEAD `34d056e9` (same as the audit commit; no changes since the audit).

## Awaiting owner approval
1. **BMK-009 database change** — `db/proposed/0012_journal_posted_immutability.sql` is NOT applied.
   The project has a single database shared by preview and the published site, so applying it changes production.
   Verified on a throwaway local Postgres 16: `tests/db/run_journal_immutability.sh` (14/14 pass, must run as a non-root user).
   To apply after approval: run the file through the migration tool, then add a "Reverse entry" button that calls `erp_reverse_journal_entry`.
2. **BMK-002 environment check** — the code now refuses the test login bypass in production builds and on any non-localhost host.
   Whether `BMK_TEST_MODE_TOKEN` / `BMK_TEST_USER_ID` exist in the hosted secrets can only be confirmed by the owner in Project Settings → Secrets; values were not read.

## BMK-001 — canonical backend project (decision for the owner)
References found in code/CI:
- `supabase/config.toml` → project_id `rzobfxuqxnqwlkbejtum`
- `.env` → `SUPABASE_URL` / `VITE_SUPABASE_URL` point to the same project
- `tests/e2e/test_access_denial.py` → hard-codes the same URL and publishable key
- `.github/workflows/e2e.yml` → reads `VITE_SUPABASE_URL` from GitHub secrets (value not visible here; may point elsewhere)

To confirm the canonical project the owner must: (a) check the GitHub repository secret `VITE_SUPABASE_URL`,
(b) confirm the published site (careersimulation.org) uses this same backend, (c) decide what happens to any other project. Nothing was moved or deleted.

## BMK-003 — wording that needs human review (not changed)
These phrases describe BMK's own certificates as "accredited/approved" (معتمدة) without any accrediting body named in the repository:
- `src/routes/assessment.tsx:18` — "شهادات معتمدة"
- `src/routes/_authenticated/certificates.tsx:31` — "شهادات معتمدة بأرقام تحقق"
- `src/data/explainer-script.ts:137,145` — "شهادة رقمية معتمدة"
- `src/data/training-catalog.ts:50` — "شهادة BMK IFRS Practitioner معتمدة"; `:293` "اختبار شهادة معتمدة"
- `src/lib/training-plan.functions.ts:164`, `src/lib/employment-contracts.functions.ts:48` — "سجل BMK المعتمد"
- `src/routes/api/public/stats.ts` — lists IFRS/IAS/IPSAS/ISA/COSO/GAAP as "standards" (training coverage, not certification)
Owner action: provide evidence of accreditation, or approve neutral wording such as "verifiable BMK certificate".
Uses of "معتمد" meaning "approved" inside simulations (procurement, policies, budgets) are fine.

## BMK-009 — completion (2026-10-20)

- Local copy of the live journal schema (`tests/db/fixtures/journal_live_schema.sql`), taken with read-only catalog queries: real columns, defaults, FKs, RLS policies, table grants and `erp_post_journal_entry` verbatim.
- Migration `db/proposed/0012_journal_posted_immutability.sql` now also writes `audit_logs` rows (`journal.posted`, `journal.reversed`) via a SECURITY DEFINER trigger; learners still cannot read or write audit rows.
- Non-destructive rollback: `db/proposed/0012_journal_posted_immutability.rollback.sql` (keeps `reverses_entry_id` data and audit rows).
- Test: `tests/db/run_journal_live_schema.sh` — 40/40 PASS (baseline gap, migration on existing data, immutability, RLS for other learner and anon, reversal, audit, drafts, service role, rollback, re-apply). Earlier test 14/14 PASS, ai_access PASS.
- Finding (pre-existing, not caused by 0012): deleting a user who has journal lines fails because `erp_journal_lines.account_id` is ON DELETE RESTRICT. Needs owner decision; unchanged.
- BLOCKED: applying to the shared preview/production database (owner approval); verification against real production data volumes, the real `bmk_internal.has_role` and other triggers outside the journal tables; reversal button in the UI (depends on applying the migration).
