-- ECS MP-08 — apply AFTER the build containing the service-role insert in evaluatePerformance
-- (src/lib/office.functions.ts) is deployed. Removes learner INSERT on performance_reviews entirely.
BEGIN;
DROP POLICY IF EXISTS "Users can insert own performance reviews" ON public.performance_reviews;
REVOKE INSERT, UPDATE, DELETE ON public.performance_reviews FROM anon, authenticated;
COMMIT;
