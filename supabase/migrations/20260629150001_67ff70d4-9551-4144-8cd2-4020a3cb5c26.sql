
-- 1. Restrict ai_agents.system_prompt and persona to service_role only
REVOKE SELECT (system_prompt, persona) ON public.ai_agents FROM authenticated;
REVOKE SELECT (system_prompt, persona) ON public.ai_agents FROM anon;
GRANT SELECT (system_prompt, persona) ON public.ai_agents TO service_role;

-- 2. Tighten cohort_enrollments INSERT/UPDATE policies to authenticated role
DROP POLICY IF EXISTS "Users enroll themselves" ON public.cohort_enrollments;
DROP POLICY IF EXISTS "Users update own enrollment" ON public.cohort_enrollments;

CREATE POLICY "Users enroll themselves"
ON public.cohort_enrollments
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users update own enrollment"
ON public.cohort_enrollments
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
