-- Panel 2026-12-20 00:06: gated route catalogue must not be readable by anon.
-- Anonymous visitors may read only public-category page visibility rows;
-- signed-in learners may read app/ERP rows needed by PageGate/navigation.
drop policy if exists "pv read all" on public.page_visibility;
drop policy if exists "pv read public or authenticated" on public.page_visibility;
create policy "pv read public or authenticated"
  on public.page_visibility
  for select
  to public
  using (category = 'public' or auth.uid() is not null);

-- These gated training tables already have authenticated-only policies;
-- remove the residual anon SELECT grants so direct anon reads are denied.
revoke select on public.office_exercises from anon;
revoke select on public.daily_case_studies from anon;
revoke select on public.live_cohorts from anon;
