-- Rollback for 0028_payroll_approved_immutable.sql (proposed, not applied). Restores prior permissive state;
-- use only if a regression is proven — it re-opens the gaps.
DROP TRIGGER IF EXISTS trg_guard_payroll_item ON public.payroll_items;
DROP FUNCTION IF EXISTS public.guard_payroll_item();
DROP TRIGGER IF EXISTS trg_guard_payroll_run_immutable ON public.payroll_runs;
DROP FUNCTION IF EXISTS public.guard_payroll_run_immutable();
GRANT SELECT ON public.payroll_runs, public.payroll_items, public.ai_usage_daily TO anon;
GRANT INSERT, UPDATE, DELETE ON public.ai_usage_daily TO authenticated;
GRANT DELETE ON public.assistant_messages TO authenticated;
CREATE POLICY am_own_del ON public.assistant_messages
  FOR DELETE TO authenticated USING (auth.uid() = user_id);
