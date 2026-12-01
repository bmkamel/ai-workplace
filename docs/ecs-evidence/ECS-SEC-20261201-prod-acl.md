# ECS-SEC-20261201-prod-acl — production ACL reconciliation (MP-02 / G2)

Work ID: ECS-SEC-20261201-prod-acl | Branch: `ecs/mp-02/prod-acl-reconcile-20261201` | Base: main `7cef7ad` (PR #7 merge)
Target: Supabase `qanvrvgdqmobtegmwzfd` (display name "IPSAS Project"). Identity check: the published
careersimulation.org bundle references `https://qanvrvgdqmobtegmwzfd.supabase.co`; server version 17.6.

## Finding: main ≠ production
- `supabase/migrations/20261201124319_mp02_security_hardening.sql` is in main but was **not** applied to production
  (production `supabase_migrations` history held only `20261127100849 accounting_starter_progress`).
- The published site is still the pre-PR #7 build (bundle contains `lovable-preview-auth`, `lovableproject.com`).
  It reads `academy_quizzes` from the browser (`select id,position,question_en,question_ar,options`) and grades
  through a service-role server function (same shape as `src/lib/academy.functions.ts` at `50d234d`).
  Applying the full table lockdown before deploying main would break live quizzes.

## Applied to production 2026-12-01 (owner-approved in session)
| Migration name (prod history) | Content | Repo source |
|---|---|---|
| `mp02_secdef_execute_hardening` | Function EXECUTE grants: identical to the function section of `20261201124319` (trigger fns revoked; PayPal mutation RPCs service_role only; auth-guarded RPCs + gov RLS helpers authenticated only; `paypal_public_status` kept public) | subset of `supabase/migrations/20261201124319_mp02_security_hardening.sql` |
| `mp02_academy_quiz_answer_column_guard` | Column-level SELECT on safe quiz columns only; no client writes | `db/proposed/0016_academy_quiz_answer_column_guard.sql` (+ rollback) |
| data change | `paypal_settings.enabled` true → false (environment `live` kept). `paypal_apply_event` does not read `enabled`, so the existing subscription's webhooks are unaffected | rollback: `update public.paypal_settings set enabled=true where id=1;` |

## Verification
- Isolated: `tests/db/run_academy_quiz_column_guard.sh` → `academy_quiz_column_guard: PASS` (local PG16; leak reproduced before, safe columns readable after, 7 negative checks denied, service role reads answers, idempotent re-apply).
- Live, anonymous publishable key via PostgREST:
  - RPC `paypal_apply_event`, `paypal_reserve_consent`, `paypal_save_prices`, `purchase_shop_item_atomic`, `fl_accept_invite_by_code`, `is_gov_entity_member`, `can_manage_gov_entity` → 401 / 42501.
  - RPC `paypal_public_status` → 200 `{"enabled": false, "environment": "live", ...}`.
  - `academy_quizzes?select=id,position,question_en,question_ar,options` → 200; `select=correct_index`, `select=explanation_en`, `select=*`, `PATCH` → 401 / 42501.
  - careersimulation.org and `/academy/ifrs` → 200 after changes.
- Supabase security advisor: anon SECURITY DEFINER findings 13 → 1 (`paypal_public_status`, intentional).

## Not yet done (deliberately)
- Table section of `20261201124319` (`ai_provider_keys`, `integration_keys` revoke; full `academy_quizzes` lockdown):
  apply **after** main is deployed. Current exposure is limited: both key tables are RLS admin-only and hold zero non-empty plaintext keys per earlier audit.
- Authenticated cross-user / cross-org negative tests on production need dedicated synthetic test accounts.
- Supabase Auth leaked-password protection is disabled (dashboard setting).
- Production migration history still differs from `supabase/migrations/` (83 files vs 3 recorded rows); reconcile with `supabase migration repair` only after a full schema diff.

## Rollback
`GRANT EXECUTE ON FUNCTION <each function> TO PUBLIC;` · `db/proposed/0016_academy_quiz_answer_column_guard.rollback.sql` · PayPal statement above.
