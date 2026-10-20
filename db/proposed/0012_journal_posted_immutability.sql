-- PROPOSED — NOT APPLIED. Requires owner approval before applying.
-- The project has one database for preview and the published site, so applying
-- this migration changes production. Apply via the migration tool only after approval.
--
-- BMK-009: posted journal entries become immutable for app users.
--   * Posted header: no UPDATE, no DELETE.
--   * Lines of a posted entry: no UPDATE, no DELETE, and no extra lines once the
--     entry already has lines. The first batch of lines must balance (cents).
--   * Draft entries stay editable.
--   * Corrections: public.erp_reverse_journal_entry(entry_id, reason) posts a mirror
--     entry linked via reverses_entry_id (unique: each entry can be reversed once).
--   * Privileged maintenance roles (service role, auth cascade on account deletion)
--     are not blocked, so account deletion keeps working.
-- Existing creation flows insert the header as 'posted' and then all lines in a
-- single INSERT statement; that pattern remains allowed.

ALTER TABLE public.erp_journal_entries
  ADD COLUMN IF NOT EXISTS reverses_entry_id uuid REFERENCES public.erp_journal_entries(id);
CREATE UNIQUE INDEX IF NOT EXISTS erp_journal_entries_reverses_once
  ON public.erp_journal_entries(reverses_entry_id) WHERE reverses_entry_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.erp_journal_is_app_user()
RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT current_user IN ('authenticated', 'anon')
$$;

CREATE OR REPLACE FUNCTION public.erp_guard_journal_entry()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT public.erp_journal_is_app_user() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  IF OLD.status = 'posted' THEN
    RAISE EXCEPTION 'Posted journal entry % cannot be changed or deleted; post a reversing entry instead', OLD.entry_no
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS erp_journal_entries_immutable ON public.erp_journal_entries;
CREATE TRIGGER erp_journal_entries_immutable
  BEFORE UPDATE OR DELETE ON public.erp_journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.erp_guard_journal_entry();

CREATE OR REPLACE FUNCTION public.erp_guard_journal_line_change()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT public.erp_journal_is_app_user() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;
  IF EXISTS (SELECT 1 FROM public.erp_journal_entries e
             WHERE e.id IN (OLD.entry_id, COALESCE(NEW.entry_id, OLD.entry_id)) AND e.status = 'posted') THEN
    RAISE EXCEPTION 'Lines of a posted journal entry cannot be changed or deleted'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS erp_journal_lines_immutable ON public.erp_journal_lines;
CREATE TRIGGER erp_journal_lines_immutable
  BEFORE UPDATE OR DELETE ON public.erp_journal_lines
  FOR EACH ROW EXECUTE FUNCTION public.erp_guard_journal_line_change();

-- Statement-level check after INSERT: lines added to a posted entry must be its
-- complete first batch (at least two lines) and must balance in cents.
CREATE OR REPLACE FUNCTION public.erp_guard_journal_line_insert()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT public.erp_journal_is_app_user() THEN
    RETURN NULL;
  END IF;
  IF EXISTS (
    SELECT 1
    FROM (SELECT entry_id, count(*) AS n,
                 sum(round(debit * 100)) - sum(round(credit * 100)) AS diff
          FROM new_rows GROUP BY entry_id) b
    JOIN public.erp_journal_entries e ON e.id = b.entry_id AND e.status = 'posted'
    WHERE b.n < 2 OR b.diff <> 0
       OR EXISTS (SELECT 1 FROM public.erp_journal_lines l
                  WHERE l.entry_id = b.entry_id
                    AND NOT EXISTS (SELECT 1 FROM new_rows r WHERE r.id = l.id))
  ) THEN
    RAISE EXCEPTION 'Lines for a posted journal entry must be one balanced batch of at least two lines'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS erp_journal_lines_insert_guard ON public.erp_journal_lines;
CREATE TRIGGER erp_journal_lines_insert_guard
  AFTER INSERT ON public.erp_journal_lines
  REFERENCING NEW TABLE AS new_rows
  FOR EACH STATEMENT EXECUTE FUNCTION public.erp_guard_journal_line_insert();

-- Correction path: a reversing entry with debits and credits swapped.
CREATE OR REPLACE FUNCTION public.erp_reverse_journal_entry(p_entry_id uuid, p_reason text DEFAULT NULL)
RETURNS TABLE (id uuid, entry_no integer)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  v_src public.erp_journal_entries%ROWTYPE;
  v_id uuid;
  v_no integer;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  SELECT * INTO v_src FROM public.erp_journal_entries e
   WHERE e.id = p_entry_id AND e.user_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Journal entry not found';
  END IF;
  IF v_src.status <> 'posted' THEN
    RAISE EXCEPTION 'Only posted entries can be reversed';
  END IF;
  IF v_src.reverses_entry_id IS NOT NULL THEN
    RAISE EXCEPTION 'A reversing entry cannot itself be reversed';
  END IF;
  IF EXISTS (SELECT 1 FROM public.erp_journal_entries r WHERE r.reverses_entry_id = p_entry_id) THEN
    RAISE EXCEPTION 'Journal entry already reversed';
  END IF;

  INSERT INTO public.erp_journal_entries
    (user_id, entry_date, description, status, total_amount, posted_at, company_id,
     profit_center_id, currency_code, exchange_rate, session_id, reverses_entry_id)
  VALUES
    (auth.uid(), current_date,
     left('Reversal of JE #' || v_src.entry_no || COALESCE(' — ' || NULLIF(btrim(p_reason), ''), ''), 2000),
     'posted', v_src.total_amount, now(), v_src.company_id, v_src.profit_center_id,
     v_src.currency_code, v_src.exchange_rate, v_src.session_id, v_src.id)
  RETURNING erp_journal_entries.id, erp_journal_entries.entry_no INTO v_id, v_no;

  INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit, line_description, position)
  SELECT v_id, l.account_id, l.credit, l.debit, l.line_description, l.position
  FROM public.erp_journal_lines l WHERE l.entry_id = v_src.id;

  RETURN QUERY SELECT v_id, v_no;
END;
$$;

REVOKE ALL ON FUNCTION public.erp_reverse_journal_entry(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.erp_reverse_journal_entry(uuid, text) TO authenticated;

COMMENT ON COLUMN public.erp_journal_entries.reverses_entry_id IS 'Original posted entry that this entry reverses (audit link).';

-- Audit trail: every posted entry and every reversal writes an audit_logs row.
-- SECURITY DEFINER so learners never need INSERT rights on audit_logs (they still
-- cannot write or read audit rows directly; reads stay admin-only).
CREATE OR REPLACE FUNCTION public.erp_audit_journal_posting()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'posted' THEN
    INSERT INTO public.audit_logs (actor_id, action, entity, entity_id, metadata)
    VALUES (auth.uid(),
            CASE WHEN NEW.reverses_entry_id IS NULL THEN 'journal.posted' ELSE 'journal.reversed' END,
            'erp_journal_entries', NEW.id::text,
            jsonb_build_object('entry_no', NEW.entry_no, 'owner_id', NEW.user_id,
                               'total_amount', NEW.total_amount,
                               'reverses_entry_id', NEW.reverses_entry_id));
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.erp_audit_journal_posting() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS erp_journal_entries_audit ON public.erp_journal_entries;
CREATE TRIGGER erp_journal_entries_audit
  AFTER INSERT ON public.erp_journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.erp_audit_journal_posting();
