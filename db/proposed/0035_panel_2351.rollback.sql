-- Rollback 0035 (restores prior excess grants/policies; not recommended).
begin;
grant insert,update,delete on public.certificates to authenticated;
grant insert,update,delete on public.payroll_runs, public.payroll_items to authenticated;
drop policy if exists "payroll_runs_own_read" on public.payroll_runs;
drop policy if exists "payroll_items_own_read" on public.payroll_items;
create policy "own payroll_runs" on public.payroll_runs for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "own payroll_items" on public.payroll_items for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id);
grant insert,update,delete on public.ai_gateway_logs to authenticated;
grant select on public.ai_gateway_logs to anon;
create policy "ai_logs_insert_own" on public.ai_gateway_logs for insert to authenticated with check ((user_id=auth.uid()) or (user_id is null));
commit;
