
DROP POLICY IF EXISTS "Users can insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "users insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "points_ledger_insert_own" ON public.points_ledger;

-- Revoke INSERT/UPDATE/DELETE from authenticated; keep SELECT only.
REVOKE INSERT, UPDATE, DELETE ON public.points_ledger FROM authenticated;
GRANT SELECT ON public.points_ledger TO authenticated;
GRANT ALL ON public.points_ledger TO service_role;
