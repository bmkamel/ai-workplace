-- Lovable warning: anyone could read every standards_versions record.
-- Only admin server functions use this table (standards-admin.functions.ts,
-- am_i_admin gated), so drop public read; admin policy remains.
-- Applied live via Lovable database tool (no edit credits); do NOT copy
-- into Drizzle migrations (Lovable would re-run and fail).
BEGIN;
DROP POLICY IF EXISTS "standards_versions public read" ON public.standards_versions;
REVOKE SELECT ON public.standards_versions FROM anon;
COMMIT;
