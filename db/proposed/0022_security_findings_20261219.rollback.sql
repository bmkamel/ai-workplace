-- Rollback for 0022 (applied 2026-12-19). Restores prior billing policy.
BEGIN;
DROP TRIGGER IF EXISTS trg_guard_offer_letters_update ON public.offer_letters;
DROP TRIGGER IF EXISTS trg_guard_workspace_session_scores ON public.workspace_sessions;
DROP TRIGGER IF EXISTS trg_guard_job_applications_insert ON public.job_applications;
DROP FUNCTION IF EXISTS public.guard_offer_letters_update();
DROP FUNCTION IF EXISTS public.guard_workspace_session_scores();
DROP FUNCTION IF EXISTS public.guard_job_applications_insert();
DROP POLICY IF EXISTS bi_admin_write ON public.billing_invoices;
CREATE POLICY bi_admin_write ON public.billing_invoices
  FOR ALL TO authenticated USING (am_i_admin()) WITH CHECK (am_i_admin());
COMMIT;
