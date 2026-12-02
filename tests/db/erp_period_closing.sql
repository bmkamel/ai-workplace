-- Test: fiscal period closing and reopening.
-- Run on an isolated database with 0021 applied.
\set ON_ERROR_STOP on

DO $t$
DECLARE
  u uuid := 'aaaaaaaa-0000-4000-8000-00000000000a';
  cash_id uuid; re_id uuid; rev_id uuid; exp_id uuid;
  period_id uuid; closing_id uuid;
  tb_rev numeric; tb_exp numeric; tb_re numeric;
BEGIN
  -- seed user
  INSERT INTO auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  VALUES (u, 'authenticated', 'authenticated', 'period-test@example.invalid', '{}', now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- seed accounts
  INSERT INTO public.erp_accounts (user_id, code, name_en, name_ar, type)
  VALUES (u, '1010', 'Cash', 'نقد', 'asset'),
         (u, '3020', 'Retained Earnings', 'أرباح محتجزة', 'equity'),
         (u, '4010', 'Sales Revenue', 'إيرادات', 'revenue'),
         (u, '6010', 'Salaries', 'رواتب', 'expense')
  ON CONFLICT DO NOTHING;

  SELECT id INTO cash_id FROM public.erp_accounts WHERE user_id = u AND code = '1010';
  SELECT id INTO re_id FROM public.erp_accounts WHERE user_id = u AND code = '3020';
  SELECT id INTO rev_id FROM public.erp_accounts WHERE user_id = u AND code = '4010';
  SELECT id INTO exp_id FROM public.erp_accounts WHERE user_id = u AND code = '6010';

  -- set auth context
  PERFORM set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', u::text, true);

  -- post entries as supabase_admin (erp_post_journal_entry is SECURITY DEFINER and uses auth.uid)
  PERFORM public.erp_post_journal_entry('2026-01-15'::date, 'Revenue',
    jsonb_build_array(
      jsonb_build_object('account_id', cash_id, 'debit', 10000, 'credit', 0, 'line_description', 'Cash in'),
      jsonb_build_object('account_id', rev_id, 'debit', 0, 'credit', 10000, 'line_description', 'Revenue')
    ));
  PERFORM public.erp_post_journal_entry('2026-01-20'::date, 'Salary',
    jsonb_build_array(
      jsonb_build_object('account_id', exp_id, 'debit', 3000, 'credit', 0, 'line_description', 'Salary exp'),
      jsonb_build_object('account_id', cash_id, 'debit', 0, 'credit', 3000, 'line_description', 'Cash out')
    ));

  -- create period
  INSERT INTO public.erp_fiscal_periods (user_id, year, period, start_date, end_date)
  VALUES (u, 2026, 1, '2026-01-01', '2026-01-31') RETURNING id INTO period_id;

  -- close period
  SELECT public.erp_close_period(period_id) INTO closing_id;

  -- check period status
  ASSERT (SELECT status FROM public.erp_fiscal_periods WHERE id = period_id) = 'closed',
    'Period should be closed';
  ASSERT closing_id IS NOT NULL, 'Should have a closing entry';

  -- check trial balance: revenue and expense should be zeroed
  SELECT COALESCE(sum(l.debit) - sum(l.credit), 0) INTO tb_rev
  FROM public.erp_journal_lines l JOIN public.erp_journal_entries e ON e.id = l.entry_id
  WHERE l.account_id = rev_id AND e.user_id = u AND e.status = 'posted';

  SELECT COALESCE(sum(l.debit) - sum(l.credit), 0) INTO tb_exp
  FROM public.erp_journal_lines l JOIN public.erp_journal_entries e ON e.id = l.entry_id
  WHERE l.account_id = exp_id AND e.user_id = u AND e.status = 'posted';

  SELECT COALESCE(sum(l.credit) - sum(l.debit), 0) INTO tb_re
  FROM public.erp_journal_lines l JOIN public.erp_journal_entries e ON e.id = l.entry_id
  WHERE l.account_id = re_id AND e.user_id = u AND e.status = 'posted';

  ASSERT tb_rev = 0, 'Revenue balance should be zero after closing, got ' || tb_rev;
  ASSERT tb_exp = 0, 'Expense balance should be zero after closing, got ' || tb_exp;
  ASSERT tb_re = 7000, 'Retained Earnings should be 7000 (10000-3000), got ' || tb_re;

  -- reopen period
  PERFORM public.erp_reopen_period(period_id);
  ASSERT (SELECT status FROM public.erp_fiscal_periods WHERE id = period_id) = 'open',
    'Period should be reopened';

  RAISE NOTICE 'PASS: period closing and reopening';
END $t$;
