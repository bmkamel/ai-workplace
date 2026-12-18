-- PROPOSED ONLY — not applied. Requires explicit owner approval for
-- production DDL. Do not copy into Drizzle migrations (Lovable would
-- re-run it); apply via the managed database path once approved.
--
-- Defence in depth behind src/lib/approvals.functions.ts: even a direct
-- PostgREST write cannot move a workflow request or payroll run to a
-- decided status when the actor is its requester/creator, and one
-- approver cannot decide two steps of the same request.

CREATE UNIQUE INDEX IF NOT EXISTS workflow_approvals_request_step_uniq
  ON public.workflow_approvals (request_id, step);
CREATE UNIQUE INDEX IF NOT EXISTS workflow_approvals_request_approver_uniq
  ON public.workflow_approvals (request_id, user_id);

CREATE OR REPLACE FUNCTION public.prevent_workflow_request_self_decision()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status IN ('approved', 'rejected')
     AND OLD.status = 'pending'
     AND auth.uid() IS NOT NULL
     AND auth.uid() = OLD.user_id THEN
    RAISE EXCEPTION 'A workflow request cannot be decided by its requester';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_request_self_decision() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_prevent_workflow_request_self_decision ON public.workflow_requests;
CREATE TRIGGER trg_prevent_workflow_request_self_decision
  BEFORE UPDATE ON public.workflow_requests
  FOR EACH ROW EXECUTE FUNCTION public.prevent_workflow_request_self_decision();

CREATE OR REPLACE FUNCTION public.prevent_payroll_self_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved'
     AND OLD.status <> 'approved'
     AND auth.uid() IS NOT NULL
     AND auth.uid() = OLD.user_id THEN
    RAISE EXCEPTION 'A payroll run cannot be approved by its creator';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_payroll_self_approval() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_prevent_payroll_self_approval ON public.payroll_runs;
CREATE TRIGGER trg_prevent_payroll_self_approval
  BEFORE UPDATE ON public.payroll_runs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_payroll_self_approval();
