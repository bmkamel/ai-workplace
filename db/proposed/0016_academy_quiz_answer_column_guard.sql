-- ECS MP-02 interim answer-key guard for public.academy_quizzes.
-- Context: the currently published build (pre-PR #7) reads quiz questions from the browser
-- with .select('id,position,question_en,question_ar,options') and grades through a server
-- function that uses the service role. The full lockdown in
-- supabase/migrations/20261201124319_mp02_security_hardening.sql removes all client access and
-- must wait until the build from main is deployed. This guard is compatible with BOTH builds:
-- learners keep the safe question columns, correct_index/explanations become server-only.
BEGIN;
REVOKE ALL PRIVILEGES ON TABLE public.academy_quizzes FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, lesson_id, position, question_en, question_ar, options)
  ON TABLE public.academy_quizzes TO anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.academy_quizzes TO service_role;

DO $assert$
BEGIN
  IF has_column_privilege('anon','public.academy_quizzes','correct_index','SELECT')
     OR has_column_privilege('authenticated','public.academy_quizzes','correct_index','SELECT')
     OR has_column_privilege('anon','public.academy_quizzes','explanation_en','SELECT')
     OR has_column_privilege('authenticated','public.academy_quizzes','explanation_ar','SELECT')
     OR has_table_privilege('authenticated','public.academy_quizzes','INSERT')
     OR has_table_privilege('authenticated','public.academy_quizzes','UPDATE')
     OR has_table_privilege('authenticated','public.academy_quizzes','DELETE')
     OR has_table_privilege('anon','public.academy_quizzes','TRUNCATE') THEN
    RAISE EXCEPTION 'academy_quizzes answer guard failed';
  END IF;
  IF NOT has_column_privilege('anon','public.academy_quizzes','question_ar','SELECT')
     OR NOT has_column_privilege('authenticated','public.academy_quizzes','options','SELECT')
     OR NOT has_table_privilege('service_role','public.academy_quizzes','SELECT') THEN
    RAISE EXCEPTION 'academy_quizzes safe read path removed';
  END IF;
END $assert$;
COMMIT;
