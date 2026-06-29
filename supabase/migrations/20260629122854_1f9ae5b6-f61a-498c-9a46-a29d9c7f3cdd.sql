
-- Restrict ai_agents SELECT to authenticated only (prompts/persona internal)
DROP POLICY IF EXISTS "agent_read" ON public.ai_agents;
DROP POLICY IF EXISTS "Authenticated can view enabled ai_agents" ON public.ai_agents;
CREATE POLICY "agent_read_authenticated" ON public.ai_agents
  FOR SELECT TO authenticated
  USING (enabled OR bmk_internal.has_role(auth.uid(), 'admin'::app_role));
REVOKE SELECT ON public.ai_agents FROM anon;

-- Restrict ai_skills SELECT to authenticated only (prompt_template internal)
DROP POLICY IF EXISTS "skill_read" ON public.ai_skills;
CREATE POLICY "skill_read_authenticated" ON public.ai_skills
  FOR SELECT TO authenticated
  USING (enabled OR bmk_internal.has_role(auth.uid(), 'admin'::app_role));
REVOKE SELECT ON public.ai_skills FROM anon;

-- fl_companies: scope INSERT/DELETE explicitly to authenticated
DROP POLICY IF EXISTS "flc_insert_self_owner" ON public.fl_companies;
DROP POLICY IF EXISTS "flc_delete_owner" ON public.fl_companies;
CREATE POLICY "flc_insert_self_owner" ON public.fl_companies
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "flc_delete_owner" ON public.fl_companies
  FOR DELETE TO authenticated
  USING (auth.uid() = owner_id);

-- integration_keys: add explicit admin-only INSERT/UPDATE/DELETE policies to make intent explicit
CREATE POLICY "integration_keys_admin_insert" ON public.integration_keys
  FOR INSERT TO authenticated
  WITH CHECK (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "integration_keys_admin_update" ON public.integration_keys
  FOR UPDATE TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (bmk_internal.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "integration_keys_admin_delete" ON public.integration_keys
  FOR DELETE TO authenticated
  USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role));

-- office_submissions: scope existing policies to authenticated and explicitly block UPDATE/DELETE
DROP POLICY IF EXISTS "own sub" ON public.office_submissions;
DROP POLICY IF EXISTS "own sub ins" ON public.office_submissions;
CREATE POLICY "office_submissions_select_own" ON public.office_submissions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "office_submissions_insert_own" ON public.office_submissions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
-- No UPDATE/DELETE policies: submissions are immutable by design (grading integrity).
COMMENT ON TABLE public.office_submissions IS 'Submissions are immutable: no UPDATE/DELETE policies by design to preserve grading integrity. Admin/service-role can manage via supabaseAdmin.';
