
CREATE TABLE public.standard_videos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  academy_slug TEXT NOT NULL,
  standard_code TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'ar',
  provider TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX standard_videos_lookup_idx ON public.standard_videos(academy_slug, standard_code, sort_order);

GRANT SELECT ON public.standard_videos TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.standard_videos TO authenticated;
GRANT ALL ON public.standard_videos TO service_role;

ALTER TABLE public.standard_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sv_select_all" ON public.standard_videos FOR SELECT USING (true);
CREATE POLICY "sv_admin_insert" ON public.standard_videos FOR INSERT TO authenticated
  WITH CHECK (public.am_i_admin());
CREATE POLICY "sv_admin_update" ON public.standard_videos FOR UPDATE TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());
CREATE POLICY "sv_admin_delete" ON public.standard_videos FOR DELETE TO authenticated
  USING (public.am_i_admin());

CREATE TRIGGER standard_videos_set_updated_at
  BEFORE UPDATE ON public.standard_videos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
