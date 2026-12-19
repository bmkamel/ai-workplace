-- 0026: Lovable panel re-run 2026-12-19 15:34 Dubai (10 warnings, no critical)
-- Applied to production via Lovable database tool under Bassem's Group 1
-- complete approval. NOT recorded in Drizzle migrations; do not copy into
-- drizzle/migrations (Lovable would re-run and fail).
--
-- Real gap: contact submission refusal was keyed to the unverified email
-- typed into the form (3/24h) and to global volume (30/1h), so anyone
-- could block someone else's address by submitting it repeatedly.
-- Refusal is now keyed to the sender: authenticated user_id, or this
-- HMAC hash of the edge-observed client IP (keyed server-side, never
-- returned to clients; admin list selects explicit columns).
begin;

alter table public.contact_submissions
  add column if not exists sender_hash text;

create index if not exists contact_submissions_sender_hash_created_idx
  on public.contact_submissions (sender_hash, created_at desc);

comment on column public.contact_submissions.sender_hash is
  'HMAC-SHA256 of sender IP for abuse caps; server-written only, never exposed to clients.';

commit;
