-- Rollback for 0017: removes the reservation function and the global counter (usage history only).
DROP FUNCTION IF EXISTS public.ai_reserve_call(uuid, integer, integer);
DROP TABLE IF EXISTS public.ai_usage_global_daily;
