-- ECS MP-04 / G4 — idempotent journal posting: same key returns existing entry.
BEGIN;

CREATE TABLE IF NOT EXISTS public.erp_idempotency_keys (
  key text NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id),
  entry_id uuid NOT NULL REFERENCES public.erp_journal_entries(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (key, user_id)
);
ALTER TABLE public.erp_idempotency_keys ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own idempotency keys" ON public.erp_idempotency_keys
  FOR SELECT USING (user_id = auth.uid());
REVOKE ALL ON public.erp_idempotency_keys FROM PUBLIC, anon;
GRANT SELECT ON public.erp_idempotency_keys TO authenticated;
GRANT ALL ON public.erp_idempotency_keys TO service_role;

CREATE OR REPLACE FUNCTION public.erp_post_journal_entry_idempotent(
  p_key text, p_entry_date date, p_description text, p_lines jsonb
) RETURNS TABLE (id uuid, entry_no integer, was_duplicate boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_existing uuid;
  v_entry_no integer;
  v_new record;
BEGIN
  IF p_key IS NULL OR char_length(btrim(p_key)) < 1 OR char_length(p_key) > 500 THEN
    RAISE EXCEPTION 'Invalid idempotency key';
  END IF;

  SELECT ik.entry_id INTO v_existing
  FROM public.erp_idempotency_keys ik WHERE ik.key = p_key AND ik.user_id = auth.uid();

  IF v_existing IS NOT NULL THEN
    RETURN QUERY SELECT e.id, e.entry_no, true
    FROM public.erp_journal_entries e WHERE e.id = v_existing;
    RETURN;
  END IF;

  SELECT * INTO v_new FROM public.erp_post_journal_entry(p_entry_date, p_description, p_lines);

  INSERT INTO public.erp_idempotency_keys (key, user_id, entry_id)
  VALUES (p_key, auth.uid(), v_new.id);

  RETURN QUERY SELECT v_new.id, v_new.entry_no, false;
END;
$$;
REVOKE ALL ON FUNCTION public.erp_post_journal_entry_idempotent(text, date, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_post_journal_entry_idempotent(text, date, text, jsonb) TO authenticated, service_role;

COMMIT;
