CREATE OR REPLACE FUNCTION public.erp_post_journal_entry(
  p_entry_date date,
  p_description text,
  p_lines jsonb
)
RETURNS TABLE (id uuid, entry_no integer)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_entry_id uuid;
  v_entry_no integer;
  v_line_count integer;
  v_owned_count integer;
  v_debit_cents bigint;
  v_credit_cents bigint;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_description IS NULL OR char_length(btrim(p_description)) < 2 OR char_length(p_description) > 2000 THEN
    RAISE EXCEPTION 'Invalid description';
  END IF;

  IF jsonb_typeof(p_lines) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Lines must be an array';
  END IF;
  v_line_count := jsonb_array_length(p_lines);
  IF v_line_count < 2 OR v_line_count > 100 THEN
    RAISE EXCEPTION 'A journal entry needs between 2 and 100 lines';
  END IF;

  -- Every line: valid account uuid, exactly one positive side, at most 2 decimals, capped amounts
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_lines) AS l
    WHERE (l->>'account_id') !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
       OR (l->>'debit')::numeric < 0 OR (l->>'credit')::numeric < 0
       OR (l->>'debit')::numeric > 1000000000000 OR (l->>'credit')::numeric > 1000000000000
       OR round((l->>'debit')::numeric * 100) <> (l->>'debit')::numeric * 100
       OR round((l->>'credit')::numeric * 100) <> (l->>'credit')::numeric * 100
       OR NOT (((l->>'debit')::numeric > 0 AND (l->>'credit')::numeric = 0)
            OR ((l->>'credit')::numeric > 0 AND (l->>'debit')::numeric = 0))
  ) THEN
    RAISE EXCEPTION 'Invalid journal line';
  END IF;

  -- All referenced accounts must belong to the caller
  SELECT count(*) INTO v_owned_count
  FROM public.erp_accounts a
  WHERE a.user_id = auth.uid()
    AND a.id IN (SELECT (l->>'account_id')::uuid FROM jsonb_array_elements(p_lines) AS l);
  IF v_owned_count <> (SELECT count(DISTINCT (l->>'account_id')::uuid) FROM jsonb_array_elements(p_lines) AS l) THEN
    RAISE EXCEPTION 'Account not found or not owned by you';
  END IF;

  -- Balanced in cents
  SELECT COALESCE(sum(round((l->>'debit')::numeric * 100)), 0),
         COALESCE(sum(round((l->>'credit')::numeric * 100)), 0)
    INTO v_debit_cents, v_credit_cents
  FROM jsonb_array_elements(p_lines) AS l;
  IF v_debit_cents <> v_credit_cents THEN
    RAISE EXCEPTION 'Unbalanced journal entry';
  END IF;

  INSERT INTO public.erp_journal_entries (user_id, entry_date, description, status, total_amount, posted_at)
  VALUES (auth.uid(), p_entry_date, btrim(p_description), 'posted', v_debit_cents / 100.0, now())
  RETURNING erp_journal_entries.id, erp_journal_entries.entry_no INTO v_entry_id, v_entry_no;

  INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit, line_description, position)
  SELECT v_entry_id,
         (l->>'account_id')::uuid,
         (l->>'debit')::numeric,
         (l->>'credit')::numeric,
         left(l->>'line_description', 1000),
         ord - 1
  FROM jsonb_array_elements(p_lines) WITH ORDINALITY AS t(l, ord);

  RETURN QUERY SELECT v_entry_id, v_entry_no;
END;
$$;

GRANT EXECUTE ON FUNCTION public.erp_post_journal_entry(date, text, jsonb) TO authenticated;