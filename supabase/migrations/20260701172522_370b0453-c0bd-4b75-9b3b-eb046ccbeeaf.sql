CREATE TABLE IF NOT EXISTS public.site_theme_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  active_theme text NOT NULL DEFAULT 'editorial-clay',
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);
INSERT INTO public.site_theme_settings (id, active_theme) VALUES (1, 'editorial-clay') ON CONFLICT (id) DO NOTHING;
GRANT SELECT ON public.site_theme_settings TO anon, authenticated;
GRANT UPDATE ON public.site_theme_settings TO authenticated;
GRANT ALL ON public.site_theme_settings TO service_role;
ALTER TABLE public.site_theme_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "site_theme public read" ON public.site_theme_settings FOR SELECT USING (true);
CREATE POLICY "site_theme admin update" ON public.site_theme_settings FOR UPDATE TO authenticated USING (bmk_internal.has_role(auth.uid(),'admin'::public.app_role)) WITH CHECK (bmk_internal.has_role(auth.uid(),'admin'::public.app_role));