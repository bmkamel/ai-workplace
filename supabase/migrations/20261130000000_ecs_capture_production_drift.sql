-- ECS MP-01 / G1 — capture of production objects that no repository migration created.
-- Source: production catalog of qanvrvgdqmobtegmwzfd read on 2026-12-02 (pg_get_functiondef,
-- pg_get_constraintdef, pg_policies). Found by the CI migration replay (mp12-db-integrity.yml):
-- 5 tables, 6 functions and 1 trigger existed only in production.
-- Idempotent: safe on production (IF NOT EXISTS / CREATE OR REPLACE / guarded constraints).
-- Table grants use explicit DML privileges (no TRUNCATE/REFERENCES/TRIGGER for API roles); RLS governs rows.


CREATE TABLE IF NOT EXISTS public.accounting_starter_progress (
  user_id uuid NOT NULL,
  task_id text NOT NULL,
  completed_at timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'accounting_starter_progress_pkey' AND conrelid = 'public.accounting_starter_progress'::regclass) THEN ALTER TABLE public.accounting_starter_progress ADD CONSTRAINT accounting_starter_progress_pkey PRIMARY KEY (user_id, task_id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'accounting_starter_progress_user_id_fkey' AND conrelid = 'public.accounting_starter_progress'::regclass) THEN ALTER TABLE public.accounting_starter_progress ADD CONSTRAINT accounting_starter_progress_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE; END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'accounting_starter_progress_task_id_check' AND conrelid = 'public.accounting_starter_progress'::regclass) THEN ALTER TABLE public.accounting_starter_progress ADD CONSTRAINT accounting_starter_progress_task_id_check CHECK ((task_id = ANY (ARRAY['bank-reconciliation'::text, 'procure-to-pay'::text, 'month-end-close'::text]))); END IF; END $$;

ALTER TABLE public.accounting_starter_progress ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.accounting_starter_progress FROM anon, authenticated;
GRANT SELECT ON public.accounting_starter_progress TO authenticated;
GRANT ALL ON public.accounting_starter_progress TO service_role;

DROP POLICY IF EXISTS "Add own accounting completions" ON public.accounting_starter_progress;
CREATE POLICY "Add own accounting completions" ON public.accounting_starter_progress AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));

DROP POLICY IF EXISTS "Read own accounting progress" ON public.accounting_starter_progress;
CREATE POLICY "Read own accounting progress" ON public.accounting_starter_progress AS PERMISSIVE FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));

CREATE TABLE IF NOT EXISTS public.referrals (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  referrer_id uuid NOT NULL,
  referred_id uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'referrals_pkey' AND conrelid = 'public.referrals'::regclass) THEN ALTER TABLE public.referrals ADD CONSTRAINT referrals_pkey PRIMARY KEY (id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'referrals_referred_id_key' AND conrelid = 'public.referrals'::regclass) THEN ALTER TABLE public.referrals ADD CONSTRAINT referrals_referred_id_key UNIQUE (referred_id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'referrals_referred_id_fkey' AND conrelid = 'public.referrals'::regclass) THEN ALTER TABLE public.referrals ADD CONSTRAINT referrals_referred_id_fkey FOREIGN KEY (referred_id) REFERENCES auth.users(id) ON DELETE CASCADE; END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'referrals_referrer_id_fkey' AND conrelid = 'public.referrals'::regclass) THEN ALTER TABLE public.referrals ADD CONSTRAINT referrals_referrer_id_fkey FOREIGN KEY (referrer_id) REFERENCES auth.users(id) ON DELETE CASCADE; END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'referrals_check' AND conrelid = 'public.referrals'::regclass) THEN ALTER TABLE public.referrals ADD CONSTRAINT referrals_check CHECK ((referrer_id <> referred_id)); END IF; END $$;

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.referrals FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.referrals TO anon, authenticated;
GRANT ALL ON public.referrals TO service_role;

DROP POLICY IF EXISTS "Referrers see own referrals" ON public.referrals;
CREATE POLICY "Referrers see own referrals" ON public.referrals AS PERMISSIVE FOR SELECT TO authenticated USING ((auth.uid() = referrer_id));

