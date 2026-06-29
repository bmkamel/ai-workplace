
-- 1) cohort_enrollments: tighten SELECT to owner only
DROP POLICY IF EXISTS "Members see cohort enrollments" ON public.cohort_enrollments;
CREATE POLICY "Users see own cohort enrollments"
  ON public.cohort_enrollments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 2) fl_companies: restrict SELECT to owner/members; restrict UPDATE to owner only
DROP POLICY IF EXISTS "flc_select_public_lite" ON public.fl_companies;
CREATE POLICY "flc_select_owner_or_member"
  ON public.fl_companies FOR SELECT
  TO authenticated
  USING (auth.uid() = owner_id OR public.fl_is_member(id));

DROP POLICY IF EXISTS "flc_update_member" ON public.fl_companies;
CREATE POLICY "flc_update_owner_only"
  ON public.fl_companies FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 3) job_vacancies: only "open" vacancies are publicly listable
DROP POLICY IF EXISTS "read vacancies" ON public.job_vacancies;
CREATE POLICY "read open vacancies"
  ON public.job_vacancies FOR SELECT
  USING (status = 'open' OR public.has_role(auth.uid(), 'admin'::app_role));

-- 4) mini_challenge_attempts: revoke client INSERT — only the server function may insert
DROP POLICY IF EXISTS "own attempts insert" ON public.mini_challenge_attempts;
REVOKE INSERT ON public.mini_challenge_attempts FROM authenticated;

-- 5) Move SECURITY DEFINER helpers out of public schema (still usable by RLS via OID refs)
CREATE SCHEMA IF NOT EXISTS bmk_internal;
GRANT USAGE ON SCHEMA bmk_internal TO authenticated, service_role;

ALTER FUNCTION public.has_role(uuid, app_role) SET SCHEMA bmk_internal;
ALTER FUNCTION public.fl_is_member(uuid)        SET SCHEMA bmk_internal;
ALTER FUNCTION public.fl_is_owner(uuid)         SET SCHEMA bmk_internal;

-- Keep helpers able to read the public tables they reference
ALTER FUNCTION bmk_internal.has_role(uuid, app_role) SET search_path = public, bmk_internal;
ALTER FUNCTION bmk_internal.fl_is_member(uuid)        SET search_path = public, bmk_internal;
ALTER FUNCTION bmk_internal.fl_is_owner(uuid)         SET search_path = public, bmk_internal;

-- Lock down execution: only roles that genuinely need it (RLS evaluation)
REVOKE ALL ON FUNCTION bmk_internal.has_role(uuid, app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION bmk_internal.fl_is_member(uuid)        FROM PUBLIC;
REVOKE ALL ON FUNCTION bmk_internal.fl_is_owner(uuid)         FROM PUBLIC;
GRANT EXECUTE ON FUNCTION bmk_internal.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION bmk_internal.fl_is_member(uuid)        TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION bmk_internal.fl_is_owner(uuid)         TO authenticated, service_role;

-- Public-API wrapper so client/server code can still rpc('am_i_admin')
CREATE OR REPLACE FUNCTION public.am_i_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;
REVOKE ALL ON FUNCTION public.am_i_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.am_i_admin() TO authenticated, service_role;
