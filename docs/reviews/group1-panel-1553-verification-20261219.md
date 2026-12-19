# Group 1 panel 15:53 verification — 2026-12-19 Dubai

Panel: 1 critical (outdated) anyone read career-task roadmap; 1 warning
(non-outdated) self-award role/money/win; 8 outdated warnings previously
closed by migrations 0021–0026 and code (not re-claimed here).

## Live negative tests before fix (rolled back)
- anon role: `SELECT count(*) FROM career_levels` = 11 rows. REAL gap:
  policy `career_levels_read_all` SELECT to public USING(true), anon
  SELECT grant, authenticated INSERT/UPDATE/DELETE grants (admin-write
  policy). Roadmap thresholds were readable pre-sign-in.
- authenticated fake user (uuid …0001): self-insert
  `user_roles(user_id, 'admin')` denied 42501 (RLS admin-only insert).
  `points_ledger` and `user_achievements`: authenticated SELECT grant
  only, own-row/admin SELECT policies. Self-award already denied; the
  residual scanner path was client-side user_roles delete/insert in
  admin.users.tsx plus excess grants.

## Fix
- Role assignment server-only: `setUserRole` server function (exact
  admin row via caller-scoped client, service-role write, self-demotion
  and last-admin guards); guard test forbids client writes to
  user_roles/points_ledger/user_achievements. (PR #210 rebased onto
  current main; its staged 0026 renumbered 0027 — 0026 is the applied
  contact sender-hash migration.)
- Migration `db/proposed/0027_panel_1553.sql` (+rollback): career_levels
  anon revoked, authenticated read-only with authenticated-only SELECT
  policy; user_roles/points_ledger/user_achievements client write grants
  and role write policies revoked/dropped. Apply after publish via the
  Lovable database tool (zero credits), never copied into Drizzle.

## After apply (recorded 2026-12-19)
- PR #212 merged 5a885e8 (qa clean on head d111b46), published free
  (deployment f71db1e0), site 200. Migration 0027 APPLIED live via
  Lovable database tool, zero credits; Lovable warning: not recorded in
  Drizzle migrations, do not copy there; if a later Lovable migration
  fails on existing objects, contact Lovable support.
- Negative re-tests (rolled back): anon career_levels denied 42501
  permission denied; authenticated career_levels read = 11 rows;
  authenticated self-role insert denied 42501 permission denied.
- Panel re-run still required by parent browser; zero not claimed.
