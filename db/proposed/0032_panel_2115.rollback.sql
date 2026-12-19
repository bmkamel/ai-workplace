-- Rollback 0032 (restores pre-0032 grants/policies; not recommended).
begin;
grant select, insert, update, delete on public.cv_analyses to authenticated;
grant select on public.cv_analyses to anon;
drop policy if exists "own cv read" on public.cv_analyses;
create policy "users manage own cv" on public.cv_analyses
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert on public.office_submissions to authenticated;
grant select on public.office_submissions to anon;
create policy "office_submissions_insert_own" on public.office_submissions
  for insert to authenticated with check (auth.uid() = user_id);
grant select, insert, update, delete on public.academy_progress to authenticated;
grant select on public.academy_progress to anon;
grant select, insert, update, delete on public.interview_scorecards to authenticated;
grant select on public.interview_scorecards to anon;
commit;
