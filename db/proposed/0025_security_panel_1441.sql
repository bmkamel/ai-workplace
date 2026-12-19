-- 0025: Lovable panel re-run 2026-12-19 14:41 Dubai (12 warnings, no critical)
-- Applied to production via Lovable database tool under Bassem's Group 1
-- complete approval. NOT recorded in Drizzle migrations; do not copy into
-- drizzle/migrations (Lovable would re-run and fail).
--
-- Real gap: workforce_chats was client-writable (ALL own policy), so a
-- learner could plant fake assistant turns in the messages array and steer
-- the executive persona. History is now server-written (supabaseAdmin in
-- sendWorkforceMessage after the RLS ownership read); clients keep SELECT.
--
-- Least-privilege grant cleanup (RLS already blocked these, but excess
-- anon/authenticated grants are what the scanner keeps flagging as
-- self-award role/money/win and contact-submission read paths):
--   * anon loses every grant on private learner/admin tables below.
--   * contact_submissions: authenticated keeps SELECT/UPDATE only
--     (admin list + mark handled, both behind am_i_admin() RLS);
--     INSERT stays service-role (submitContact), DELETE nobody.
--   * user_roles: authenticated loses UPDATE (no update policy exists;
--     admin insert/delete policies remain, self-award already denied).
--   * fl_members/fl_messages policies move from public to authenticated.

begin;

-- workforce_chats: server-written history, client read-own only.
drop policy if exists wfc_own on public.workforce_chats;
drop policy if exists wfc_select_own on public.workforce_chats;
create policy wfc_select_own on public.workforce_chats
  for select to authenticated using (auth.uid() = user_id);
revoke insert, update, delete on public.workforce_chats from authenticated;
revoke all on public.workforce_chats from anon;

-- contact_submissions: private submissions, admin-only via RLS.
revoke all on public.contact_submissions from anon;
revoke insert, delete on public.contact_submissions from authenticated;

-- user_roles: no client UPDATE path.
revoke update on public.user_roles from authenticated;
revoke all on public.user_roles from anon;

-- Private tables: anon needs no grant at all (RLS already denied reads).
revoke all on public.assistant_messages from anon;
revoke all on public.interview_messages from anon;
revoke all on public.manager_messages from anon;
revoke all on public.ai_manager_memory from anon;
revoke all on public.job_applications from anon;
revoke all on public.work_tasks from anon;
revoke all on public.workflow_requests from anon;
revoke all on public.points_ledger from anon;
revoke all on public.user_achievements from anon;
revoke all on public.fl_companies from anon;
revoke all on public.fl_members from anon;
revoke all on public.fl_messages from anon;
revoke all on public.fl_products from anon;
revoke all on public.fl_transactions from anon;
revoke all on public.mentor_sessions from anon;

-- FL member/message policies: authenticated only, not public.
alter policy flm_delete_owner_or_self on public.fl_members to authenticated;
alter policy flm_select_member on public.fl_members to authenticated;
alter policy flm_update_owner on public.fl_members to authenticated;
alter policy flmsg_delete_self on public.fl_messages to authenticated;
alter policy flmsg_insert_member on public.fl_messages to authenticated;
alter policy flmsg_select_member on public.fl_messages to authenticated;

commit;
