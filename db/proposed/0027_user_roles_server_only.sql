-- 0027 (PROPOSED, not applied): user_roles becomes server-write-only.
--
-- Panel re-run 2026-12-19 15:39 Dubai: 10 warnings, 0 critical, 9
-- outdated, 1 non-outdated: "Users can award themselves a role, money,
-- or a win". Negative tests already proved self-award is denied
-- (42501) and points/achievements are SELECT-only; the residual
-- scanner trigger was the client-side user_roles delete/insert in
-- admin.users.tsx (admin-only RLS). That write now goes through the
-- setUserRole server function (exact admin row check with the
-- caller's scoped client, service-role write, self-demotion and
-- last-admin guards), so no browser path needs INSERT/DELETE.
--
-- Applying this needs the owner's explicit named DDL approval for
-- 0027 (production DDL outside the named Group 1 migrations is not
-- covered by standing approval). Apply via the Lovable database
-- tool, do NOT copy into drizzle/migrations (Lovable would re-run
-- and fail), then re-run the security panel and record the result.
-- Rollback: 0027_user_roles_server_only.rollback.sql.

begin;

revoke insert, delete on public.user_roles from authenticated;
revoke all on public.user_roles from anon;

-- Drop any client write policies on user_roles if present; SELECT
-- policies (own role / admin list) stay untouched. Policy names are
-- discovered dynamically so this is safe whatever they are called.
do $$
declare
  p record;
begin
  for p in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_roles'
      and cmd in ('INSERT', 'UPDATE', 'DELETE', 'ALL')
  loop
    execute format('drop policy if exists %I on public.user_roles', p.policyname);
  end loop;
end $$;

commit;
