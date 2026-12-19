-- Rollback for 0027 (restores authenticated INSERT/DELETE grants on
-- user_roles; not recommended). Write policies dropped by 0027 are
-- NOT recreated here: recreate the admin insert/delete policies by
-- hand from the pre-0027 pg_policies snapshot if a rollback is ever
-- genuinely required, so no policy is restored blindly.
begin;
grant insert, delete on public.user_roles to authenticated;
commit;
