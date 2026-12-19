-- Rollback 0027 (not recommended): restores prior grants/policies.
begin;
grant select on public.career_levels to anon;
grant insert, update, delete on public.career_levels to authenticated;
drop policy if exists career_levels_read_authenticated on public.career_levels;
create policy career_levels_read_all on public.career_levels for select to public using (true);
create policy career_levels_admin_write on public.career_levels for all to authenticated
  using (bmk_internal.has_role(auth.uid(), 'admin'::app_role))
  with check (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
grant insert, delete on public.user_roles to authenticated;
create policy "Admins can insert roles" on public.user_roles for insert to authenticated
  with check (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
create policy "Admins can delete roles" on public.user_roles for delete to authenticated
  using (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
commit;
