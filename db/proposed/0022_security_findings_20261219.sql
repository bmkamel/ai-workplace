-- APPLIED to production 2026-12-19 (owner order: execute Group 1 complete)
-- via Lovable database tool in one transaction with 0016+0021, zero credits.
-- Not recorded in Drizzle migrations; do not copy there (Lovable would re-run).
--
-- Defence in depth behind the 2026-12-19 code fixes, for direct PostgREST
-- writes that bypass server functions:
-- 1. job_applications INSERT cannot carry ai_score/ai_analysis/status.
-- 2. billing_invoices: an admin cannot write their own invoice (no
--    self-marking paid); separation of duties at the policy level.
-- 3. workspace_sessions performance_score/tasks_completed server-only.
-- 4. offer_letters: recipient may only accept a pending offer, never
--    change salary/currency/start_date.
-- Already live and verified 2026-12-19 (no change needed): academy_lessons/
-- academy_quizzes have no policies and no anon/authenticated SELECT;
-- cohort weekly_xp trigger + SELECT-only grants; fl_companies cash/xp
-- trigger; job_applications UPDATE guard; work_tasks score guards.

CREATE OR REPLACE FUNCTION public.guard_job_applications_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  NEW.ai_score := NULL;
  NEW.ai_analysis := NULL;
  NEW.status := 'submitted';
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guard_job_applications_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_job_applications_insert ON public.job_applications;
CREATE TRIGGER trg_guard_job_applications_insert
  BEFORE INSERT ON public.job_applications
  FOR EACH ROW EXECUTE FUNCTION public.guard_job_applications_insert();

DROP POLICY IF EXISTS bi_admin_write ON public.billing_invoices;
CREATE POLICY bi_admin_write ON public.billing_invoices
  FOR ALL TO authenticated
  USING (am_i_admin() AND user_id <> auth.uid())
  WITH CHECK (am_i_admin() AND user_id <> auth.uid());

CREATE OR REPLACE FUNCTION public.guard_workspace_session_scores()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.performance_score := NULL;
    NEW.tasks_completed := 0;
  ELSIF NEW.performance_score IS DISTINCT FROM OLD.performance_score
     OR NEW.tasks_completed IS DISTINCT FROM OLD.tasks_completed THEN
    RAISE EXCEPTION 'performance_score and tasks_completed can only be modified by the server';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guard_workspace_session_scores() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_workspace_session_scores ON public.workspace_sessions;
CREATE TRIGGER trg_guard_workspace_session_scores
  BEFORE INSERT OR UPDATE ON public.workspace_sessions
  FOR EACH ROW EXECUTE FUNCTION public.guard_workspace_session_scores();

CREATE OR REPLACE FUNCTION public.guard_offer_letters_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.salary IS DISTINCT FROM OLD.salary
     OR NEW.currency IS DISTINCT FROM OLD.currency
     OR NEW.start_date IS DISTINCT FROM OLD.start_date
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR (NEW.status IS DISTINCT FROM OLD.status
         AND NOT (OLD.status = 'pending' AND NEW.status IN ('accepted','declined'))) THEN
    RAISE EXCEPTION 'Offer terms are fixed; only accepting/declining a pending offer is allowed';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.guard_offer_letters_update() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_offer_letters_update ON public.offer_letters;
CREATE TRIGGER trg_guard_offer_letters_update
  BEFORE UPDATE ON public.offer_letters
  FOR EACH ROW EXECUTE FUNCTION public.guard_offer_letters_update();
