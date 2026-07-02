
ALTER TABLE public.ai_providers 
  ADD COLUMN IF NOT EXISTS priority INTEGER NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS last_health_check TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_health_status TEXT,
  ADD COLUMN IF NOT EXISTS last_health_latency_ms INTEGER;

-- Set sensible default priorities (lower = higher priority)
UPDATE public.ai_providers SET priority = 10 WHERE code = 'lovable' AND priority = 100;
UPDATE public.ai_providers SET priority = 20 WHERE code = 'groq' AND priority = 100;
UPDATE public.ai_providers SET priority = 30 WHERE code = 'openrouter' AND priority = 100;
UPDATE public.ai_providers SET priority = 40 WHERE code = 'cerebras' AND priority = 100;
UPDATE public.ai_providers SET priority = 50 WHERE code = 'mistral' AND priority = 100;
UPDATE public.ai_providers SET priority = 60 WHERE code = 'together' AND priority = 100;
UPDATE public.ai_providers SET priority = 70 WHERE code = 'openai' AND priority = 100;

CREATE INDEX IF NOT EXISTS idx_ai_providers_priority ON public.ai_providers(priority, status);
