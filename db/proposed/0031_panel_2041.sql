-- 0031: panel 2026-12-19 20:41 Dubai. Live rolled-back tests: authenticated
-- fake journey_quest_progress, performance_reviews (100/promotion),
-- user_scenario_runs (100) and user_career_history (100) inserts ALLOWED
-- (own-row ALL/INSERT policies). user_career_progression and
-- user_competency_scores already DENIED 42501 (server-only).
-- Fix: progression/training-score tables are server-write-only; learners
-- keep own-row SELECT. Journey toggles go through setJourneyQuestProgress
-- (catalog-validated); scenario runs/performance reviews/career history
-- are already written by server functions/cron via service role.
-- Apply via Lovable database tool after publish, zero credits. NOT Drizzle.
begin;
revoke all on public.journey_quest_progress from anon, authenticated;
grant select on public.journey_quest_progress to authenticated;
drop policy if exists "Users manage own quest progress" on public.journey_quest_progress;
drop policy if exists "own quest progress read" on public.journey_quest_progress;
create policy "own quest progress read" on public.journey_quest_progress
  for select to authenticated using (auth.uid() = user_id);

revoke all on public.user_scenario_runs from anon, authenticated;
grant select on public.user_scenario_runs to authenticated;
drop policy if exists "usr_own" on public.user_scenario_runs;
drop policy if exists "own scenario runs read" on public.user_scenario_runs;
create policy "own scenario runs read" on public.user_scenario_runs
  for select to authenticated
  using (auth.uid() = user_id or bmk_internal.has_role(auth.uid(), 'admin'::app_role));

revoke all on public.performance_reviews from anon, authenticated;
grant select on public.performance_reviews to authenticated;
drop policy if exists "Users can insert own performance reviews" on public.performance_reviews;
drop policy if exists "own reviews" on public.performance_reviews;
create policy "own reviews" on public.performance_reviews
  for select to authenticated using (auth.uid() = user_id);

revoke all on public.user_career_history from anon, authenticated;
grant select on public.user_career_history to authenticated;
drop policy if exists "own career write" on public.user_career_history;
drop policy if exists "own career" on public.user_career_history;
create policy "own career" on public.user_career_history
  for select to authenticated
  using (auth.uid() = user_id or bmk_internal.has_role(auth.uid(), 'admin'::app_role));

-- Already server-only; revoke anon SELECT for least privilege.
revoke select on public.user_career_progression from anon;
revoke select on public.user_competency_scores from anon;
commit;