CREATE TABLE IF NOT EXISTS public.site_theme_settings (
  id integer DEFAULT 1 NOT NULL,
  active_theme text DEFAULT 'editorial-clay'::text NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_by uuid
);

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_theme_settings_pkey' AND conrelid = 'public.site_theme_settings'::regclass) THEN ALTER TABLE public.site_theme_settings ADD CONSTRAINT site_theme_settings_pkey PRIMARY KEY (id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'site_theme_settings_id_check' AND conrelid = 'public.site_theme_settings'::regclass) THEN ALTER TABLE public.site_theme_settings ADD CONSTRAINT site_theme_settings_id_check CHECK ((id = 1)); END IF; END $$;

ALTER TABLE public.site_theme_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.site_theme_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_theme_settings TO anon, authenticated;
GRANT ALL ON public.site_theme_settings TO service_role;

DROP POLICY IF EXISTS "site_theme admin update" ON public.site_theme_settings;
CREATE POLICY "site_theme admin update" ON public.site_theme_settings AS PERMISSIVE FOR UPDATE TO authenticated USING (bmk_internal.has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (bmk_internal.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "site_theme public read" ON public.site_theme_settings;
CREATE POLICY "site_theme public read" ON public.site_theme_settings AS PERMISSIVE FOR SELECT TO public USING (true);

CREATE TABLE IF NOT EXISTS public.paypal_settings (
  id smallint DEFAULT 1 NOT NULL,
  enabled boolean DEFAULT false NOT NULL,
  environment text DEFAULT 'sandbox'::text NOT NULL,
  plan_code text DEFAULT 'pro'::text NOT NULL,
  product_id text,
  plan_id_month text,
  plan_id_year text,
  synced_month_cents integer,
  synced_year_cents integer,
  synced_currency text,
  last_sync_error text,
  updated_by uuid,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'paypal_settings_pkey' AND conrelid = 'public.paypal_settings'::regclass) THEN ALTER TABLE public.paypal_settings ADD CONSTRAINT paypal_settings_pkey PRIMARY KEY (id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'paypal_settings_environment_check' AND conrelid = 'public.paypal_settings'::regclass) THEN ALTER TABLE public.paypal_settings ADD CONSTRAINT paypal_settings_environment_check CHECK ((environment = ANY (ARRAY['sandbox'::text, 'live'::text]))); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'paypal_settings_id_check' AND conrelid = 'public.paypal_settings'::regclass) THEN ALTER TABLE public.paypal_settings ADD CONSTRAINT paypal_settings_id_check CHECK ((id = 1)); END IF; END $$;

ALTER TABLE public.paypal_settings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.paypal_settings FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.paypal_settings TO anon, authenticated;
GRANT ALL ON public.paypal_settings TO service_role;

DROP POLICY IF EXISTS "paypal_settings_admin_read" ON public.paypal_settings;
CREATE POLICY "paypal_settings_admin_read" ON public.paypal_settings AS PERMISSIVE FOR SELECT TO authenticated USING (am_i_admin());

CREATE TABLE IF NOT EXISTS public.subscription_consents (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid NOT NULL,
  plan_code text NOT NULL,
  billing text NOT NULL,
  price_cents integer NOT NULL,
  currency text NOT NULL,
  terms_version text NOT NULL,
  accepted_auto_renew boolean NOT NULL,
  accepted_no_refund boolean NOT NULL,
  gateway text DEFAULT 'paypal'::text NOT NULL,
  gateway_subscription_id text,
  user_agent text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  paypal_plan_id text,
  paypal_environment text
);

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscription_consents_pkey' AND conrelid = 'public.subscription_consents'::regclass) THEN ALTER TABLE public.subscription_consents ADD CONSTRAINT subscription_consents_pkey PRIMARY KEY (id); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscription_consents_billing_check' AND conrelid = 'public.subscription_consents'::regclass) THEN ALTER TABLE public.subscription_consents ADD CONSTRAINT subscription_consents_billing_check CHECK ((billing = ANY (ARRAY['month'::text, 'year'::text]))); END IF; END $$;

DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscription_consents_price_cents_check' AND conrelid = 'public.subscription_consents'::regclass) THEN ALTER TABLE public.subscription_consents ADD CONSTRAINT subscription_consents_price_cents_check CHECK ((price_cents > 0)); END IF; END $$;

ALTER TABLE public.subscription_consents ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.subscription_consents FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_consents TO anon, authenticated;
GRANT ALL ON public.subscription_consents TO service_role;

CREATE INDEX IF NOT EXISTS subscription_consents_user_idx ON public.subscription_consents USING btree (user_id, created_at DESC);

DROP POLICY IF EXISTS "subscription_consents_own_read" ON public.subscription_consents;
CREATE POLICY "subscription_consents_own_read" ON public.subscription_consents AS PERMISSIVE FOR SELECT TO authenticated USING (((auth.uid() = user_id) OR am_i_admin()));
-- Functions present in production but created by no repository migration (definitions copied verbatim).

CREATE OR REPLACE FUNCTION public.erp_post_journal_entry(p_entry_date date, p_description text, p_lines jsonb)
 RETURNS TABLE(id uuid, entry_no integer)
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_entry_id uuid;
  v_entry_no integer;
  v_line_count integer;
  v_owned_count integer;
  v_debit_cents bigint;
  v_credit_cents bigint;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_description IS NULL OR char_length(btrim(p_description)) < 2 OR char_length(p_description) > 2000 THEN
    RAISE EXCEPTION 'Invalid description';
  END IF;

  IF jsonb_typeof(p_lines) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Lines must be an array';
  END IF;
  v_line_count := jsonb_array_length(p_lines);
  IF v_line_count < 2 OR v_line_count > 100 THEN
    RAISE EXCEPTION 'A journal entry needs between 2 and 100 lines';
  END IF;

  -- Every line: valid account uuid, exactly one positive side, at most 2 decimals, capped amounts
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_lines) AS l
    WHERE (l->>'account_id') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       OR (l->>'debit')::numeric < 0 OR (l->>'credit')::numeric < 0
       OR (l->>'debit')::numeric > 1000000000000 OR (l->>'credit')::numeric > 1000000000000
       OR round((l->>'debit')::numeric * 100) <> (l->>'debit')::numeric * 100
       OR round((l->>'credit')::numeric * 100) <> (l->>'credit')::numeric * 100
       OR NOT (((l->>'debit')::numeric > 0 AND (l->>'credit')::numeric = 0)
            OR ((l->>'credit')::numeric > 0 AND (l->>'debit')::numeric = 0))
  ) THEN
    RAISE EXCEPTION 'Invalid journal line';
  END IF;

  -- All referenced accounts must belong to the caller
  SELECT count(*) INTO v_owned_count
  FROM public.erp_accounts a
  WHERE a.user_id = auth.uid()
    AND a.id IN (SELECT (l->>'account_id')::uuid FROM jsonb_array_elements(p_lines) AS l);
  IF v_owned_count <> (SELECT count(DISTINCT (l->>'account_id')::uuid) FROM jsonb_array_elements(p_lines) AS l) THEN
    RAISE EXCEPTION 'Account not found or not owned by you';
  END IF;

  -- Balanced in cents
  SELECT COALESCE(sum(round((l->>'debit')::numeric * 100)), 0),
         COALESCE(sum(round((l->>'credit')::numeric * 100)), 0)
    INTO v_debit_cents, v_credit_cents
  FROM jsonb_array_elements(p_lines) AS l;
  IF v_debit_cents <> v_credit_cents THEN
    RAISE EXCEPTION 'Unbalanced journal entry';
  END IF;

  INSERT INTO public.erp_journal_entries (user_id, entry_date, description, status, total_amount, posted_at)
  VALUES (auth.uid(), p_entry_date, btrim(p_description), 'posted', v_debit_cents / 100.0, now())
  RETURNING erp_journal_entries.id, erp_journal_entries.entry_no INTO v_entry_id, v_entry_no;

  INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit, line_description, position)
  SELECT v_entry_id,
         (l->>'account_id')::uuid,
         (l->>'debit')::numeric,
         (l->>'credit')::numeric,
         left(l->>'line_description', 1000),
         ord - 1
  FROM jsonb_array_elements(p_lines) WITH ORDINALITY AS t(l, ord);

  RETURN QUERY SELECT v_entry_id, v_entry_no;
