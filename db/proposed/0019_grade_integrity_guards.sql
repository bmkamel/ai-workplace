-- ECS MP-02 / MP-08 (G2, G8) — prevent self-awarded grades and evaluations.
-- Compatible with the published build and with main:
--  * work_tasks: learners could INSERT a task already carrying score / points / feedback / a completed
--    status (the existing guard covered UPDATE only). All legitimate inserts use status 'pending'.
--  * performance_reviews: learners could INSERT their own review with any score and
--    promotion flag. The DB now recomputes score, period and promotion from protected data
--    (same formula as evaluatePerformance in src/lib/office.functions.ts), so forged values are discarded.
-- Service role (auth.uid() IS NULL) and admins are unaffected.
BEGIN;

CREATE OR REPLACE FUNCTION bmk_internal.guard_work_tasks_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.score IS NOT NULL OR COALESCE(NEW.points_awarded, 0) <> 0 OR NEW.ai_feedback IS NOT NULL
     OR NEW.reviewed_at IS NOT NULL
     OR NEW.status IN ('completed', 'approved', 'graded', 'completed_verified') THEN
    RAISE EXCEPTION 'New tasks cannot carry a score, points, feedback, review time or completed status'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bmk_internal.guard_work_tasks_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_work_tasks_insert ON public.work_tasks;
CREATE TRIGGER trg_guard_work_tasks_insert BEFORE INSERT ON public.work_tasks
  FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_work_tasks_insert();

CREATE OR REPLACE FUNCTION bmk_internal.guard_performance_review_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_start date := current_date - 30;
  v_completed integer;
  v_avg numeric;
  v_comp numeric;
  v_overall numeric;
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  SELECT count(*) FILTER (WHERE status = 'completed'), COALESCE(avg(COALESCE(score, 0)), 0)
    INTO v_completed, v_avg
    FROM public.work_tasks WHERE user_id = NEW.user_id AND created_at >= v_start;
  SELECT COALESCE(avg(current_level), 0) INTO v_comp
    FROM public.user_competency_scores WHERE user_id = NEW.user_id;
  v_overall := round(v_avg * 0.6 + v_comp * 20 * 0.4, 2);
  NEW.period_start := v_start;
  NEW.period_end := current_date;
  NEW.overall_score := v_overall;
  NEW.promotion_recommended := (v_overall >= 80 AND v_completed >= 10);
  NEW.manager_feedback := NULL;
  NEW.next_level := NULL;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION bmk_internal.guard_performance_review_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_guard_performance_review_insert ON public.performance_reviews;
CREATE TRIGGER trg_guard_performance_review_insert BEFORE INSERT ON public.performance_reviews
  FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_performance_review_insert();

COMMIT;
