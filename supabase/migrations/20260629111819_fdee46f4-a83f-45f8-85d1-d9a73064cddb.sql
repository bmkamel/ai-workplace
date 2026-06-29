DROP POLICY IF EXISTS "own ach ins" ON public.user_achievements;
REVOKE INSERT, UPDATE, DELETE ON public.user_achievements FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.user_achievements FROM anon;