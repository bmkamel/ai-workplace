ALTER TABLE public.subscription_consents ADD COLUMN IF NOT EXISTS paypal_plan_id text;
ALTER TABLE public.subscription_consents ADD COLUMN IF NOT EXISTS paypal_environment text;
CREATE OR REPLACE FUNCTION public.paypal_public_status() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT COALESCE((SELECT jsonb_build_object('planCode',s.plan_code,'environment',s.environment,'configured',s.updated_by IS NOT NULL,'enabled',s.enabled,'synced',s.plan_id_month IS NOT NULL AND s.plan_id_year IS NOT NULL AND s.synced_month_cents=p.price_month_cents AND s.synced_year_cents=p.price_year_cents AND s.synced_currency=p.currency) FROM public.paypal_settings s JOIN public.subscription_plans p ON p.code=s.plan_code WHERE s.id=1),'{"planCode":"pro","environment":"sandbox","configured":false,"enabled":false,"synced":false}'::jsonb)
$$;
REVOKE ALL ON FUNCTION public.paypal_public_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.paypal_public_status() TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.paypal_save_prices(p_month integer,p_year integer,p_currency text,p_environment text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT public.am_i_admin() THEN RAISE EXCEPTION 'Admin required' USING ERRCODE='42501'; END IF;
 IF p_month<100 OR p_year<100 OR p_month>10000000 OR p_year>10000000 OR p_environment NOT IN ('sandbox','live') OR p_currency NOT IN ('USD','EUR','GBP','CAD','AUD','CHF','SEK','NOK','DKK','PLN','CZK','SGD','HKD','NZD','MXN','BRL','ILS','MYR','PHP','THB') THEN RAISE EXCEPTION 'Invalid prices'; END IF;
 UPDATE public.subscription_plans SET price_month_cents=p_month,price_year_cents=p_year,currency=p_currency,updated_at=now() WHERE code='pro';
 IF NOT FOUND THEN RAISE EXCEPTION 'Plan missing'; END IF;
 INSERT INTO public.paypal_settings(id,environment,updated_by) VALUES(1,p_environment,auth.uid()) ON CONFLICT(id) DO UPDATE SET enabled=false,environment=p_environment,product_id=CASE WHEN paypal_settings.environment=p_environment THEN paypal_settings.product_id ELSE NULL END,plan_id_month=NULL,plan_id_year=NULL,synced_month_cents=NULL,synced_year_cents=NULL,synced_currency=NULL,updated_by=auth.uid(),updated_at=now();
END $$;
REVOKE ALL ON FUNCTION public.paypal_save_prices(integer,integer,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.paypal_save_prices(integer,integer,text,text) TO authenticated;
CREATE OR REPLACE FUNCTION public.paypal_apply_event(p_event text,p_subscription text,p_consent uuid,p_remote_plan text,p_kind text,p_status text,p_paid_end timestamptz,p_amount integer,p_currency text,p_environment text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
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
END $$;
REVOKE ALL ON FUNCTION public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text) TO service_role;