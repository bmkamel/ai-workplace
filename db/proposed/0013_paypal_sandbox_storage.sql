-- PROPOSED ONLY. Do not apply to the shared database without owner approval.
-- Price storage only: no remote plans, payment enablement, or entitlement writes.
BEGIN;
CREATE TABLE public.paypal_sandbox_prices (
  admin_id uuid PRIMARY KEY,
  environment text NOT NULL DEFAULT 'sandbox' CHECK (environment = 'sandbox'),
  month_cents integer NOT NULL CHECK (month_cents BETWEEN 100 AND 10000000),
  year_cents integer NOT NULL CHECK (year_cents BETWEEN 100 AND 10000000),
  currency text NOT NULL CHECK (currency IN ('USD','EUR','GBP','CAD','AUD','CHF','SEK','NOK','DKK','PLN','CZK','SGD','HKD','NZD','MXN','BRL','ILS','MYR','PHP','THB')),
  revision bigint NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.paypal_sandbox_prices TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.paypal_sandbox_prices TO service_role;
ALTER TABLE public.paypal_sandbox_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY sandbox_admin_reads_own ON public.paypal_sandbox_prices
  FOR SELECT TO authenticated USING (admin_id = auth.uid() AND bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.paypal_sandbox_price_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  admin_id uuid NOT NULL,
  old_prices jsonb,
  new_prices jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.paypal_sandbox_price_audit TO authenticated;
GRANT SELECT, INSERT ON public.paypal_sandbox_price_audit TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.paypal_sandbox_price_audit_id_seq TO service_role;
ALTER TABLE public.paypal_sandbox_price_audit ENABLE ROW LEVEL SECURITY;
CREATE POLICY sandbox_admin_reads_own_audit ON public.paypal_sandbox_price_audit
  FOR SELECT TO authenticated USING (admin_id = auth.uid() AND bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));

CREATE FUNCTION public.record_paypal_sandbox_price_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.paypal_sandbox_price_audit(admin_id, old_prices, new_prices)
  VALUES (NEW.admin_id, CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE NULL END, to_jsonb(NEW));
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.record_paypal_sandbox_price_change() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER sandbox_price_audit AFTER INSERT OR UPDATE ON public.paypal_sandbox_prices
  FOR EACH ROW EXECUTE FUNCTION public.record_paypal_sandbox_price_change();

CREATE FUNCTION public.save_paypal_sandbox_prices(p_admin_id uuid, p_month integer, p_year integer, p_currency text)
RETURNS public.paypal_sandbox_prices LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result public.paypal_sandbox_prices;
BEGIN
  IF NOT bmk_internal.has_role(p_admin_id, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Administrator required' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.paypal_sandbox_prices(admin_id, month_cents, year_cents, currency)
  VALUES (p_admin_id, p_month, p_year, p_currency)
  ON CONFLICT (admin_id) DO UPDATE SET month_cents = EXCLUDED.month_cents,
    year_cents = EXCLUDED.year_cents, currency = EXCLUDED.currency,
    revision = paypal_sandbox_prices.revision + 1, updated_at = now()
  RETURNING * INTO result;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.save_paypal_sandbox_prices(uuid, integer, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.save_paypal_sandbox_prices(uuid, integer, integer, text) TO service_role;
COMMIT;