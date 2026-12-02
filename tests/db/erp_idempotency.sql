-- Test: idempotent journal posting.
-- Run on an isolated database with 0023 applied.
\set ON_ERROR_STOP on

DO $t$
DECLARE
  u uuid := 'aaaaaaaa-0000-4000-8000-00000000000a';
  cash_id uuid; rev_id uuid;
  r1 record; r2 record;
  entry_count_before int; entry_count_after int;
BEGIN
  INSERT INTO auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  VALUES (u, 'authenticated', 'authenticated', 'idem-test@example.invalid', '{}', now(), now())
  ON CONFLICT (id) DO NOTHING;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', u::text, true);

  INSERT INTO public.erp_accounts (user_id, code, name_en, name_ar, type)
  VALUES (u, '1010', 'Cash', 'نقد', 'asset'),
         (u, '4010', 'Revenue', 'إيرادات', 'revenue')
  ON CONFLICT DO NOTHING;

  SELECT id INTO cash_id FROM public.erp_accounts WHERE user_id = u AND code = '1010';
  SELECT id INTO rev_id FROM public.erp_accounts WHERE user_id = u AND code = '4010';

  -- first call
  SELECT * INTO r1 FROM public.erp_post_journal_entry_idempotent(
    'test-key-001', '2026-01-15'::date, 'Idempotent sale',
    jsonb_build_array(
      jsonb_build_object('account_id', cash_id, 'debit', 500, 'credit', 0, 'line_description', 'Cash'),
      jsonb_build_object('account_id', rev_id, 'debit', 0, 'credit', 500, 'line_description', 'Revenue')
    ));
  ASSERT r1.was_duplicate = false, 'First call should not be duplicate';

  SELECT count(*) INTO entry_count_before FROM public.erp_journal_entries WHERE user_id = u;

  -- second call with same key
  SELECT * INTO r2 FROM public.erp_post_journal_entry_idempotent(
    'test-key-001', '2026-01-15'::date, 'Idempotent sale',
    jsonb_build_array(
      jsonb_build_object('account_id', cash_id, 'debit', 500, 'credit', 0, 'line_description', 'Cash'),
      jsonb_build_object('account_id', rev_id, 'debit', 0, 'credit', 500, 'line_description', 'Revenue')
    ));
  ASSERT r2.was_duplicate = true, 'Second call should be duplicate';
  ASSERT r2.id = r1.id, 'Should return same entry id';
  ASSERT r2.entry_no = r1.entry_no, 'Should return same entry_no';

  SELECT count(*) INTO entry_count_after FROM public.erp_journal_entries WHERE user_id = u;
  ASSERT entry_count_after = entry_count_before, 'No new entry should be created on duplicate';

  RAISE NOTICE 'PASS: idempotent journal posting';
END $t$;
