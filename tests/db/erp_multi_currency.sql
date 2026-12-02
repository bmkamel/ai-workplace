-- Test: multi-currency exchange rate lookup and conversion.
-- Run on an isolated database with 0022 applied.
\set ON_ERROR_STOP on

DO $t$
DECLARE
  u uuid := 'aaaaaaaa-0000-4000-8000-00000000000a';
  converted numeric;
  reverse_converted numeric;
BEGIN
  INSERT INTO auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  VALUES (u, 'authenticated', 'authenticated', 'fx-test@example.invalid', '{}', now(), now())
  ON CONFLICT (id) DO NOTHING;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', u::text, true);

  -- seed exchange rates
  INSERT INTO public.erp_exchange_rates (user_id, from_currency, to_currency, rate, effective_date, source)
  VALUES (u, 'USD', 'SAR', 3.75000000, '2026-01-01', 'manual'),
         (u, 'USD', 'SAR', 3.76000000, '2026-06-01', 'manual'),
         (u, 'EUR', 'SAR', 4.10000000, '2026-01-01', 'manual');

  -- test direct conversion: 1000 USD → SAR on 2026-03-15 should use 3.75 rate
  SELECT public.erp_convert_amount(1000.00, 'USD', 'SAR', '2026-03-15', u) INTO converted;
  ASSERT converted = 3750.00, 'Expected 3750.00, got ' || converted;

  -- test later rate: 1000 USD → SAR on 2026-07-01 should use 3.76 rate
  SELECT public.erp_convert_amount(1000.00, 'USD', 'SAR', '2026-07-01', u) INTO converted;
  ASSERT converted = 3760.00, 'Expected 3760.00, got ' || converted;

  -- test reverse lookup: 3750 SAR → USD
  SELECT public.erp_convert_amount(3750.00, 'SAR', 'USD', '2026-03-15', u) INTO reverse_converted;
  ASSERT reverse_converted = 1000.00, 'Expected 1000.00, got ' || reverse_converted;

  -- test same currency
  SELECT public.erp_convert_amount(500.00, 'SAR', 'SAR', '2026-01-01', u) INTO converted;
  ASSERT converted = 500.00, 'Same currency should return same amount';

  -- test missing rate
  BEGIN
    PERFORM public.erp_convert_amount(100.00, 'GBP', 'SAR', '2026-01-01', u);
    RAISE EXCEPTION 'Should have raised an exception for missing rate';
  EXCEPTION WHEN OTHERS THEN
    ASSERT sqlerrm LIKE '%No exchange rate%', 'Expected no-rate error, got: ' || sqlerrm;
  END;

  RAISE NOTICE 'PASS: multi-currency conversion';
END $t$;
