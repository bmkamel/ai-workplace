DROP POLICY IF EXISTS "as_read" ON public.ai_agent_skills;
DROP POLICY IF EXISTS "read jg" ON public.job_grades;

CREATE POLICY "as_read_admin" ON public.ai_agent_skills
  FOR SELECT TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "read jg admin" ON public.job_grades
  FOR SELECT TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role));