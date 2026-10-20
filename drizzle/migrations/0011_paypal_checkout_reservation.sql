CREATE OR REPLACE FUNCTION public.paypal_reserve_consent(p_user uuid,p_billing text,p_price integer,p_currency text,p_terms text,p_plan text,p_environment text,p_cleared uuid[],p_agent text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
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
END $$;
REVOKE ALL ON FUNCTION public.paypal_reserve_consent(uuid,text,integer,text,text,text,text,uuid[],text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.paypal_reserve_consent(uuid,text,integer,text,text,text,text,uuid[],text) TO service_role;