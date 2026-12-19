-- 0029: panel 2026-12-19 17:06 Dubai verification closure.
-- Live rolled-back negative tests: 12 of 13 classes denied/neutralised/
-- owner-policy. REAL residual: an approved payroll run's totals could be
-- inflated by its owner (net 900 -> 999999) and items added after approval;
-- draft totals/net_pay were client-computed. Excess grants also remained
-- (anon SELECT payroll/ai_usage behind own-row policies, authenticated
-- write grants on ai_usage_daily behind no write policy, assistant_messages
-- DELETE-own). Apply via Lovable database tool, zero credits, after publish.
-- Do NOT copy into drizzle/migrations.
begin;

-- Payroll integrity: totals are derived from items, net_pay is derived,
-- approved runs and their items are immutable for client roles.
create or replace function public.guard_payroll_run_totals()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    if tg_op = 'UPDATE' and old.status is distinct from 'draft' then
      raise exception 'An approved payroll run is immutable';
    end if;
    select coalesce(sum(basic_salary + allowances),0),
           coalesce(sum(deductions + tax),0),
           coalesce(sum(net_pay),0)
      into new.gross_total, new.deductions_total, new.net_total
      from public.payroll_items where run_id = new.id;
  end if;
  return new;
end $$;
revoke execute on function public.guard_payroll_run_totals() from public, anon, authenticated;
drop trigger if exists trg_guard_payroll_run_totals on public.payroll_runs;
create trigger trg_guard_payroll_run_totals
  before insert or update on public.payroll_runs
  for each row execute function public.guard_payroll_run_totals();

create or replace function public.guard_payroll_item()
returns trigger language plpgsql security definer set search_path = public as $$
declare run_status text;
begin
  if auth.uid() is not null then
    select status into run_status from public.payroll_runs
     where id = coalesce(new.run_id, old.run_id);
    if run_status is distinct from 'draft' then
      raise exception 'Items of an approved payroll run are immutable';
    end if;
    if tg_op <> 'DELETE' then
      if new.basic_salary < 0 or new.allowances < 0 or new.deductions < 0 or new.tax < 0 then
        raise exception 'Invalid payroll amounts';
      end if;
      new.net_pay := round(new.basic_salary + new.allowances - new.deductions - new.tax, 2);
      if new.net_pay < 0 then raise exception 'Payroll net cannot be negative'; end if;
      return new;
    end if;
  end if;
  return coalesce(new, old);
end $$;
revoke execute on function public.guard_payroll_item() from public, anon, authenticated;
drop trigger if exists trg_guard_payroll_item_totals on public.payroll_items;
create trigger trg_guard_payroll_item_totals
  before insert or update or delete on public.payroll_items
  for each row execute function public.guard_payroll_item();

-- Least privilege: payroll/job applications are authenticated-only;
-- ai_usage_daily is server-written (authenticated read-own only);
-- assistant history cannot be deleted client-side to steer context.
revoke all on public.payroll_runs, public.payroll_items, public.ai_usage_daily from anon;
revoke insert, update, delete on public.ai_usage_daily from authenticated;
revoke delete on public.assistant_messages from authenticated;
drop policy if exists am_own_del on public.assistant_messages;
drop policy if exists "own payroll_runs" on public.payroll_runs;
create policy "own payroll_runs" on public.payroll_runs
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own payroll_items" on public.payroll_items;
create policy "own payroll_items" on public.payroll_items
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own apps insert" on public.job_applications;
create policy "own apps insert" on public.job_applications
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "own apps select" on public.job_applications;
create policy "own apps select" on public.job_applications
  for select to authenticated
  using ((auth.uid() = user_id) or bmk_internal.has_role(auth.uid(), 'admin'::app_role));
drop policy if exists "own apps update" on public.job_applications;
create policy "own apps update" on public.job_applications
  for update to authenticated
  using ((auth.uid() = user_id) or bmk_internal.has_role(auth.uid(), 'admin'::app_role))
  with check ((auth.uid() = user_id) or bmk_internal.has_role(auth.uid(), 'admin'::app_role));

commit;
