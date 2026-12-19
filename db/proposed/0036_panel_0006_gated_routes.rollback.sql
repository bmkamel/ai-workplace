drop policy if exists "pv read public or authenticated" on public.page_visibility;
create policy "pv read all"
  on public.page_visibility
  for select
  to public
  using (true);
grant select on public.office_exercises to anon;
grant select on public.daily_case_studies to anon;
grant select on public.live_cohorts to anon;
