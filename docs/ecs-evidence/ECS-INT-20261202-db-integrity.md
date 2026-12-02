# ECS-INT-20261202-db-integrity — migration replay, cross-tenant matrix, exact trial balance

Branch `ecs/mp-01-02/schema-replay-rls-20261202`. CI run 46771167428 (MP-12 DB integrity) → success.
Environment: `supabase/postgres:17.6.1.127`, `--network none`, synthetic users only.

## G1 finding — repository migrations do not reproduce production (P0 for G1)
Replay of `supabase/migrations` (+ 0012/0016/0017): **63 ok, 23 failed**.
Failure causes: objects that exist in production but are created by no migration in the repo —
schema `bmk_internal`, `public.am_i_admin()`, `public.prevent_cohort_xp_client_update()`, `public.purchase_shop_item_atomic()`,
tables `cohort_enrollments`, `mentor_sessions`, `page_visibility`; plus platform schemas absent from the plain image (`cron`, `storage`).
| Fingerprint | Rebuilt from repo | Production 2026-12-01 |
|---|---|---|
| public tables | 158 | 191 |
| public policies | 257 | 308 |
| public functions | 137 | 143 |
| public triggers | 59 | 74 |
| public indexes | 259 | 327 |
| tables with user_id | 103 | 113 |
| tables without RLS | 0 | 0 |
**Consequence:** the database cannot be rebuilt from source today; recovery depends on the backup. **Fix path:** generate a schema-only baseline migration from the verified backup restore (`pg_restore --schema-only` on the operator restore), commit it, and mark the 83 historical files as applied (`supabase migration repair`) — requires the operator restore (G1 step 2).

## G2 — automated cross-tenant matrix (`tests/db/rls_cross_tenant_matrix.sql`)
On the rebuilt schema: 103 tables with `user_id`; 66 seeded generically; **all 66 pass the owner positive control**; user B read/update/delete of user A's rows: **0 / 0 / 0**; anon read: **0**. 37 tables could not be seeded generically (FK/check constraints) and are not covered yet. Coverage is limited to the reproducible part of the schema; rerun on the operator restore for full production coverage.

## G4 — exact trial balance and statements
Defects in main: `/financial-reports` aggregated journal lines in the browser **including draft entries**, with float sums and the PostgREST 1000-row default (silent truncation); `getTrialBalance` had the same cap and float sums.
Fix: `db/proposed/0018_erp_trial_balance.sql` (SECURITY INVOKER, posted only, numeric sums, optional as-of date) + `src/lib/ledger.ts` (cents) + `getFinancialStatements` server fn; page now uses it.
Tests: `tests/db/run_erp_trial_balance.sh` PASS (1,200 posted lines > 1000 cap, draft 999 excluded, user B excluded, as-of filter, anon denied); `tests/unit/ledger.test.ts` 7/7 — independent hand-computed 9-transaction cycle (capital, credit purchase with VAT, credit sale with VAT, COGS, supplier payment, collection, salaries, depreciation, equipment): TB 139,350.84 = 139,350.84; net income 6,249.83; A = L + E + current earnings, difference 0.
Deployment order: apply 0018 before deploying this code (otherwise the trial balance shows an error, never wrong numbers).


## Update — reproducible schema achieved (CI run 46773725745, commit 9364df2)
Root causes of the 23 replay failures and fixes:
1. Migration `20260629080536` calls `cron.schedule`: pg_cron was enabled in production when it ran → replay environment enables pg_cron (jobs disabled, no network).
2. `storage.objects` is created by the Supabase storage service → official `supabase/storage` v1.33.0 tenant migrations applied with the upstream switch `storage.install_roles=false` (43/49 applied; the other 6 use CONCURRENTLY/COMMIT and now run without an outer transaction, as the storage service does).
3. **Production-only objects never committed to the repo**: tables `accounting_starter_progress`, `referrals`, `site_theme_settings`, `paypal_settings`, `subscription_consents`; functions `erp_post_journal_entry` (core posting engine), `guard_interview_grading` (+ trigger), `paypal_apply_event`, `paypal_public_status`, `paypal_reserve_consent`, `paypal_save_prices` → captured from the production catalog into `supabase/migrations/20261130000000_ecs_capture_production_drift.sql` (idempotent, no-op on production).

| Fingerprint | Before | After | Production |
|---|---|---|---|
| migrations ok / failed | 63 / 23 | **89 / 0** (86 repo + 0012, 0016, 0017, 0018, 0019) | — |
| public tables | 158 | 192 (191 + proposed `ai_usage_global_daily`) | 191 |
| tables with user_id | 103 | **113** | 113 |
| public policies | 257 | 317 | 308 |
| public triggers | 59 | 76 | 74 |
| public indexes | 259 | 326 | 327 |
| tables without RLS | 0 | 0 | 0 |
Residual drift (+9 policies, +2 triggers, −1 index) means production differs from what its own migration history produces (objects dropped/changed outside migrations). Item-level diff is the next step (object inventory in artifact `ecs-db-integrity`).

Cross-tenant matrix on the reproduced schema: 113 user_id tables, 72 seeded, all positive controls pass, **0 cross-user reads, 0 cross-user updates, 0 cross-user deletes, 0 anon reads**.
