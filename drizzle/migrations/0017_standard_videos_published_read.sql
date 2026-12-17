DROP POLICY IF EXISTS "sv_select_all" ON public.standard_videos;

CREATE POLICY "sv_select_published_anon" ON public.standard_videos
  FOR SELECT TO anon
  USING (status = 'published');

CREATE POLICY "sv_select_published_or_admin" ON public.standard_videos
  FOR SELECT TO authenticated
  USING (status = 'published' OR (select public.am_i_admin()));