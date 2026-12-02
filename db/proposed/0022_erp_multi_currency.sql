-- ECS MP-04 / G4 — multi-currency support: exchange rates and currency on journal entries.
BEGIN;

CREATE TABLE IF NOT EXISTS public.erp_exchange_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  from_currency text NOT NULL CHECK (char_length(from_currency) = 3),
  to_currency text NOT NULL CHECK (char_length(to_currency) = 3),
  rate numeric(18,8) NOT NULL CHECK (rate > 0),
  effective_date date NOT NULL,
  source text DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_erp_exchange_rates_lookup
  ON public.erp_exchange_rates (user_id, from_currency, to_currency, effective_date DESC);
ALTER TABLE public.erp_exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own exchange rates" ON public.erp_exchange_rates
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.erp_exchange_rates FROM PUBLIC, anon;
GRANT ALL ON public.erp_exchange_rates TO authenticated, service_role;

DO $$ BEGIN
  ALTER TABLE public.erp_journal_entries ADD COLUMN currency text NOT NULL DEFAULT 'SAR';
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

CREATE OR REPLACE FUNCTION public.erp_convert_amount(
  p_amount numeric, p_from text, p_to text, p_date date, p_user uuid
) RETURNS numeric
LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_rate numeric;
BEGIN
  IF p_from = p_to THEN RETURN p_amount; END IF;
  SELECT r.rate INTO v_rate
  FROM public.erp_exchange_rates r
  WHERE r.user_id = p_user AND r.from_currency = p_from AND r.to_currency = p_to
    AND r.effective_date <= p_date
  ORDER BY r.effective_date DESC LIMIT 1;
  IF v_rate IS NULL THEN
    SELECT 1.0 / r.rate INTO v_rate
    FROM public.erp_exchange_rates r
    WHERE r.user_id = p_user AND r.from_currency = p_to AND r.to_currency = p_from
      AND r.effective_date <= p_date
    ORDER BY r.effective_date DESC LIMIT 1;
  END IF;
  IF v_rate IS NULL THEN RAISE EXCEPTION 'No exchange rate found for %→% on or before %', p_from, p_to, p_date; END IF;
  RETURN round(p_amount * v_rate, 2);
END;
$$;
REVOKE ALL ON FUNCTION public.erp_convert_amount(numeric, text, text, date, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_convert_amount(numeric, text, text, date, uuid) TO authenticated, service_role;

COMMIT;
