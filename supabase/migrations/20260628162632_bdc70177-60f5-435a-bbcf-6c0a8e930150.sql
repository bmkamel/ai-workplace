
CREATE TABLE public.journey_quest_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stage_key TEXT NOT NULL,
  task_key TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, stage_key, task_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.journey_quest_progress TO authenticated;
GRANT ALL ON public.journey_quest_progress TO service_role;
ALTER TABLE public.journey_quest_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own quest progress" ON public.journey_quest_progress
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_jqp_user_stage ON public.journey_quest_progress(user_id, stage_key);
