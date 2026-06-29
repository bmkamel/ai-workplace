
-- user_career_progression: revoke client INSERT (server-only via supabaseAdmin)
DROP POLICY IF EXISTS "ucp_own_insert" ON public.user_career_progression;
REVOKE INSERT, UPDATE, DELETE ON public.user_career_progression FROM authenticated, anon;

-- user_competency_scores: revoke client write; SELECT (own scores) remains
DROP POLICY IF EXISTS "own scores write" ON public.user_competency_scores;
REVOKE INSERT, UPDATE, DELETE ON public.user_competency_scores FROM authenticated, anon;

-- mini_challenge_attempts: split into INSERT-only for own rows; no UPDATE/DELETE
DROP POLICY IF EXISTS "Users manage own challenge attempts" ON public.mini_challenge_attempts;
CREATE POLICY "own attempts read" ON public.mini_challenge_attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own attempts insert" ON public.mini_challenge_attempts
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
REVOKE UPDATE, DELETE ON public.mini_challenge_attempts FROM authenticated, anon;

-- office_submissions: keep SELECT/INSERT for own rows; block UPDATE/DELETE
REVOKE UPDATE, DELETE ON public.office_submissions FROM authenticated, anon;

-- workflow_approvals: block self-approval via trigger (approver must differ from requester)
CREATE OR REPLACE FUNCTION public.prevent_workflow_self_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requester uuid;
BEGIN
  SELECT user_id INTO requester FROM public.workflow_requests WHERE id = NEW.request_id;
  IF requester IS NOT NULL AND NEW.user_id = requester AND NEW.decision IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'A workflow request cannot be approved or rejected by its requester';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_self_approval() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_prevent_workflow_self_approval ON public.workflow_approvals;
CREATE TRIGGER trg_prevent_workflow_self_approval
  BEFORE INSERT OR UPDATE ON public.workflow_approvals
  FOR EACH ROW EXECUTE FUNCTION public.prevent_workflow_self_approval();

-- Tighten "USING (true)" reads on internal org tables to authenticated only
DROP POLICY IF EXISTS "read providers" ON public.ai_providers;
CREATE POLICY "read providers" ON public.ai_providers
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "read bu" ON public.business_units;
CREATE POLICY "read bu" ON public.business_units
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "read cc" ON public.cost_centers;
CREATE POLICY "read cc" ON public.cost_centers
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "read departments" ON public.departments;
CREATE POLICY "read departments" ON public.departments
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "read ph" ON public.public_holidays;
CREATE POLICY "read ph" ON public.public_holidays
  FOR SELECT TO authenticated USING (true);
