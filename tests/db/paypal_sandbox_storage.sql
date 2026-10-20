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
 ('33333333-3333-4333-8333-333333333333','admin');
-- Sentinel mimics shared Live state; proposed SQL must not reference it.
CREATE TABLE public.paypal_settings(environment text, enabled boolean);
INSERT INTO public.paypal_settings VALUES ('live', false);
\ir ../../db/proposed/0013_paypal_sandbox_storage.sql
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
SET ROLE service_role;
SELECT public.save_paypal_sandbox_prices('22222222-2222-4222-8222-222222222222',1200,12000,'USD');
SELECT public.save_paypal_sandbox_prices('33333333-3333-4333-8333-333333333333',1500,15000,'EUR');
SELECT public.save_paypal_sandbox_prices('22222222-2222-4222-8222-222222222222',1300,13000,'USD');
SELECT assert_true('revision increments atomically', (SELECT revision = 2 FROM public.paypal_sandbox_prices WHERE admin_id = '22222222-2222-4222-8222-222222222222'));
SELECT assert_true('each change has audit record', (SELECT count(*) = 3 FROM public.paypal_sandbox_price_audit));
SELECT expect_error('non-admin rejected', $q$SELECT public.save_paypal_sandbox_prices('11111111-1111-4111-8111-111111111111',1200,12000,'USD')$q$, '42501');
SELECT expect_error('invalid amount rejected', $q$SELECT public.save_paypal_sandbox_prices('22222222-2222-4222-8222-222222222222',99,12000,'USD')$q$, '23514');
SELECT expect_error('unsupported currency rejected', $q$SELECT public.save_paypal_sandbox_prices('22222222-2222-4222-8222-222222222222',1200,12000,'AED')$q$, '23514');
SELECT expect_error('Live environment rejected', $q$UPDATE public.paypal_sandbox_prices SET environment = 'live'$q$, '23514');
SELECT assert_true('failed changes leave audit unchanged', (SELECT count(*) = 3 FROM public.paypal_sandbox_price_audit));
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.sub','22222222-2222-4222-8222-222222222222',false);
SELECT assert_true('admin sees own settings only', (SELECT count(*) = 1 FROM public.paypal_sandbox_prices));
SELECT assert_true('admin sees own audit only', (SELECT count(*) = 2 FROM public.paypal_sandbox_price_audit));
SELECT expect_error('browser cannot save', $q$SELECT public.save_paypal_sandbox_prices('33333333-3333-4333-8333-333333333333',1200,12000,'USD')$q$, '42501');
SELECT expect_error('browser cannot update', 'UPDATE public.paypal_sandbox_prices SET month_cents = 999', '42501');
SELECT expect_error('browser cannot delete audit', 'DELETE FROM public.paypal_sandbox_price_audit', '42501');
SELECT set_config('request.jwt.sub','11111111-1111-4111-8111-111111111111',false);
SELECT assert_true('learner sees no settings', (SELECT count(*) = 0 FROM public.paypal_sandbox_prices));
SELECT assert_true('learner sees no audit', (SELECT count(*) = 0 FROM public.paypal_sandbox_price_audit));
RESET ROLE;
SET ROLE anon;
SELECT expect_error('anonymous read denied', 'SELECT * FROM public.paypal_sandbox_prices','42501');
RESET ROLE;
SELECT assert_true('shared Live settings unchanged', (SELECT count(*) = 1 AND bool_and(environment = 'live' AND NOT enabled) FROM public.paypal_settings));
\echo 'paypal_sandbox_storage: all checks passed'