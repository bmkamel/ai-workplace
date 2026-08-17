ALTER TABLE public.page_visibility
  ADD COLUMN IF NOT EXISTS message_ar text,
  ADD COLUMN IF NOT EXISTS message_en text,
  ADD COLUMN IF NOT EXISTS available_at timestamptz;