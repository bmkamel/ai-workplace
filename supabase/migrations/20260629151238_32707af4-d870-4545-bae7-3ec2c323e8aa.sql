
CREATE TABLE public.cv_drafts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'سيرتي الذاتية',
  template TEXT NOT NULL DEFAULT 'classic',
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX cv_drafts_user_id_idx ON public.cv_drafts(user_id, updated_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cv_drafts TO authenticated;
GRANT ALL ON public.cv_drafts TO service_role;
ALTER TABLE public.cv_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own cv drafts" ON public.cv_drafts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER cv_drafts_set_updated_at BEFORE UPDATE ON public.cv_drafts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
