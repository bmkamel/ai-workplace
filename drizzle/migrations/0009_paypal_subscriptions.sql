CREATE TABLE IF NOT EXISTS public.paypal_settings (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT false,
  environment text NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','live')),
  plan_code text NOT NULL DEFAULT 'pro',
  product_id text,
  plan_id_month text,
  plan_id_year text,
  synced_month_cents integer,
  synced_year_cents integer,
  synced_currency text,
  last_sync_error text,
  updated_by uuid,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.paypal_settings TO authenticated;
GRANT ALL ON public.paypal_settings TO service_role;
ALTER TABLE public.paypal_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY paypal_settings_admin_read ON public.paypal_settings FOR SELECT TO authenticated USING (public.am_i_admin());

CREATE TABLE IF NOT EXISTS public.subscription_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  plan_code text NOT NULL,
  billing text NOT NULL CHECK (billing IN ('month','year')),
  price_cents integer NOT NULL CHECK (price_cents > 0),
  currency text NOT NULL,
  terms_version text NOT NULL,
  accepted_auto_renew boolean NOT NULL,
  accepted_no_refund boolean NOT NULL,
  gateway text NOT NULL DEFAULT 'paypal',
  gateway_subscription_id text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_consents TO authenticated;
GRANT ALL ON public.subscription_consents TO service_role;
ALTER TABLE public.subscription_consents ENABLE ROW LEVEL SECURITY;
CREATE POLICY subscription_consents_own_read ON public.subscription_consents FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.am_i_admin());
CREATE INDEX IF NOT EXISTS subscription_consents_user_idx ON public.subscription_consents(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS user_subscriptions_gateway_sub_idx ON public.user_subscriptions(gateway, gateway_subscription_id);

ALTER TABLE public.subscription_plans ADD CONSTRAINT subscription_plans_prices_nonneg CHECK (price_month_cents >= 0 AND price_year_cents >= 0) NOT VALID;