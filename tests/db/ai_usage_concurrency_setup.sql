-- Setup for run_ai_usage_concurrency.sh (disposable Postgres only).
\set ON_ERROR_STOP on
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
-- Live schema of public.ai_usage_daily (checked 2026-12-01).
CREATE TABLE public.ai_usage_daily (
  user_id uuid NOT NULL, day date NOT NULL DEFAULT ((now() AT TIME ZONE 'UTC'))::date,
  call_count integer NOT NULL DEFAULT 0, token_count bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (user_id, day));
\i db/proposed/0017_ai_atomic_usage_reservation.sql
CREATE TABLE public.reservation_results (scenario text, user_id uuid, allowed boolean, reason text);
GRANT USAGE ON SCHEMA public TO service_role;
GRANT INSERT ON public.reservation_results TO service_role;
