-- ECS MP-04 / G4 — fiscal period closing and reopening.
-- Zeroes revenue/expense to Retained Earnings (3020) on close; reverses on reopen.
BEGIN;

CREATE TABLE IF NOT EXISTS public.erp_fiscal_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  year integer NOT NULL CHECK (year BETWEEN 1900 AND 2199),
  period integer NOT NULL CHECK (period BETWEEN 1 AND 13),
  start_date date NOT NULL,
  end_date date NOT NULL CHECK (end_date >= start_date),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','closing','closed')),
  closing_entry_id uuid REFERENCES public.erp_journal_entries(id),
  closed_at timestamptz,
  closed_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, year, period)
);
ALTER TABLE public.erp_fiscal_periods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own fiscal periods" ON public.erp_fiscal_periods
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
REVOKE ALL ON public.erp_fiscal_periods FROM PUBLIC, anon;
GRANT ALL ON public.erp_fiscal_periods TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.erp_close_period(p_period_id uuid)
RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_period public.erp_fiscal_periods;
  v_re_id uuid;
  v_lines jsonb := '[]'::jsonb;
  v_row record;
  v_entry_id uuid;
  v_total numeric := 0;
BEGIN
  SELECT * INTO v_period FROM public.erp_fiscal_periods WHERE id = p_period_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Period not found'; END IF;
  IF v_period.status <> 'open' THEN RAISE EXCEPTION 'Period is not open'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.erp_journal_entries
    WHERE user_id = auth.uid() AND entry_date BETWEEN v_period.start_date AND v_period.end_date AND status <> 'posted'
  ) THEN RAISE EXCEPTION 'All entries in the period must be posted before closing'; END IF;

  SELECT a.id INTO v_re_id FROM public.erp_accounts a WHERE a.user_id = auth.uid() AND a.code = '3020';
  IF v_re_id IS NULL THEN RAISE EXCEPTION 'Retained Earnings account (3020) not found'; END IF;

  FOR v_row IN
    SELECT a.id AS account_id, a.type,
           COALESCE(sum(l.debit), 0) AS total_debit,
           COALESCE(sum(l.credit), 0) AS total_credit
    FROM public.erp_accounts a
    JOIN public.erp_journal_lines l ON l.account_id = a.id
    JOIN public.erp_journal_entries e ON e.id = l.entry_id
    WHERE a.user_id = auth.uid() AND e.user_id = auth.uid() AND e.status = 'posted'
      AND e.entry_date BETWEEN v_period.start_date AND v_period.end_date
      AND a.type IN ('revenue', 'expense')
    GROUP BY a.id, a.type
    HAVING COALESCE(sum(l.debit), 0) <> COALESCE(sum(l.credit), 0)
  LOOP
    IF v_row.type = 'revenue' THEN
      v_lines := v_lines || jsonb_build_object(
        'account_id', v_row.account_id,
        'debit', v_row.total_credit - v_row.total_debit,
        'credit', 0,
        'line_description', 'Closing revenue to Retained Earnings'
      );
      v_total := v_total + (v_row.total_credit - v_row.total_debit);
    ELSE
      v_lines := v_lines || jsonb_build_object(
        'account_id', v_row.account_id,
        'debit', 0,
        'credit', v_row.total_debit - v_row.total_credit,
        'line_description', 'Closing expense to Retained Earnings'
      );
      v_total := v_total + (v_row.total_debit - v_row.total_credit);
    END IF;
  END LOOP;

  IF jsonb_array_length(v_lines) = 0 THEN
    UPDATE public.erp_fiscal_periods SET status = 'closed', closed_at = now(), closed_by = auth.uid() WHERE id = p_period_id;
    RETURN NULL;
  END IF;

  IF v_total > 0 THEN
    v_lines := v_lines || jsonb_build_object('account_id', v_re_id, 'debit', 0, 'credit', v_total, 'line_description', 'Net income to Retained Earnings');
  ELSIF v_total < 0 THEN
    v_lines := v_lines || jsonb_build_object('account_id', v_re_id, 'debit', abs(v_total), 'credit', 0, 'line_description', 'Net loss to Retained Earnings');
  END IF;

  SELECT (erp_post_journal_entry(v_period.end_date, 'Period closing ' || v_period.year || '-' || v_period.period, v_lines)).id INTO v_entry_id;

  UPDATE public.erp_fiscal_periods SET status = 'closed', closing_entry_id = v_entry_id, closed_at = now(), closed_by = auth.uid() WHERE id = p_period_id;
  RETURN v_entry_id;
END;
$$;
REVOKE ALL ON FUNCTION public.erp_close_period(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_close_period(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.erp_reopen_period(p_period_id uuid)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_period public.erp_fiscal_periods;
  v_reversal_id uuid;
BEGIN
  SELECT * INTO v_period FROM public.erp_fiscal_periods WHERE id = p_period_id AND user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Period not found'; END IF;
  IF v_period.status <> 'closed' THEN RAISE EXCEPTION 'Period is not closed'; END IF;

  IF v_period.closing_entry_id IS NOT NULL THEN
    INSERT INTO public.erp_journal_entries (user_id, entry_date, description, status, total_amount, posted_at, reversal_of)
    SELECT auth.uid(), e.entry_date, 'Reversal: ' || e.description, 'posted', e.total_amount, now(), e.id
    FROM public.erp_journal_entries e WHERE e.id = v_period.closing_entry_id
    RETURNING id INTO v_reversal_id;

    INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit, line_description, position)
    SELECT v_reversal_id, l.account_id, l.credit, l.debit, 'Reversal: ' || coalesce(l.line_description, ''), l.position
    FROM public.erp_journal_lines l WHERE l.entry_id = v_period.closing_entry_id;
  END IF;

  UPDATE public.erp_fiscal_periods SET status = 'open', closing_entry_id = NULL, closed_at = NULL, closed_by = NULL WHERE id = p_period_id;
END;
$$;
REVOKE ALL ON FUNCTION public.erp_reopen_period(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_reopen_period(uuid) TO authenticated, service_role;

COMMIT;
