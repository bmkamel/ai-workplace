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
