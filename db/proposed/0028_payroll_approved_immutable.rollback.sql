-- Rollback for 0028_payroll_approved_immutable.sql (proposed).
DROP TRIGGER IF EXISTS trg_guard_payroll_item ON public.payroll_items;
DROP FUNCTION IF EXISTS public.guard_payroll_item();
DROP TRIGGER IF EXISTS trg_guard_payroll_run_immutable ON public.payroll_runs;
DROP FUNCTION IF EXISTS public.guard_payroll_run_immutable();
