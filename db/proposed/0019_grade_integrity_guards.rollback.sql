DROP TRIGGER IF EXISTS trg_guard_work_tasks_insert ON public.work_tasks;
DROP TRIGGER IF EXISTS trg_guard_performance_review_insert ON public.performance_reviews;
DROP FUNCTION IF EXISTS bmk_internal.guard_work_tasks_insert();
DROP FUNCTION IF EXISTS bmk_internal.guard_performance_review_insert();
