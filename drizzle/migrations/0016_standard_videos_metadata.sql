-- Video-per-standard plan metadata (docs/ai-video-plan.md).
-- Additive only; the UI falls back to base columns until this is applied.
alter table public.standard_videos
  add column if not exists duration_sec integer,
  add column if not exists transcript text,
  add column if not exists source text,
  add column if not exists rights text,
  add column if not exists status text not null default 'published'
    check (status in ('planned', 'in_production', 'published'));

comment on column public.standard_videos.source is 'Where the video came from (produced in-house, licensed, official channel)';
comment on column public.standard_videos.rights is 'Rights basis: owned | licensed:<licence> | official-embed';
