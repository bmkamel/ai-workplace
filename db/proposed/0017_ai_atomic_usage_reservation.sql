-- ECS MP-03 / G3 — atomic AI usage reservation (user + global daily budgets).
-- PROPOSED: stage-tested by tests/db/run_ai_usage_concurrency.sh (1000 concurrent requests, limit 200).
-- Replaces the read-then-write counter in src/lib/ai-usage.ts, which could overshoot under concurrency,
-- and adds a global daily budget that also covers calls made without a user id.
BEGIN;

CREATE TABLE IF NOT EXISTS public.ai_usage_global_daily (
  day date PRIMARY KEY DEFAULT ((now() AT TIME ZONE 'UTC'))::date,
  call_count integer NOT NULL DEFAULT 0 CHECK (call_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ai_usage_global_daily ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ai_usage_global_daily FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_usage_global_daily TO service_role;

-- One call = one reservation. Each counter is incremented by a single conditional UPSERT, so the
-- row lock serialises concurrent callers and no request can pass a full counter.
CREATE OR REPLACE FUNCTION public.ai_reserve_call(p_user uuid, p_user_limit integer, p_global_limit integer)
RETURNS TABLE (allowed boolean, reason text, user_count integer, global_count integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  d date := (now() AT TIME ZONE 'UTC')::date;
  g integer;
  u integer;
BEGIN
  IF p_global_limit IS NULL OR p_global_limit < 1 OR (p_user IS NOT NULL AND (p_user_limit IS NULL OR p_user_limit < 1)) THEN
    RAISE EXCEPTION 'invalid AI usage limits' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.ai_usage_global_daily AS t (day, call_count) VALUES (d, 1)
  ON CONFLICT (day) DO UPDATE SET call_count = t.call_count + 1, updated_at = now()
    WHERE t.call_count < p_global_limit
  RETURNING t.call_count INTO g;
  IF g IS NULL THEN
    RETURN QUERY SELECT false, 'global_limit'::text, NULL::integer, p_global_limit;
    RETURN;
  END IF;

  IF p_user IS NOT NULL THEN
    INSERT INTO public.ai_usage_daily AS t (user_id, day, call_count) VALUES (p_user, d, 1)
    ON CONFLICT (user_id, day) DO UPDATE SET call_count = t.call_count + 1, updated_at = now()
      WHERE t.call_count < p_user_limit
    RETURNING t.call_count INTO u;
    IF u IS NULL THEN
      -- Release the global slot taken above; same transaction, so it is never observed as consumed.
      UPDATE public.ai_usage_global_daily SET call_count = call_count - 1, updated_at = now() WHERE day = d;
      RETURN QUERY SELECT false, 'user_limit'::text, p_user_limit, g - 1;
      RETURN;
    END IF;
  END IF;

  RETURN QUERY SELECT true, NULL::text, u, g;
END;
$$;
REVOKE ALL ON FUNCTION public.ai_reserve_call(uuid, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.ai_reserve_call(uuid, integer, integer) TO service_role;

COMMIT;
