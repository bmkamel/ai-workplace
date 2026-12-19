-- 0027: panel 2026-12-19 15:53 Dubai closure.
-- Critical (outdated label): anyone could read the career-task roadmap.
-- Live negative test before apply: anon SELECT on career_levels = 11 rows
-- (policy career_levels_read_all USING(true) for public + anon grant).
-- Warning (non-outdated): users can award themselves a role/money/win.
-- Live negative test: authenticated fake user self-insert admin role
-- denied 42501 by RLS; points_ledger/user_achievements SELECT-only.
-- Residual paths were client user_roles writes in admin.users.tsx
-- (now setUserRole server function) and excess grants/policies below.
-- Apply AFTER the server-role code is published, via Lovable database
-- tool, zero credits. Do NOT copy into drizzle/migrations.
begin;

-- Roadmap: authenticated learners only; no client writes at all.
revoke all on public.career_levels from anon;
revoke insert, update, delete on public.career_levels from authenticated;
drop policy if exists career_levels_read_all on public.career_levels;
drop policy if exists career_levels_admin_write on public.career_levels;
create policy career_levels_read_authenticated
  on public.career_levels for select to authenticated using (true);

-- Roles: server-write only (service role bypasses RLS/grants).
revoke insert, update, delete on public.user_roles from authenticated;
revoke all on public.user_roles from anon;
drop policy if exists "Admins can insert roles" on public.user_roles;
drop policy if exists "Admins can delete roles" on public.user_roles;

-- Money/win ledgers stay SELECT-only for authenticated, nothing for anon.
revoke insert, update, delete on public.points_ledger from authenticated;
revoke all on public.points_ledger from anon;
revoke insert, update, delete on public.user_achievements from authenticated;
revoke all on public.user_achievements from anon;

commit;
