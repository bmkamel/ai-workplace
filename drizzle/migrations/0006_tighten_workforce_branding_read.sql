DROP POLICY IF EXISTS "read workforce" ON public.ai_workforce;
CREATE POLICY "read workforce" ON public.ai_workforce FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.ai_workforce FROM anon;
DROP POLICY IF EXISTS "Branding public read" ON public.tenant_branding;
REVOKE SELECT ON public.tenant_branding FROM anon;