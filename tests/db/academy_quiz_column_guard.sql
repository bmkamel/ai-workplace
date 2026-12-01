-- Regression test for db/proposed/0016_academy_quiz_answer_column_guard.sql (disposable Postgres only).
\set ON_ERROR_STOP on
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
CREATE TABLE public.academy_quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), lesson_id uuid NOT NULL, position integer NOT NULL DEFAULT 0,
  question_en text NOT NULL, question_ar text NOT NULL, options jsonb NOT NULL, correct_index integer NOT NULL,
  explanation_en text, explanation_ar text);
ALTER TABLE public.academy_quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quizzes readable" ON public.academy_quizzes FOR SELECT USING (true);
-- Reproduce the hosted default grants (Supabase grants ALL on public tables to API roles).
GRANT ALL ON public.academy_quizzes TO anon, authenticated, service_role;
INSERT INTO public.academy_quizzes(lesson_id, question_en, question_ar, options, correct_index)
VALUES ('11111111-1111-1111-1111-111111111111','Q','س','["a","b"]',1);

-- Pre-condition: the leak exists.
SET ROLE anon; SELECT correct_index FROM public.academy_quizzes; RESET ROLE;

\i db/proposed/0016_academy_quiz_answer_column_guard.sql

-- Live-build query shape still works for both API roles.
SET ROLE anon;
SELECT id, position, question_en, question_ar, options FROM public.academy_quizzes WHERE lesson_id='11111111-1111-1111-1111-111111111111' ORDER BY position;
RESET ROLE;
SET ROLE authenticated;
SELECT id, position, question_en, question_ar, options FROM public.academy_quizzes;
RESET ROLE;

-- Negative tests: answers, explanations, select * and writes must fail.
DO $neg$
DECLARE r text[]; failed int := 0;
BEGIN
  FOREACH r SLICE 1 IN ARRAY ARRAY[
    ['anon',          'SELECT correct_index FROM public.academy_quizzes'],
    ['authenticated', 'SELECT correct_index FROM public.academy_quizzes'],
    ['authenticated', 'SELECT explanation_en FROM public.academy_quizzes'],
    ['anon',          'SELECT * FROM public.academy_quizzes'],
    ['authenticated', 'UPDATE public.academy_quizzes SET correct_index = 0'],
    ['authenticated', 'INSERT INTO public.academy_quizzes(lesson_id,question_en,question_ar,options,correct_index) VALUES (gen_random_uuid(),''x'',''x'',''[]'',0)'],
    ['anon',          'DELETE FROM public.academy_quizzes']]
  LOOP
    BEGIN
      EXECUTE format('SET LOCAL ROLE %I', r[1]);
      EXECUTE r[2];
      RAISE NOTICE 'UNEXPECTED SUCCESS as %: %', r[1], r[2]; failed := failed + 1;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    EXECUTE 'RESET ROLE';
  END LOOP;
  IF failed > 0 THEN RAISE EXCEPTION '% negative checks unexpectedly succeeded', failed; END IF;
END $neg$;

-- Service role (server grading path) still reads answers.
SET ROLE service_role; SELECT correct_index FROM public.academy_quizzes; RESET ROLE;

-- Idempotent re-apply.
\i db/proposed/0016_academy_quiz_answer_column_guard.sql
\echo 'academy_quiz_column_guard: PASS'
