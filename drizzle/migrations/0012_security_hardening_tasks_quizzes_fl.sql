CREATE OR REPLACE FUNCTION bmk_internal.guard_work_tasks_insert()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF bmk_internal.has_role(auth.uid(), 'admin'::app_role) THEN RETURN NEW; END IF;
  IF NEW.score IS NOT NULL OR NEW.points_awarded IS NOT NULL AND NEW.points_awarded <> 0
     OR NEW.ai_feedback IS NOT NULL OR NEW.reviewed_at IS NOT NULL
     OR NEW.status IN ('approved','graded','completed_verified') THEN
    RAISE EXCEPTION 'Graded or approved tasks can only be created by the server or an admin';
  END IF;
  RETURN NEW;
END;$$;
DROP TRIGGER IF EXISTS trg_guard_work_tasks_insert ON public.work_tasks;
CREATE TRIGGER trg_guard_work_tasks_insert BEFORE INSERT ON public.work_tasks
FOR EACH ROW EXECUTE FUNCTION bmk_internal.guard_work_tasks_insert();

CREATE OR REPLACE FUNCTION public.prevent_fl_companies_financial_client_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- service_role / server-side
  END IF;
  IF NEW.cash IS DISTINCT FROM OLD.cash
     OR NEW.xp IS DISTINCT FROM OLD.xp
     OR NEW.reputation IS DISTINCT FROM OLD.reputation
     OR NEW.level IS DISTINCT FROM OLD.level THEN
    RAISE EXCEPTION 'Financial fields (cash, xp, reputation, level) can only be modified by the server';
  END IF;
  RETURN NEW;
END;$$;

DROP POLICY IF EXISTS "quizzes readable" ON public.academy_quizzes;
CREATE POLICY "quizzes readable for existing lessons" ON public.academy_quizzes
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.academy_lessons l WHERE l.id = academy_quizzes.lesson_id));
REVOKE SELECT ON public.academy_quizzes FROM anon, authenticated;
GRANT SELECT (id, lesson_id, position, question_en, question_ar, options) ON public.academy_quizzes TO authenticated;
GRANT ALL ON public.academy_quizzes TO service_role;

DROP POLICY IF EXISTS "read workforce" ON public.ai_workforce;
CREATE POLICY "read shared workforce personas" ON public.ai_workforce
  FOR SELECT TO authenticated
  USING (virtual_company_id IS NULL);
REVOKE SELECT ON public.ai_workforce FROM anon, authenticated;
GRANT SELECT (id, virtual_company_id, role_code, display_name, title_en, title_ar, avatar_url, personality, created_at) ON public.ai_workforce TO authenticated;
GRANT ALL ON public.ai_workforce TO service_role;