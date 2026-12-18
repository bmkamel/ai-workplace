-- 1) Academy lessons: signed-in learners only
DROP POLICY IF EXISTS "lessons readable" ON public.academy_lessons;
CREATE POLICY "lessons readable by signed-in learners" ON public.academy_lessons
  FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
REVOKE ALL ON public.academy_lessons FROM anon;

-- 2) Offers: learners read their own; only the server writes
DROP POLICY IF EXISTS "users manage own offers" ON public.virtual_offers;
CREATE POLICY "users read own offers" ON public.virtual_offers
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.virtual_offers FROM authenticated, anon;

-- 3) Contracts: learners read their own; only the server writes
DROP POLICY IF EXISTS "users manage own contracts" ON public.employment_contracts;
CREATE POLICY "users read own contracts" ON public.employment_contracts
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.employment_contracts FROM authenticated, anon;

-- 4) Interview transcripts: learners read their own; only the server writes
DROP POLICY IF EXISTS "users manage own interview messages" ON public.interview_messages;
CREATE POLICY "users read own interview messages" ON public.interview_messages
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.interview_messages FROM authenticated, anon;

-- 5) Team simulation: a company created from the browser always starts with the standard values
CREATE OR REPLACE FUNCTION public.fl_companies_force_starting_values()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- server-side
  END IF;
  NEW.cash := 10000;
  NEW.reputation := 50;
  NEW.xp := 0;
  NEW.level := 1;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.fl_companies_force_starting_values() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_fl_companies_force_starting_values ON public.fl_companies;
CREATE TRIGGER trg_fl_companies_force_starting_values
  BEFORE INSERT ON public.fl_companies
  FOR EACH ROW EXECUTE FUNCTION public.fl_companies_force_starting_values();

-- 6) Team membership: only the owner adds members (invites go through fl_accept_invite_by_code)
DROP POLICY IF EXISTS flm_insert_self_or_owner ON public.fl_members;
CREATE POLICY flm_insert_owner ON public.fl_members
  FOR INSERT TO authenticated WITH CHECK (bmk_internal.fl_is_owner(company_id));