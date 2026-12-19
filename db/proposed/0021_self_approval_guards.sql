-- APPLIED to production 2026-12-19 (owner order: execute Group 1 complete)
-- via Lovable database tool in one transaction with 0016+0022, zero credits.
-- Not recorded in Drizzle migrations; do not copy there (Lovable would re-run).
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

-- Critical finding 2026-12-19: any signed-in user could decide another
-- person's workflow request. The server function now requires an explicit
-- admin role row; these triggers close the direct PostgREST path too.
-- auth.uid() IS NULL means the service role (server function, already
-- authorised there); any real user must be admin and not the requester.

CREATE OR REPLACE FUNCTION public.prevent_workflow_approval_unauthorised()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requester uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  SELECT user_id INTO requester FROM public.workflow_requests WHERE id = NEW.request_id;
  IF requester IS NULL OR auth.uid() = requester OR NEW.user_id <> auth.uid()
     OR NOT EXISTS (
       SELECT 1 FROM public.user_roles
       WHERE user_id = auth.uid() AND role = 'admin'
     ) THEN
    RAISE EXCEPTION 'Only an authorised approver may record a workflow decision';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_approval_unauthorised() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_prevent_workflow_approval_unauthorised ON public.workflow_approvals;
CREATE TRIGGER trg_prevent_workflow_approval_unauthorised
  BEFORE INSERT OR UPDATE ON public.workflow_approvals
  FOR EACH ROW EXECUTE FUNCTION public.prevent_workflow_approval_unauthorised();

CREATE OR REPLACE FUNCTION public.prevent_workflow_request_unauthorised_decision()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND (NEW.status IS DISTINCT FROM OLD.status
          OR NEW.current_step IS DISTINCT FROM OLD.current_step)
     AND (auth.uid() = OLD.user_id
          OR NOT EXISTS (
            SELECT 1 FROM public.user_roles
            WHERE user_id = auth.uid() AND role = 'admin'
          )) THEN
    RAISE EXCEPTION 'Only an authorised approver may decide a workflow request';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_request_unauthorised_decision() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_prevent_workflow_request_unauthorised_decision ON public.workflow_requests;
CREATE TRIGGER trg_prevent_workflow_request_unauthorised_decision
  BEFORE UPDATE ON public.workflow_requests
  FOR EACH ROW EXECUTE FUNCTION public.prevent_workflow_request_unauthorised_decision();
