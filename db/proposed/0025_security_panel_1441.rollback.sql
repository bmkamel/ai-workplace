-- Rollback for 0025 (restores pre-0025 grants/policies; not recommended).
begin;
drop policy if exists wfc_select_own on public.workforce_chats;
create policy wfc_own on public.workforce_chats
  for all to public using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.workforce_chats to authenticated;
grant select on public.workforce_chats to anon;
grant select, update, delete on public.contact_submissions to anon, authenticated;
grant select, update on public.user_roles to authenticated;
grant select on public.user_roles to anon;
grant select on public.assistant_messages, public.interview_messages,
  public.manager_messages, public.ai_manager_memory, public.job_applications,
  public.work_tasks, public.workflow_requests, public.points_ledger,
  public.user_achievements, public.fl_companies, public.fl_members,
  public.fl_messages, public.fl_products, public.fl_transactions,
  public.mentor_sessions to anon;
alter policy flm_delete_owner_or_self on public.fl_members to public;
alter policy flm_select_member on public.fl_members to public;
alter policy flm_update_owner on public.fl_members to public;
alter policy flmsg_delete_self on public.fl_messages to public;
alter policy flmsg_insert_member on public.fl_messages to public;
alter policy flmsg_select_member on public.fl_messages to public;
commit;
