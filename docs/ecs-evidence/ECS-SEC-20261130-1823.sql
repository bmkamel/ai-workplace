-- Candidate only. Run on isolated restored database, never production.
-- Transaction rolls back all changes. No answer values are queried.
BEGIN;
DO $$
DECLARE r text; c text; safe_cols text;
BEGIN
 IF current_setting('ecs.isolated_test', true) IS DISTINCT FROM 'confirmed' THEN
   RAISE EXCEPTION 'Isolated test attestation required';
 END IF;
 SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position)
 INTO safe_cols FROM information_schema.columns
 WHERE table_schema='public' AND table_name='academy_quizzes'
 AND column_name IN ('id','lesson_id','question_ar','question_en','options_ar','options_en');
 IF safe_cols IS NULL THEN RAISE EXCEPTION 'Review schema and allowlist'; END IF;
 REVOKE SELECT ON public.academy_quizzes FROM PUBLIC, anon, authenticated;
 FOR c IN SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='academy_quizzes' LOOP
   EXECUTE format('REVOKE SELECT (%I) ON public.academy_quizzes FROM PUBLIC, anon, authenticated',c);
 END LOOP;
 EXECUTE 'GRANT SELECT (' || safe_cols || ') ON public.academy_quizzes TO authenticated';
 FOREACH r IN ARRAY ARRAY['anon','authenticated'] LOOP
   FOREACH c IN ARRAY ARRAY['correct_index','explanation_ar','explanation_en'] LOOP
     IF has_column_privilege(r,'public.academy_quizzes',c,'SELECT') THEN
       RAISE EXCEPTION 'Answer boundary failed for % / %',r,c;
     END IF;
   END LOOP;
 END LOOP;
 IF NOT has_column_privilege('service_role','public.academy_quizzes','correct_index','SELECT') THEN
   RAISE EXCEPTION 'Trusted grading access missing';
 END IF;
END $$;
ROLLBACK;
