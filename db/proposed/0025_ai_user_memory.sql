-- AI User Memory: persistent key-value memory per user for AI context
-- Reversible: see 0025_ai_user_memory.rollback.sql

CREATE TABLE IF NOT EXISTS public.ai_user_memory (
  id         uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  key        text NOT NULL,
  value      jsonb NOT NULL DEFAULT '{}',
  category   text NOT NULL DEFAULT 'general',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, key)
);

COMMENT ON TABLE public.ai_user_memory IS 'Per-user AI memory store for preferences, context, and learned patterns';

CREATE INDEX IF NOT EXISTS idx_ai_user_memory_user_cat
  ON public.ai_user_memory (user_id, category);

ALTER TABLE public.ai_user_memory ENABLE ROW LEVEL SECURITY;

CREATE POLICY ai_user_memory_own_select ON public.ai_user_memory
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY ai_user_memory_own_insert ON public.ai_user_memory
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY ai_user_memory_own_update ON public.ai_user_memory
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY ai_user_memory_own_delete ON public.ai_user_memory
  FOR DELETE USING (auth.uid() = user_id);
