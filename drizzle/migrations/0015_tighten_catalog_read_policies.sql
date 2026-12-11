DROP POLICY IF EXISTS "modules read auth" ON public.bmk_modules;
CREATE POLICY "modules read enabled" ON public.bmk_modules FOR SELECT TO authenticated USING (enabled = true);
DROP POLICY IF EXISTS "virtual_companies readable by all" ON public.virtual_companies;
CREATE POLICY "virtual_companies active readable" ON public.virtual_companies FOR SELECT TO anon, authenticated USING (is_active = true);
DROP POLICY IF EXISTS "site_content public read" ON public.site_content;
CREATE POLICY "site_content published read" ON public.site_content FOR SELECT TO anon, authenticated USING (value_ar IS NOT NULL OR value_en IS NOT NULL);