END;
$function$;
REVOKE ALL ON FUNCTION public.erp_post_journal_entry(date, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_post_journal_entry(date, text, jsonb) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guard_interview_grading()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' OR current_user IN ('postgres','supabase_admin','service_role') THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.decision IS NOT NULL OR NEW.overall_score IS NOT NULL OR NEW.technical_score IS NOT NULL
       OR NEW.communication_score IS NOT NULL OR NEW.completed_at IS NOT NULL OR NEW.status = 'completed' THEN
      RAISE EXCEPTION 'Interview results can only be set by the grader';
    END IF;
  ELSE
    IF NEW.decision IS DISTINCT FROM OLD.decision OR NEW.overall_score IS DISTINCT FROM OLD.overall_score
       OR NEW.technical_score IS DISTINCT FROM OLD.technical_score
       OR NEW.communication_score IS DISTINCT FROM OLD.communication_score
       OR NEW.completed_at IS DISTINCT FROM OLD.completed_at
       OR (NEW.status IS DISTINCT FROM OLD.status AND NEW.status = 'completed')
       OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'Interview results can only be set by the grader';
    END IF;
  END IF;
  RETURN NEW;
END $function$;
DROP TRIGGER IF EXISTS trg_guard_interview_grading ON public.interviews;
CREATE TRIGGER trg_guard_interview_grading BEFORE INSERT OR UPDATE ON public.interviews FOR EACH ROW EXECUTE FUNCTION guard_interview_grading();

CREATE OR REPLACE FUNCTION public.paypal_apply_event(p_event text, p_subscription text, p_consent uuid, p_remote_plan text, p_kind text, p_status text, p_paid_end timestamp with time zone, p_amount integer, p_currency text, p_environment text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE c public.subscription_consents; p public.subscription_plans; existing public.user_subscriptions; feature text; claim uuid;
BEGIN
 IF p_kind NOT IN ('activate','payment','cancel','deactivate') OR length(p_event)>200 OR length(p_subscription)>100 OR p_amount<0 THEN RAISE EXCEPTION 'Invalid event'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('paypal:'||p_subscription,0));
 SELECT * INTO c FROM public.subscription_consents WHERE id=p_consent AND gateway='paypal' FOR UPDATE;
 IF NOT FOUND OR NOT c.accepted_auto_renew OR NOT c.accepted_no_refund OR c.paypal_plan_id IS DISTINCT FROM p_remote_plan OR c.paypal_environment IS DISTINCT FROM p_environment OR c.gateway_subscription_id IS DISTINCT FROM p_subscription THEN RAISE EXCEPTION 'Consent mismatch'; END IF;
 SELECT * INTO p FROM public.subscription_plans WHERE code=c.plan_code;
 IF NOT FOUND THEN RAISE EXCEPTION 'Plan missing'; END IF;
 SELECT * INTO existing FROM public.user_subscriptions WHERE gateway='paypal' AND gateway_subscription_id=p_subscription FOR UPDATE;
 IF FOUND AND existing.user_id<>c.user_id THEN RAISE EXCEPTION 'Owner mismatch'; END IF;
 IF p_kind IN ('activate','payment') AND (p_status<>'ACTIVE' OR p_paid_end IS NULL OR p_paid_end<=now() OR p_paid_end>now()+interval '370 days') THEN RAISE EXCEPTION 'Unpaid or inactive'; END IF;
 IF p_kind='payment' AND (p_amount<>c.price_cents OR p_currency<>c.currency) THEN RAISE EXCEPTION 'Payment mismatch'; END IF;
 INSERT INTO public.payment_transactions(user_id,gateway,gateway_txn_id,amount_cents,currency,status,metadata) VALUES(c.user_id,'paypal',p_event,p_amount,c.currency,'succeeded',jsonb_build_object('subscription_id',p_subscription,'kind',p_kind,'environment',p_environment)) ON CONFLICT(gateway,gateway_txn_id) WHERE gateway_txn_id IS NOT NULL DO NOTHING RETURNING id INTO claim;
 IF claim IS NULL THEN RETURN 'duplicate'; END IF;
 IF p_environment='sandbox' THEN RETURN 'sandbox_recorded'; END IF;
 IF p_kind IN ('activate','payment') THEN
  IF existing.id IS NULL THEN
   INSERT INTO public.user_subscriptions(user_id,plan_id,status,gateway,gateway_subscription_id,current_period_end) VALUES(c.user_id,p.id,'active','paypal',p_subscription,p_paid_end);
  ELSE
   UPDATE public.user_subscriptions SET status='active',current_period_end=GREATEST(current_period_end,p_paid_end),cancel_at_period_end=false,updated_at=now() WHERE id=existing.id;
  END IF;
  FOR feature IN SELECT jsonb_array_elements_text(p.features) LOOP
   INSERT INTO public.entitlements(user_id,resource_code,source,expires_at) VALUES(c.user_id,feature,'paypal:'||p_subscription,p_paid_end) ON CONFLICT(user_id,resource_code) DO UPDATE SET source=EXCLUDED.source,expires_at=GREATEST(entitlements.expires_at,EXCLUDED.expires_at) WHERE entitlements.source LIKE 'paypal:%';
  END LOOP;
 ELSIF existing.id IS NOT NULL THEN
  UPDATE public.user_subscriptions SET cancel_at_period_end=true,status=CASE WHEN p_kind='cancel' AND current_period_end>now() THEN 'active' WHEN p_status='SUSPENDED' THEN 'suspended' WHEN p_status='EXPIRED' THEN 'expired' ELSE 'canceled' END,updated_at=now() WHERE id=existing.id;
  IF p_kind='deactivate' THEN
   DELETE FROM public.entitlements WHERE user_id=c.user_id AND source='paypal:'||p_subscription;
   FOR feature IN SELECT DISTINCT jsonb_array_elements_text(sp.features) FROM public.user_subscriptions us JOIN public.subscription_plans sp ON sp.id=us.plan_id WHERE us.user_id=c.user_id AND us.id<>existing.id AND us.status='active' AND us.gateway='paypal' AND us.current_period_end>now() LOOP
    INSERT INTO public.entitlements(user_id,resource_code,source,expires_at) SELECT c.user_id,feature,'paypal:'||us.gateway_subscription_id,us.current_period_end FROM public.user_subscriptions us JOIN public.subscription_plans sp ON sp.id=us.plan_id WHERE us.user_id=c.user_id AND us.id<>existing.id AND us.status='active' AND us.gateway='paypal' AND us.current_period_end>now() AND sp.features ? feature ORDER BY us.current_period_end DESC LIMIT 1 ON CONFLICT(user_id,resource_code) DO NOTHING;
   END LOOP;
  END IF;
 END IF;
 RETURN 'applied';
END $function$;

CREATE OR REPLACE FUNCTION public.paypal_public_status()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
 SELECT COALESCE((SELECT jsonb_build_object('planCode',s.plan_code,'environment',s.environment,'configured',s.updated_by IS NOT NULL,'enabled',s.enabled,'synced',s.plan_id_month IS NOT NULL AND s.plan_id_year IS NOT NULL AND s.synced_month_cents=p.price_month_cents AND s.synced_year_cents=p.price_year_cents AND s.synced_currency=p.currency) FROM public.paypal_settings s JOIN public.subscription_plans p ON p.code=s.plan_code WHERE s.id=1),'{"planCode":"pro","environment":"sandbox","configured":false,"enabled":false,"synced":false}'::jsonb)
$function$;

CREATE OR REPLACE FUNCTION public.paypal_reserve_consent(p_user uuid, p_billing text, p_price integer, p_currency text, p_terms text, p_plan text, p_environment text, p_cleared uuid[], p_agent text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE s public.paypal_settings; p public.subscription_plans; consent_id uuid;
BEGIN
 IF p_user IS NULL OR p_billing NOT IN ('month','year') OR p_terms <> '2026-10-20.v1' OR p_cleared IS NULL THEN RAISE EXCEPTION 'Invalid consent'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('paypal-checkout:'||p_user::text,0));
 SELECT * INTO s FROM public.paypal_settings WHERE id=1 FOR SHARE;
 SELECT * INTO p FROM public.subscription_plans WHERE code=s.plan_code AND is_active=true FOR SHARE;
 IF s.id IS NULL OR p.id IS NULL OR NOT s.enabled OR s.environment IS DISTINCT FROM p_environment OR (CASE WHEN p_billing='year' THEN s.plan_id_year ELSE s.plan_id_month END) IS DISTINCT FROM p_plan OR s.synced_month_cents IS DISTINCT FROM p.price_month_cents OR s.synced_year_cents IS DISTINCT FROM p.price_year_cents OR s.synced_currency IS DISTINCT FROM p.currency OR (CASE WHEN p_billing='year' THEN p.price_year_cents ELSE p.price_month_cents END) IS DISTINCT FROM p_price OR p.currency IS DISTINCT FROM p_currency THEN RAISE EXCEPTION 'Checkout changed or disabled'; END IF;
 IF EXISTS(SELECT 1 FROM public.subscription_consents c WHERE c.user_id=p_user AND c.gateway='paypal' AND ((c.gateway_subscription_id IS NOT NULL AND NOT(c.id=ANY(p_cleared))) OR (c.gateway_subscription_id IS NULL AND c.created_at>now()-interval '10 minutes'))) THEN RAISE EXCEPTION 'Existing subscription or checkout in progress'; END IF;
 INSERT INTO public.subscription_consents(user_id,plan_code,billing,price_cents,currency,terms_version,accepted_auto_renew,accepted_no_refund,paypal_plan_id,paypal_environment,user_agent) VALUES(p_user,p.code,p_billing,p_price,p_currency,p_terms,true,true,p_plan,p_environment,left(p_agent,500)) RETURNING id INTO consent_id;
 RETURN consent_id;
END $function$;

CREATE OR REPLACE FUNCTION public.paypal_save_prices(p_month integer, p_year integer, p_currency text, p_environment text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
 IF NOT public.am_i_admin() THEN RAISE EXCEPTION 'Admin required' USING ERRCODE='42501'; END IF;
 IF p_month<100 OR p_year<100 OR p_month>10000000 OR p_year>10000000 OR p_environment NOT IN ('sandbox','live') OR p_currency NOT IN ('USD','EUR','GBP','CAD','AUD','CHF','SEK','NOK','DKK','PLN','CZK','SGD','HKD','NZD','MXN','BRL','ILS','MYR','PHP','THB') THEN RAISE EXCEPTION 'Invalid prices'; END IF;
 UPDATE public.subscription_plans SET price_month_cents=p_month,price_year_cents=p_year,currency=p_currency,updated_at=now() WHERE code='pro';
 IF NOT FOUND THEN RAISE EXCEPTION 'Plan missing'; END IF;
 INSERT INTO public.paypal_settings(id,environment,updated_by) VALUES(1,p_environment,auth.uid()) ON CONFLICT(id) DO UPDATE SET enabled=false,environment=p_environment,product_id=CASE WHEN paypal_settings.environment=p_environment THEN paypal_settings.product_id ELSE NULL END,plan_id_month=NULL,plan_id_year=NULL,synced_month_cents=NULL,synced_year_cents=NULL,synced_currency=NULL,updated_by=auth.uid(),updated_at=now();
END $function$;
