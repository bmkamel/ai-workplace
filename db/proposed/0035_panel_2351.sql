-- 0035 Group 1 panel 23:51 hardening. APPLIED live 2026-12-19 via Lovable database tool, zero credits.
-- Not in Drizzle history; do not copy into drizzle/migrations (Lovable warning).
begin;
revoke insert,update,delete on public.certificates from anon, authenticated;
revoke insert,update,delete on public.payroll_runs, public.payroll_items from anon, authenticated;
drop policy if exists "own payroll_runs" on public.payroll_runs;
drop policy if exists "own payroll_items" on public.payroll_items;
drop policy if exists "payroll_runs_own_read" on public.payroll_runs;
drop policy if exists "payroll_items_own_read" on public.payroll_items;
create policy "payroll_runs_own_read" on public.payroll_runs for select to authenticated using (auth.uid()=user_id);
create policy "payroll_items_own_read" on public.payroll_items for select to authenticated using (auth.uid()=user_id);
drop policy if exists "ai_logs_insert_own" on public.ai_gateway_logs;
revoke insert,update,delete on public.ai_gateway_logs from anon, authenticated;
revoke select on public.ai_gateway_logs from anon;
commit;
