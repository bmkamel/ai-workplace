-- Rollback for 0021 (applied 2026-12-19). Drops only 0021 objects.
BEGIN;
DROP TRIGGER IF EXISTS trg_prevent_workflow_request_unauthorised_decision ON public.workflow_requests;
DROP TRIGGER IF EXISTS trg_prevent_workflow_approval_unauthorised ON public.workflow_approvals;
DROP TRIGGER IF EXISTS trg_prevent_payroll_self_approval ON public.payroll_runs;
DROP TRIGGER IF EXISTS trg_prevent_workflow_request_self_decision ON public.workflow_requests;
DROP FUNCTION IF EXISTS public.prevent_workflow_request_unauthorised_decision();
DROP FUNCTION IF EXISTS public.prevent_workflow_approval_unauthorised();
DROP FUNCTION IF EXISTS public.prevent_payroll_self_approval();
DROP FUNCTION IF EXISTS public.prevent_workflow_request_self_decision();
DROP INDEX IF EXISTS public.workflow_approvals_request_approver_uniq;
DROP INDEX IF EXISTS public.workflow_approvals_request_step_uniq;
COMMIT;
