-- PROPOSED only (Group 1 panel 2026-12-19 17:06: inflate approved
-- payroll totals). Apply via the Lovable database tool after the code
-- publish, zero credits; never copy into drizzle/migrations.
-- Code already closes the server path (payroll.functions.ts +
-- payroll-guard.ts); this closes direct PostgREST writes:
--  * payroll_items.net_pay is forced from its components;
--  * items of a non-draft run cannot be inserted/updated/deleted by a
--    signed-in user;
--  * a non-draft run's totals/status cannot be changed by a signed-in
--    user (service role, auth.uid() IS NULL, is the server path).

CREATE OR REPLACE FUNCTION public.guard_payroll_item()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  run_status text;
  run_owner uuid;
BEGIN
  SELECT status, user_id INTO run_status, run_owner
  FROM public.payroll_runs
  WHERE id = COALESCE(NEW.run_id, OLD.run_id);
  IF run_status IS NULL THEN
    RAISE EXCEPTION 'Payroll run not found';
  END IF;
  IF auth.uid() IS NOT NULL AND run_status <> 'draft' THEN
    RAISE EXCEPTION 'Approved payroll runs cannot be changed';
  END IF;
  IF TG_OP <> 'DELETE' THEN
    IF NEW.basic_salary < 0 OR NEW.allowances < 0
       OR NEW.deductions < 0 OR NEW.tax < 0 THEN
      RAISE EXCEPTION 'Invalid payroll amounts';
    END IF;
    NEW.net_pay := NEW.basic_salary + NEW.allowances - NEW.deductions - NEW.tax;
    IF NEW.net_pay < 0 THEN
      RAISE EXCEPTION 'Payroll net cannot be negative';
    END IF;
    RETURN NEW;
  END IF;
  RETURN OLD;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_payroll_item() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_payroll_item ON public.payroll_items;
CREATE TRIGGER trg_guard_payroll_item
  BEFORE INSERT OR UPDATE OR DELETE ON public.payroll_items
  FOR EACH ROW EXECUTE FUNCTION public.guard_payroll_item();

CREATE OR REPLACE FUNCTION public.guard_payroll_run_immutable()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND OLD.status <> 'draft'
     AND (NEW.status IS DISTINCT FROM OLD.status
          OR NEW.gross_total IS DISTINCT FROM OLD.gross_total
          OR NEW.deductions_total IS DISTINCT FROM OLD.deductions_total
          OR NEW.net_total IS DISTINCT FROM OLD.net_total
          OR NEW.user_id IS DISTINCT FROM OLD.user_id) THEN
    RAISE EXCEPTION 'Approved payroll runs cannot be changed';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.guard_payroll_run_immutable() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_payroll_run_immutable ON public.payroll_runs;
CREATE TRIGGER trg_guard_payroll_run_immutable
  BEFORE UPDATE ON public.payroll_runs
  FOR EACH ROW EXECUTE FUNCTION public.guard_payroll_run_immutable();
