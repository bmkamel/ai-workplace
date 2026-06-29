
-- 1) profiles: restrict SELECT to self + admin
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
-- existing "Admins can view all profiles" policy remains

-- 2) cohort_enrollments: block client-side weekly_xp mutation via trigger
CREATE OR REPLACE FUNCTION public.prevent_cohort_xp_client_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- service_role bypasses RLS and runs without auth.uid(); allow it.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  IF NEW.weekly_xp IS DISTINCT FROM OLD.weekly_xp THEN
    RAISE EXCEPTION 'weekly_xp can only be modified by the server';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_cohort_xp_client_update ON public.cohort_enrollments;
CREATE TRIGGER trg_prevent_cohort_xp_client_update
  BEFORE UPDATE ON public.cohort_enrollments
  FOR EACH ROW EXECUTE FUNCTION public.prevent_cohort_xp_client_update();

-- 3) fl_companies: block client-side mutation of financial fields by non-owners
CREATE OR REPLACE FUNCTION public.prevent_fl_companies_financial_client_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- service_role / server-side
  END IF;
  IF auth.uid() = OLD.owner_id THEN
    RETURN NEW; -- owners may still adjust if needed
  END IF;
  IF NEW.cash IS DISTINCT FROM OLD.cash
     OR NEW.xp IS DISTINCT FROM OLD.xp
     OR NEW.reputation IS DISTINCT FROM OLD.reputation
     OR NEW.level IS DISTINCT FROM OLD.level THEN
    RAISE EXCEPTION 'Financial fields (cash, xp, reputation, level) can only be modified by the company owner or the server';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_fl_companies_financial_client_update ON public.fl_companies;
CREATE TRIGGER trg_prevent_fl_companies_financial_client_update
  BEFORE UPDATE ON public.fl_companies
  FOR EACH ROW EXECUTE FUNCTION public.prevent_fl_companies_financial_client_update();
