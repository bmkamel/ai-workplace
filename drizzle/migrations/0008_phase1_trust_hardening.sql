-- Certificates are issued only by the server (service role) after eligibility checks.
DROP POLICY IF EXISTS "own certs insert" ON public.certificates;

-- Quiz progress is written only by the server grader; learners keep read access.
DROP POLICY IF EXISTS "own progress" ON public.academy_progress;
CREATE POLICY "own progress read" ON public.academy_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Interview grading fields can only be set by the server (service role).
CREATE OR REPLACE FUNCTION public.guard_interview_grading()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres','supabase_admin','service_role') THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.decision IS NOT NULL OR NEW.overall_score IS NOT NULL OR NEW.technical_score IS NOT NULL
       OR NEW.communication_score IS NOT NULL OR NEW.completed_at IS NOT NULL OR NEW.status = 'completed' THEN
      RAISE EXCEPTION 'Interview results can only be set by the grader';
    END IF;
  ELSE
    IF NEW.decision IS DISTINCT FROM OLD.decision OR NEW.overall_score IS DISTINCT FROM OLD.overall_score
       OR NEW.technical_score IS DISTINCT FROM OLD.technical_score
       OR NEW.communication_score IS DISTINCT FROM OLD.communication_score
       OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
       OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status = 'completed')
       OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'Interview results can only be set by the grader';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_interview_grading ON public.interviews;
CREATE TRIGGER trg_guard_interview_grading BEFORE INSERT OR UPDATE ON public.interviews
  FOR EACH ROW EXECUTE FUNCTION public.guard_interview_grading();

-- Webhook idempotency: each gateway event is processed once.
CREATE UNIQUE INDEX IF NOT EXISTS payment_transactions_gateway_txn_uniq
  ON public.payment_transactions (gateway, gateway_txn_id) WHERE gateway_txn_id IS NOT NULL;