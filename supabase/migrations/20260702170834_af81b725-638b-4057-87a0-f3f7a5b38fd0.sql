
-- ============================================================================
-- Security hardening: prevent client-side privilege escalation on 3 tables
-- ============================================================================

-- 1) fl_transactions: only company owner or service_role may insert/update/delete
CREATE OR REPLACE FUNCTION bmk_internal.guard_fl_transactions()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE owner uuid;
BEGIN
  IF auth.uid() IS NULL THEN RETURN COALESCE(NEW, OLD); END IF;
  SELECT owner_id INTO owner FROM public.fl_companies WHERE id = COALESCE(NEW.company_id, OLD.company_id);
  IF owner IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'fl_transactions writes are restricted to the company owner or the server';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;$$;

DROP TRIGGER IF EXISTS trg_guard_fl_transactions ON public.fl_transactions;
CREATE TRIGGER trg_guard_fl_transactions
  BEFORE INSERT OR UPDATE OR DELETE ON public.fl_transactions
  FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_fl_transactions();

-- 2) job_applications: block client updates to ai_score / ai_analysis / status
CREATE OR REPLACE FUNCTION bmk_internal.guard_job_applications_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.ai_score      IS DISTINCT FROM OLD.ai_score
  OR NEW.ai_analysis   IS DISTINCT FROM OLD.ai_analysis
  OR NEW.status        IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'ai_score, ai_analysis and status can only be modified by the server or an admin';
  END IF;
  RETURN NEW;
END;$$;

DROP TRIGGER IF EXISTS trg_guard_job_applications_update ON public.job_applications;
CREATE TRIGGER trg_guard_job_applications_update
  BEFORE UPDATE ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_job_applications_update();

-- 3) work_tasks: block client updates to grading columns
CREATE OR REPLACE FUNCTION bmk_internal.guard_work_tasks_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.score          IS DISTINCT FROM OLD.score
  OR NEW.points_awarded IS DISTINCT FROM OLD.points_awarded
  OR NEW.ai_feedback    IS DISTINCT FROM OLD.ai_feedback
  OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('approved','graded','completed_verified')) THEN
    RAISE EXCEPTION 'score, points_awarded, ai_feedback and approved-status transitions require server or admin';
  END IF;
  RETURN NEW;
END;$$;

DROP TRIGGER IF EXISTS trg_guard_work_tasks_update ON public.work_tasks;
CREATE TRIGGER trg_guard_work_tasks_update
  BEFORE UPDATE ON public.work_tasks
  FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_work_tasks_update();

-- ============================================================================
-- Rate limiting: per-user, per-day counter for AI gateway calls
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ai_usage_daily (
  user_id uuid NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  call_count integer NOT NULL DEFAULT 0,
  token_count bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

GRANT SELECT ON public.ai_usage_daily TO authenticated;
GRANT ALL ON public.ai_usage_daily TO service_role;

ALTER TABLE public.ai_usage_daily ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users read own ai usage"
  ON public.ai_usage_daily FOR SELECT
  TO authenticated USING (auth.uid() = user_id);
