ALTER TABLE public.ai_provider_keys
  ADD COLUMN id uuid;

UPDATE public.ai_provider_keys
SET id = gen_random_uuid()
WHERE id IS NULL;

ALTER TABLE public.ai_provider_keys
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ALTER COLUMN id SET NOT NULL,
  DROP CONSTRAINT ai_provider_keys_pkey,
  ADD CONSTRAINT ai_provider_keys_pkey PRIMARY KEY (id);

CREATE INDEX ai_provider_keys_code_updated_idx
  ON public.ai_provider_keys (code, updated_at DESC, id DESC);

COMMENT ON COLUMN public.ai_provider_keys.id IS 'Unique identifier for each saved provider credential; multiple credentials may share a provider code.';