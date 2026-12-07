-- RLS/grant regression test for AI key storage and usage counters.
-- Runs against a DISPOSABLE local Postgres only (see run_ai_access.sh). Mirrors the
-- hosted migrations' grants/policies; never connects to the hosted database.
\set ON_ERROR_STOP on
CREATE ROLE authenticated NOLOGIN; CREATE ROLE anon NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated, anon;
GRANT USAGE ON SCHEMA public TO authenticated, anon;
CREATE TABLE public.user_roles (user_id uuid, role text);
CREATE FUNCTION public.has_role(_u uuid, _r text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER AS
  $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _u AND role = _r) $$;

-- From 20260628153140 + 20260629073351
CREATE TABLE public.ai_provider_keys (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code text NOT NULL, api_key text NOT NULL);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_provider_keys TO authenticated;
ALTER TABLE public.ai_provider_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage provider keys" ON public.ai_provider_keys FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.ai_provider_keys FROM anon, authenticated;
-- From 20260702170834
CREATE TABLE public.ai_usage_daily (user_id uuid NOT NULL, day date NOT NULL, call_count int NOT NULL DEFAULT 0, PRIMARY KEY (user_id, day));
GRANT SELECT ON public.ai_usage_daily TO authenticated;
ALTER TABLE public.ai_usage_daily ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users read own ai usage" ON public.ai_usage_daily FOR SELECT TO authenticated USING (auth.uid() = user_id);

INSERT INTO public.user_roles VALUES ('22222222-2222-4222-8222-222222222222', 'admin');
INSERT INTO public.ai_provider_keys (code, api_key) VALUES
  ('openai', 'test-not-a-secret-1'),
  ('openai', 'test-not-a-secret-2'),
  ('ollama', 'test-not-a-secret-3');
DO $$ BEGIN
  IF (SELECT count(*) FROM public.ai_provider_keys WHERE code = 'openai') <> 2 THEN
    RAISE EXCEPTION 'FAIL: multiple keys per provider were not preserved';
  END IF;
  RAISE NOTICE 'PASS: multiple keys per provider are allowed';
END $$;
INSERT INTO public.ai_usage_daily VALUES ('11111111-1111-4111-8111-111111111111', '2026-10-20', 3), ('33333333-3333-4333-8333-333333333333', '2026-10-20', 9);

CREATE FUNCTION expect_denied(p_name text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  EXECUTE p_sql; RAISE EXCEPTION 'FAIL: % was allowed', p_name;
EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: %', p_name;
END $$;
GRANT EXECUTE ON FUNCTION expect_denied(text, text) TO authenticated, anon;

SET ROLE authenticated;
SELECT set_config('request.jwt.sub', '22222222-2222-4222-8222-222222222222', false);
SELECT expect_denied('admin browser session cannot read provider keys', 'SELECT * FROM public.ai_provider_keys');
SELECT set_config('request.jwt.sub', '11111111-1111-4111-8111-111111111111', false);
SELECT expect_denied('learner cannot read provider keys', 'SELECT * FROM public.ai_provider_keys');
SELECT expect_denied('learner cannot raise own counter', 'UPDATE public.ai_usage_daily SET call_count = 0');
SELECT expect_denied('learner cannot insert counter rows', $q$INSERT INTO public.ai_usage_daily VALUES ('11111111-1111-4111-8111-111111111111', '2026-10-21', 0)$q$);
DO $$ BEGIN
  IF (SELECT count(*) FROM public.ai_usage_daily) <> 1 THEN RAISE EXCEPTION 'FAIL: learner sees other users usage'; END IF;
  RAISE NOTICE 'PASS: learner sees only own usage row';
END $$;
RESET ROLE;
SET ROLE anon;
SELECT expect_denied('anon cannot read provider keys', 'SELECT * FROM public.ai_provider_keys');
SELECT expect_denied('anon cannot read usage', 'SELECT * FROM public.ai_usage_daily');
RESET ROLE;
\echo 'ai_access: all checks passed'
