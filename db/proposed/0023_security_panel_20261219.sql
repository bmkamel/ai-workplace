-- APPLIED to production 2026-12-19 (owner order: complete Group 1) via
-- Lovable database tool, zero credits. Pre-flight live catalog: profiles
-- SELECT already own/admin, reward functions absent, certificates_public
-- already security_invoker; 115 functions lacked pinned search_path.
-- Not recorded in Drizzle migrations; do not copy there (would re-run).
--
-- Source: Lovable security panel re-run 2026-12-19 13:46 Dubai on main
-- 85161a8 (PR #196 published free): 9 findings = 1 critical + 8 warnings.
-- This file maps every one of the 9 to a closure or an explicit non-SQL
-- action. Nothing here is claimed closed until applied live + panel re-run.
--
-- 1. CRITICAL "Publicly Accessible Sensitive Data in Table 'profiles'"
--    Root cause in repo history: SELECT policy USING (true) for every
--    authenticated user, exposing email/full_name of all learners.
--    Code audit 2026-12-19: own-row reads (profile, dashboard, avatar,
--    office, employee identity, certificates, growth) stay valid; public
--    profile/leaderboard/mentor reads already use the service role with
--    safe columns; Future Leaders member names/avatars moved to the
--    service role in the same batch as this file. Admin user list keeps
--    working through am_i_admin().
-- 2. WARNING "Security Definer View" — section 3 (verify list first).
-- 3. WARNING "Function Search Path Mutable" — section 4.
-- 4. WARNING "Leaked Password Protection Disabled" — NOT SQL: enable in
--    Supabase Auth settings (password security / leaked-password
--    protection). No statement below can change it; owner/managed step.
-- 5-9. WARNINGS public/signed-in can execute SECURITY DEFINER functions
--    claim_daily_reward, award_achievement, award_xp — section 2.
--    Code audit: none of the three is called from src/ (award_xp appears
--    only as a status-page label), so revoking client EXECUTE breaks no
--    app path; service role keeps access for any server-side caller.

-- 1) profiles: own row or admin only --------------------------------------
DO $$ DECLARE pol record; BEGIN
  FOR pol IN SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles' AND cmd = 'SELECT' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', pol.policyname);
  END LOOP; END $$;
CREATE POLICY "profiles select own or admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.am_i_admin());
REVOKE ALL ON public.profiles FROM anon;
REVOKE DELETE ON public.profiles FROM authenticated;

-- 2) Legacy reward functions: no client EXECUTE ----------------------------
-- Dynamic by name so every overload/signature in public is covered.
DO $$ DECLARE fn record; BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('claim_daily_reward', 'award_achievement', 'award_xp')
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon, authenticated', fn.sig);
  END LOOP; END $$;

-- 3) Security-definer views -> security_invoker ----------------------------
-- BEFORE applying, list the affected views and confirm each one's callers
-- can read the underlying tables under their own RLS (certificates_public
-- already runs security_invoker = true and is unaffected):
--   SELECT c.relname, c.reloptions FROM pg_class c
--   JOIN pg_namespace n ON n.oid = c.relnamespace
--   WHERE n.nspname = 'public' AND c.relkind = 'v';
-- Any view whose public/anon caller relies on owner rights must get an
-- explicit scoped policy/grant on its base table in the same change, or be
-- excluded here by name with the reason recorded.
DO $$ DECLARE v record; BEGIN
  FOR v IN
    SELECT c.relname AS name
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'v'
      AND NOT (COALESCE(c.reloptions, '{}') @> ARRAY['security_invoker=true']
               OR COALESCE(c.reloptions, '{}') @> ARRAY['security_invoker=on'])
  LOOP
    EXECUTE format('ALTER VIEW public.%I SET (security_invoker = true)', v.name);
  END LOOP; END $$;

-- 4) Pin search_path on public functions that lack one ---------------------
-- Extension-owned functions excluded (cannot ALTER, not ours).
-- search_path pinned wide (public, extensions, auth, bmk_internal) so
-- existing unqualified references keep
-- resolving exactly as today while the mutable-path warning closes.
DO $$ DECLARE fn record; BEGIN
  FOR fn IN
    SELECT p.oid::regprocedure AS sig
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public' AND p.prokind IN ('f', 'p')
      AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.objid = p.oid AND d.deptype = 'e')
      AND NOT EXISTS (
        SELECT 1 FROM unnest(COALESCE(p.proconfig, '{}')) AS cfg
        WHERE cfg LIKE 'search_path=%')
  LOOP
    EXECUTE format('ALTER FUNCTION %s SET search_path = public, extensions, auth, bmk_internal', fn.sig);
  END LOOP; END $$;

-- Verification after applying (expect: profiles policy own/admin only;
-- no EXECUTE rows for the three functions for PUBLIC/anon/authenticated;
-- every public view security_invoker=true; no public function without a
-- pinned search_path; then panel re-run — leaked-password warning remains
-- until the Auth setting in item 4 above is enabled):
-- SELECT policyname, qual FROM pg_policies
-- WHERE schemaname='public' AND tablename='profiles' AND cmd='SELECT';
-- SELECT proname, proacl FROM pg_proc p
-- JOIN pg_namespace n ON n.oid=p.pronamespace
-- WHERE n.nspname='public'
--   AND proname IN ('claim_daily_reward','award_achievement','award_xp');
