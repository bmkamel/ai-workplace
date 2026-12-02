\set ON_ERROR_STOP on
DO $chk$
DECLARE a_allowed int; a_counter int; b_allowed int; b_global int; b_max_user int; c_err text;
BEGIN
  SELECT count(*) FILTER (WHERE allowed) INTO a_allowed FROM reservation_results WHERE scenario = 'A';
  SELECT call_count INTO a_counter FROM ai_usage_daily WHERE user_id = '11111111-1111-4111-8111-111111111111';
  RAISE NOTICE 'A: 1000 concurrent requests, user limit 200 -> allowed=% counter=% denied=%', a_allowed, a_counter,
    (SELECT count(*) FROM reservation_results WHERE scenario = 'A' AND NOT allowed);
  IF a_allowed <> 200 OR a_counter <> 200 THEN RAISE EXCEPTION 'scenario A failed'; END IF;

  SELECT count(*) FILTER (WHERE allowed) INTO b_allowed FROM reservation_results WHERE scenario = 'B';
  SELECT call_count INTO b_global FROM ai_usage_global_daily;
  SELECT max(call_count) INTO b_max_user FROM ai_usage_daily WHERE user_id <> '11111111-1111-4111-8111-111111111111';
  RAISE NOTICE 'B: 1000 concurrent requests over 10 users, global limit 700 (incl. 200 from A) -> allowed=% global_counter=% max_user=%', b_allowed, b_global, b_max_user;
  IF b_allowed <> 500 OR b_global <> 700 THEN RAISE EXCEPTION 'scenario B failed'; END IF;

  BEGIN
    SET LOCAL ROLE authenticated;
    PERFORM public.ai_reserve_call('11111111-1111-4111-8111-111111111111', 1000000, 1000000);
    c_err := 'ALLOWED';
  EXCEPTION WHEN insufficient_privilege THEN c_err := 'denied';
  END;
  RESET ROLE;
  RAISE NOTICE 'C: authenticated role calling ai_reserve_call -> %', c_err;
  IF c_err <> 'denied' THEN RAISE EXCEPTION 'scenario C failed'; END IF;
END $chk$;
\echo 'ai_usage_concurrency: PASS'
