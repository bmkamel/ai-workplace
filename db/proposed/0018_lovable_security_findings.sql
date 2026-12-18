-- PROPOSED ONLY — do not apply without explicit owner approval.
-- Lovable security findings 2026-12-18 (4 critical, 9 named warnings).
-- Code mitigations ship first (server functions use the service role after
-- ownership/role checks); this migration closes the direct-PostgREST paths
-- those mitigations cannot reach. Apply together with 0017.
-- Policy names in production may differ from the repo history, so each
-- section first drops ALL existing policies on its table(s) dynamically,
-- then recreates exactly the intended set. Admin/service-role access is
-- unaffected (service role bypasses RLS).

-- 1) Public academy lessons + quiz answer keys ------------------------------
-- Lessons: authenticated only (was USING(true) for public/anon).
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('academy_lessons') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "lessons readable authenticated" ON public.academy_lessons
  FOR SELECT TO authenticated USING (true);
REVOKE SELECT ON public.academy_lessons FROM anon;
-- Quizzes: no direct learner read at all (correct_index/explanations).
-- getLessonQuiz serves safe columns; submitQuiz grades server-side.
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('academy_quizzes') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
REVOKE SELECT ON public.academy_quizzes FROM anon, authenticated;

-- 2) Company docs / self-grant via forged contract --------------------------
-- Offers and contracts become server-written; learners read their own.
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('virtual_offers') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "virtual_offers select own" ON public.virtual_offers
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
REVOKE INSERT, UPDATE, DELETE ON public.virtual_offers FROM authenticated;

DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('employment_contracts') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "employment_contracts select own" ON public.employment_contracts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
REVOKE INSERT, UPDATE, DELETE ON public.employment_contracts FROM authenticated;
-- company_documents keeps its contract-exists SELECT policy; with contracts
-- server-written, a forged signed/active contract can no longer satisfy it.

-- 3) Future Leaders: self-grant, cross-user, shared cash, inflate ----------
-- Members: only the owner adds directly; invite acceptance is the
-- SECURITY DEFINER RPC / service role. No self-insert into any company.
DROP POLICY IF EXISTS "fl_members insert" ON public.fl_members;
CREATE POLICY "fl_members insert owner" ON public.fl_members
  FOR INSERT TO authenticated WITH CHECK (public.fl_is_owner(company_id));
-- Invites: owner-only visibility (members could read codes and re-invite).
DROP POLICY IF EXISTS "fl_invites select" ON public.fl_invites;
CREATE POLICY "fl_invites select owner" ON public.fl_invites
  FOR SELECT TO authenticated USING (public.fl_is_owner(company_id));
-- Products/missions/transactions: members read; writes go through server
-- functions (owner/CEO gate for cash, mission proof gates) via service role.
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('fl_products') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "fl_products member select" ON public.fl_products
  FOR SELECT TO authenticated USING (public.fl_is_member(company_id));
REVOKE INSERT, UPDATE, DELETE ON public.fl_products FROM authenticated;
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('fl_missions') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "fl_missions member select" ON public.fl_missions
  FOR SELECT TO authenticated USING (public.fl_is_member(company_id));
REVOKE INSERT, UPDATE, DELETE ON public.fl_missions FROM authenticated;
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('fl_transactions') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "fl_transactions member select" ON public.fl_transactions
  FOR SELECT TO authenticated USING (public.fl_is_member(company_id));
REVOKE INSERT, UPDATE, DELETE ON public.fl_transactions FROM authenticated;
-- Company creation: clamp starting resources on direct insert so inflated
-- cash/xp/reputation/level cannot be minted outside flCreateCompany.
CREATE OR REPLACE FUNCTION public.fl_company_insert_guard()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    NEW.cash := 10000; NEW.xp := 0; NEW.reputation := 50; NEW.level := 1;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS fl_company_insert_guard ON public.fl_companies;
CREATE TRIGGER fl_company_insert_guard
  BEFORE INSERT ON public.fl_companies
  FOR EACH ROW EXECUTE FUNCTION public.fl_company_insert_guard();

-- 4) Interview system role / AI manager steering ----------------------------
-- Learners may insert only their own 'user' turns into their own interview;
-- system/assistant rows are service-role writes. No update/delete.
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('interview_messages') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "interview_messages select own" ON public.interview_messages
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "interview_messages insert user turn" ON public.interview_messages
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND role = 'user'
    AND EXISTS (SELECT 1 FROM public.interviews i
                WHERE i.id = interview_id AND i.user_id = auth.uid()));
REVOKE UPDATE, DELETE ON public.interview_messages FROM authenticated;

DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies
    WHERE schemaname='public' AND tablename IN ('manager_messages') LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP; END $$;
CREATE POLICY "manager_messages select own" ON public.manager_messages
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "manager_messages insert user turn" ON public.manager_messages
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = user_id AND role = 'user'
    AND EXISTS (SELECT 1 FROM public.workspace_sessions ws
                WHERE ws.id = session_id AND ws.user_id = auth.uid()));
REVOKE UPDATE, DELETE ON public.manager_messages FROM authenticated;

-- AI manager memory: server-written only (direct insert poisons context).
REVOKE INSERT, UPDATE, DELETE ON public.ai_manager_memory FROM authenticated;

-- 5) Mentor sessions / cohorts ----------------------------------------------
-- Booking/cancel/enroll run server-side with capacity + field checks.
REVOKE INSERT, UPDATE, DELETE ON public.mentor_sessions FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.cohort_enrollments FROM authenticated;

-- Verification after applying (expect no rows for the revoked privileges):
-- SELECT table_name, privilege_type FROM information_schema.role_table_grants
-- WHERE table_schema='public' AND grantee='authenticated'
--   AND table_name IN ('academy_quizzes','virtual_offers','employment_contracts',
--     'fl_products','fl_missions','fl_transactions','ai_manager_memory',
--     'mentor_sessions','cohort_enrollments')
--   AND privilege_type IN ('INSERT','UPDATE','DELETE');
-- SELECT polname, polqual::text FROM pg_policy
-- WHERE polrelid='public.academy_lessons'::regclass;
