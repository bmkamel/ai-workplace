-- 0019: remaining Lovable security warnings hardening (2026-12-18).
-- Applied live via the Lovable database tool (free, no edit credits) in one
-- transaction; kept here as the record. Do NOT copy into drizzle migrations:
-- Lovable would replay it and fail on already-applied objects.
begin;
revoke execute on function public.erp_post_journal_entry(date, text, jsonb) from public, anon;
-- am_i_admin stays anon-executable: public pages call it and it returns
-- false for anonymous visitors; revoking it broke the public smoke check.
revoke execute on function public.fl_company_insert_guard() from public, anon, authenticated;
revoke execute on function bmk_internal.guard_fl_transactions() from public, anon, authenticated;
revoke execute on function public.guard_interview_grading() from public, anon, authenticated;
revoke execute on function bmk_internal.guard_job_applications_update() from public, anon, authenticated;
revoke execute on function bmk_internal.guard_work_tasks_insert() from public, anon, authenticated;
revoke execute on function bmk_internal.guard_work_tasks_update() from public, anon, authenticated;
alter policy "Case studies public read" on public.daily_case_studies to authenticated;
alter policy "read ex" on public.office_exercises to authenticated;
alter policy "Cohorts public read" on public.live_cohorts to authenticated;
commit;
