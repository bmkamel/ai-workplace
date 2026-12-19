-- Rollback for 0026 (drops sender_hash; contact refusal must be re-keyed
-- in code first, otherwise submitContact fails on the missing column).
begin;
drop index if exists public.contact_submissions_sender_hash_created_idx;
alter table public.contact_submissions drop column if exists sender_hash;
commit;
