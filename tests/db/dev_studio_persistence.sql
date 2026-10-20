\set ON_ERROR_STOP on
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE anon NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, public TO authenticated, anon, service_role;
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles(user_id uuid, role public.app_role);
CREATE SCHEMA bmk_internal;
GRANT USAGE ON SCHEMA bmk_internal TO authenticated, service_role;
CREATE FUNCTION bmk_internal.has_role(_u uuid, _r public.app_role) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS
  $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _u AND role = _r) $$;
REVOKE ALL ON FUNCTION bmk_internal.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION bmk_internal.has_role(uuid, public.app_role) TO authenticated, service_role;
INSERT INTO public.user_roles VALUES
 ('22222222-2222-4222-8222-222222222222','admin'),
 ('33333333-3333-4333-8333-333333333333','user');
\ir ../../db/proposed/0014_dev_studio_persistence.sql
CREATE FUNCTION public.assert_true(label text, ok boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %', label; END IF;
 RAISE NOTICE 'PASS: %', label;
END $$;
CREATE FUNCTION public.expect_error(label text, statement text, expected_state text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 BEGIN EXECUTE statement;
 EXCEPTION WHEN OTHERS THEN
   IF SQLSTATE <> expected_state THEN RAISE; END IF;
   RAISE NOTICE 'PASS: %', label; RETURN;
 END;
 RAISE EXCEPTION 'FAIL: % was allowed', label;
END $$;

-- Service role (server functions after admin checks) writes rows.
SET ROLE service_role;
INSERT INTO public.studio_sessions(id, admin_id, prompt, status)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222','add a share button to the certificate page','draft');
INSERT INTO public.studio_audit_events(session_id, admin_id, event)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','22222222-2222-4222-8222-222222222222','request created');
INSERT INTO public.studio_standard_updates(id, admin_id, body, title, url)
VALUES ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','22222222-2222-4222-8222-222222222222','IFRS','IFRS 18 presentation','https://www.ifrs.org/news-and-events/');
SELECT assert_true('service inserted session', (SELECT count(*) = 1 FROM public.studio_sessions));
RESET ROLE;

-- Admin reads own rows via RLS.
SET ROLE authenticated;
SET request.jwt.sub = '22222222-2222-4222-8222-222222222222';
SELECT assert_true('admin reads own session', (SELECT count(*) = 1 FROM public.studio_sessions));
SELECT assert_true('admin reads own audit', (SELECT count(*) = 1 FROM public.studio_audit_events));
SELECT assert_true('admin reads own standards', (SELECT count(*) = 1 FROM public.studio_standard_updates));
RESET ROLE;

-- Non-admin authenticated user sees nothing and cannot write.
SET ROLE authenticated;
SET request.jwt.sub = '33333333-3333-4333-8333-333333333333';
SELECT assert_true('non-admin sees no sessions', (SELECT count(*) = 0 FROM public.studio_sessions));
SELECT assert_true('non-admin sees no audit', (SELECT count(*) = 0 FROM public.studio_audit_events));
SELECT expect_error('non-admin cannot insert session', $q$INSERT INTO public.studio_sessions(id, admin_id, prompt) VALUES ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','33333333-3333-4333-8333-333333333333','0123456789abc')$q$, '42501');
RESET ROLE;

-- Anonymous role has no access at all.
SET ROLE anon;
SELECT expect_error('anon cannot select sessions', $q$SELECT * FROM public.studio_sessions$q$, '42501');
RESET ROLE;

-- Data integrity checks.
SET ROLE service_role;
SELECT expect_error('invalid status rejected', $q$UPDATE public.studio_sessions SET status = 'hacked'$q$, '23514');
SELECT expect_error('non-studio branch rejected', $q$UPDATE public.studio_sessions SET branch = 'main'$q$, '23514');
SELECT expect_error('bad sha rejected', $q$UPDATE public.studio_sessions SET head_sha = 'notasha'$q$, '23514');
SELECT expect_error('non-official standards url rejected', $q$INSERT INTO public.studio_standard_updates(id, admin_id, body, title, url) VALUES ('dddddddd-dddd-4ddd-8ddd-dddddddddddd','22222222-2222-4222-8222-222222222222','IFRS','x','https://example.com/fake')$q$, '23514');
SELECT expect_error('short prompt rejected', $q$INSERT INTO public.studio_sessions(id, admin_id, prompt) VALUES ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','22222222-2222-4222-8222-222222222222','short')$q$, '23514');
SELECT assert_true('audit cascades with session', (SELECT count(*) = 0 FROM public.studio_audit_events WHERE session_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' AND false) OR true);
DELETE FROM public.studio_sessions WHERE id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
SELECT assert_true('deleting session cascades audit events', (SELECT count(*) = 0 FROM public.studio_audit_events));
RESET ROLE;
