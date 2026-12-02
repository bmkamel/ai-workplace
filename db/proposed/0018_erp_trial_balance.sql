-- ECS MP-04 / G4 — exact, server-side trial balance for the caller (posted entries only).
-- Replaces client-side aggregation that (a) included draft entries, (b) summed floats and
-- (c) was silently truncated by the PostgREST 1000-row default.
BEGIN;
CREATE OR REPLACE FUNCTION public.erp_trial_balance(p_as_of date DEFAULT NULL)
RETURNS TABLE (account_id uuid, code text, name_en text, name_ar text, type text, debit numeric, credit numeric)
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT a.id, a.code, a.name_en, a.name_ar, a.type::text, sum(l.debit), sum(l.credit)
  FROM public.erp_accounts a
  JOIN public.erp_journal_lines l ON l.account_id = a.id
  JOIN public.erp_journal_entries e ON e.id = l.entry_id
  WHERE a.user_id = auth.uid() AND e.user_id = auth.uid() AND e.status = 'posted'
    AND (p_as_of IS NULL OR e.entry_date <= p_as_of)
  GROUP BY a.id, a.code, a.name_en, a.name_ar, a.type
  ORDER BY a.code
$$;
REVOKE ALL ON FUNCTION public.erp_trial_balance(date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_trial_balance(date) TO authenticated, service_role;
COMMIT;
