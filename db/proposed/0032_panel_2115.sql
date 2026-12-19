-- 0032: panel 2026-12-19 21:15 Dubai. Live rolled-back tests (real user id,
-- authenticated role): fl_transactions fake sale/promotion insert DENIED
-- 42501 (already member-SELECT-only + guard trigger), academy_progress and
-- interview_scorecards fake 100 inserts DENIED 42501 (SELECT-only policies).
-- REAL residuals: cv_analyses fake ai_score=100 insert ALLOWED (own-row ALL
-- policy) and office_submissions fake ai_score=100/evaluated insert ALLOWED
-- (own-row INSERT policy). Fix: assessment-score tables are server-write-only;
-- learners keep own-row SELECT (admins keep all-row SELECT where it existed).
-- Writers moved to service role: analyzeCv (validated AI analysis) and
-- submitOfficeExercise (validateAiGrade, NOT_GRADED honesty preserved).
-- Apply via Lovable database tool after publish, zero credits. NOT Drizzle.
begin;
revoke all on public.cv_analyses from anon, authenticated;
grant select on public.cv_analyses to authenticated;
drop policy if exists "users manage own cv" on public.cv_analyses;
drop policy if exists "own cv read" on public.cv_analyses;
create policy "own cv read" on public.cv_analyses
  for select to authenticated using (auth.uid() = user_id);
-- "admins view all cv" SELECT policy is kept unchanged.

revoke all on public.office_submissions from anon, authenticated;
grant select on public.office_submissions to authenticated;
drop policy if exists "office_submissions_insert_own" on public.office_submissions;
-- "office_submissions_select_own" SELECT policy is kept unchanged.

-- Already denied live; strip excess write grants / anon SELECT for least
-- privilege so the scanner class cannot reopen through grants alone.
revoke all on public.academy_progress from anon, authenticated;
grant select on public.academy_progress to authenticated;
revoke all on public.interview_scorecards from anon, authenticated;
grant select on public.interview_scorecards to authenticated;
revoke all on public.fl_transactions from anon, authenticated;
grant select on public.fl_transactions to authenticated;
commit;
