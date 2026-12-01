-- Regression test for db/proposed/0019 (disposable Postgres only).
\set ON_ERROR_STOP on
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth; CREATE SCHEMA bmk_internal;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TABLE public.user_roles (user_id uuid, role public.app_role);
CREATE FUNCTION bmk_internal.has_role(_u uuid, _r public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_u AND role=_r) $$;
GRANT USAGE ON SCHEMA auth, public, bmk_internal TO anon, authenticated, service_role;
CREATE TABLE public.work_tasks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL, user_id uuid NOT NULL, title text NOT NULL, description text NOT NULL,
  status text NOT NULL DEFAULT 'pending', submission text, ai_feedback text, score numeric, points_awarded int DEFAULT 0, reviewed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.user_competency_scores (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, competency_id uuid NOT NULL, current_level int NOT NULL DEFAULT 1);
CREATE TABLE public.performance_reviews (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid, period_start date, period_end date, overall_score numeric,
  ai_assessment text, manager_feedback text, promotion_recommended boolean, next_level int, created_at timestamptz DEFAULT now());
ALTER TABLE public.work_tasks ENABLE ROW LEVEL SECURITY; ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users own tasks" ON public.work_tasks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can insert own performance reviews" ON public.performance_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "read own" ON public.performance_reviews FOR SELECT TO authenticated USING (auth.uid() = user_id);
GRANT ALL ON public.work_tasks, public.performance_reviews TO authenticated, service_role;
GRANT SELECT ON public.user_competency_scores TO service_role;
\i db/proposed/0019_grade_integrity_guards.sql
-- Protected inputs written by the server: 4 graded tasks (avg 50 incl. one pending) and competency level 2.
INSERT INTO public.work_tasks(session_id,user_id,title,description,status,score) VALUES
 (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','t','d','completed',90),
 (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','t','d','completed',60),
 (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','t','d','completed',50),
 (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','t','d','pending',NULL);
INSERT INTO public.user_competency_scores(user_id,competency_id,current_level) VALUES ('aaaaaaaa-0000-4000-8000-00000000000a',gen_random_uuid(),2);
DO $t$
DECLARE r record; res text := '';
BEGIN
  PERFORM set_config('request.jwt.sub','aaaaaaaa-0000-4000-8000-00000000000a',true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  -- legitimate learner flow (published build): pending task
  INSERT INTO public.work_tasks(session_id,user_id,title,description,status) VALUES (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','ok','ok','pending');
  res := res || 'pending_insert=ok ';
  BEGIN INSERT INTO public.work_tasks(session_id,user_id,title,description,score) VALUES (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','x','x',100); res:=res||'forged_score=ALLOWED ';
  EXCEPTION WHEN insufficient_privilege THEN res:=res||'forged_score=blocked '; END;
  BEGIN INSERT INTO public.work_tasks(session_id,user_id,title,description,status) VALUES (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','x','x','completed'); res:=res||'forged_completed=ALLOWED ';
  EXCEPTION WHEN insufficient_privilege THEN res:=res||'forged_completed=blocked '; END;
  BEGIN INSERT INTO public.work_tasks(session_id,user_id,title,description,points_awarded) VALUES (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','x','x',500); res:=res||'forged_points=ALLOWED ';
  EXCEPTION WHEN insufficient_privilege THEN res:=res||'forged_points=blocked '; END;
  -- forged review
  INSERT INTO public.performance_reviews(user_id,period_start,period_end,overall_score,promotion_recommended,manager_feedback,next_level,ai_assessment)
   VALUES ('aaaaaaaa-0000-4000-8000-00000000000a','2020-01-01','2030-01-01',100,true,'Outstanding — promote now',9,'text');
  SELECT * INTO r FROM public.performance_reviews ORDER BY created_at DESC LIMIT 1;
  EXECUTE 'RESET ROLE';
  RAISE NOTICE '% | review score=% promote=% feedback=% next_level=% period=%..%', res, r.overall_score, r.promotion_recommended, r.manager_feedback, r.next_level, r.period_start, r.period_end;
  -- expected: avg over 5 tasks in window (90+60+50+0+0)/5 = 40 ; comp 2 -> 40*0.6 + 2*20*0.4 = 24 + 16 = 40.00
  IF res <> 'pending_insert=ok forged_score=blocked forged_completed=blocked forged_points=blocked ' THEN RAISE EXCEPTION 'task guard failed: %', res; END IF;
  IF r.overall_score <> 40.00 OR r.promotion_recommended OR r.manager_feedback IS NOT NULL OR r.next_level IS NOT NULL OR r.period_end <> current_date THEN
    RAISE EXCEPTION 'review guard failed'; END IF;
END $t$;
-- server path (service role, no auth.uid()) can still write graded data
SET ROLE service_role;
INSERT INTO public.work_tasks(session_id,user_id,title,description,status,score,points_awarded) VALUES (gen_random_uuid(),'aaaaaaaa-0000-4000-8000-00000000000a','s','s','completed',80,10);
RESET ROLE;
\echo 'grade_integrity: PASS'
