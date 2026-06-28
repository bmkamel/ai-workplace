
CREATE TABLE public.mini_challenge_attempts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_key TEXT NOT NULL,
  challenge_type TEXT NOT NULL,
  stage_key TEXT,
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 100,
  passed BOOLEAN NOT NULL DEFAULT false,
  weak_areas JSONB NOT NULL DEFAULT '[]'::jsonb,
  strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  feedback TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mini_challenge_attempts TO authenticated;
GRANT ALL ON public.mini_challenge_attempts TO service_role;
ALTER TABLE public.mini_challenge_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own challenge attempts" ON public.mini_challenge_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_mca_user_created ON public.mini_challenge_attempts(user_id, created_at DESC);
CREATE INDEX idx_mca_user_challenge ON public.mini_challenge_attempts(user_id, challenge_key);
