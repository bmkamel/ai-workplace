-- PROPOSED only, NOT APPLIED (Group 1 panel 2026-12-19 17:06).
-- Consolidated single 0028 superseding the duplicate drafts in PR #223
-- and PR #224. Needs the owner's explicit named approval for 0028
-- before any production DDL; then apply via the Lovable database tool
-- after publish, zero credits; never copy into drizzle/migrations.
-- Live rolled-back evidence (PR #224): approved totals were inflatable
-- by the owner (net 900 -> 999999) and items addable post-approval.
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

-- Least privilege (from PR #224 verification): payroll and job
-- applications are authenticated-only; ai_usage_daily is server-written
-- (authenticated read-own only); assistant history cannot be deleted
-- client-side to steer context.
REVOKE ALL ON public.payroll_runs, public.payroll_items, public.ai_usage_daily FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.ai_usage_daily FROM authenticated;
REVOKE DELETE ON public.assistant_messages FROM authenticated;
DROP POLICY IF EXISTS am_own_del ON public.assistant_messages;
DROP POLICY IF EXISTS "own payroll_runs" ON public.payroll_runs;
CREATE POLICY "own payroll_runs" ON public.payroll_runs
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "own payroll_items" ON public.payroll_items;
CREATE POLICY "own payroll_items" ON public.payroll_items
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "own apps insert" ON public.job_applications;
CREATE POLICY "own apps insert" ON public.job_applications
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "own apps select" ON public.job_applications;
CREATE POLICY "own apps select" ON public.job_applications
  FOR SELECT TO authenticated
  USING ((auth.uid() = user_id) OR bmk_internal.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "own apps update" ON public.job_applications;
CREATE POLICY "own apps update" ON public.job_applications
  FOR UPDATE TO authenticated
  USING ((auth.uid() = user_id) OR bmk_internal.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK ((auth.uid() = user_id) OR bmk_internal.has_role(auth.uid(), 'admin'::app_role));
