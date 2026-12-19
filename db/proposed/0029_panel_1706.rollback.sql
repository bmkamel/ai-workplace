-- Rollback for 0029 (restores prior permissive state; use only if a
-- regression is proven — it re-opens approved-payroll inflation).
begin;
drop trigger if exists trg_guard_payroll_run_totals on public.payroll_runs;
drop trigger if exists trg_guard_payroll_item_totals on public.payroll_items;
drop function if exists public.guard_payroll_run_totals();
drop function if exists public.guard_payroll_item();
grant select on public.payroll_runs, public.payroll_items, public.ai_usage_daily to anon;
grant insert, update, delete on public.ai_usage_daily to authenticated;
grant delete on public.assistant_messages to authenticated;
create policy am_own_del on public.assistant_messages
  for delete to authenticated using (auth.uid() = user_id);
commit;
