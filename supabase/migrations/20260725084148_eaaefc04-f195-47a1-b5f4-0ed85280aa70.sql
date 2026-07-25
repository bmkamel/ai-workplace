
-- Restrict AI agent/skill prompt columns to admins only
DROP POLICY IF EXISTS agent_read_authenticated ON public.ai_agents;
DROP POLICY IF EXISTS skill_read_authenticated ON public.ai_skills;

CREATE POLICY agent_read_admin ON public.ai_agents
  FOR SELECT TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY skill_read_admin ON public.ai_skills
  FOR SELECT TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
