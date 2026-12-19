-- Rollback 0031: restore own-row write policies/grants (pre-panel state).
begin;
grant insert, update, delete on public.journey_quest_progress to authenticated;
drop policy if exists "own quest progress read" on public.journey_quest_progress;
create policy "Users manage own quest progress" on public.journey_quest_progress
  for all to public using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant insert, update, delete on public.user_scenario_runs to authenticated;
drop policy if exists "own scenario runs read" on public.user_scenario_runs;
create policy "usr_own" on public.user_scenario_runs for all to authenticated
  using (auth.uid() = user_id or bmk_internal.has_role(auth.uid(), 'admin'::app_role))
  with check (auth.uid() = user_id);
grant insert, update, delete on public.performance_reviews to authenticated;
create policy "Users can insert own performance reviews" on public.performance_reviews
  for insert to authenticated with check (auth.uid() = user_id);
grant insert, update, delete on public.user_career_history to authenticated;
create policy "own career write" on public.user_career_history
  for all to public using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select on public.user_career_progression to anon;
grant select on public.user_competency_scores to anon;
commit;
