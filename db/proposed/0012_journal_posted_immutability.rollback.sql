-- ROLLBACK for 0012_journal_posted_immutability.sql — PROPOSED, NOT APPLIED.
-- Non-destructive: removes the guards, reversal function and audit trigger, but KEEPS
-- the reverses_entry_id column, its data and existing audit_logs rows so no
-- accounting history is lost. Tested on a disposable local Postgres only.

DROP TRIGGER IF EXISTS erp_journal_entries_audit ON public.erp_journal_entries;
DROP TRIGGER IF EXISTS erp_journal_entries_immutable ON public.erp_journal_entries;
DROP TRIGGER IF EXISTS erp_journal_lines_immutable ON public.erp_journal_lines;
DROP TRIGGER IF EXISTS erp_journal_lines_insert_guard ON public.erp_journal_lines;
DROP FUNCTION IF EXISTS public.erp_audit_journal_posting();
DROP FUNCTION IF EXISTS public.erp_guard_journal_entry();
DROP FUNCTION IF EXISTS public.erp_guard_journal_line_change();
DROP FUNCTION IF EXISTS public.erp_guard_journal_line_insert();
DROP FUNCTION IF EXISTS public.erp_journal_is_app_user();
DROP FUNCTION IF EXISTS public.erp_reverse_journal_entry(uuid, text);
COMMENT ON COLUMN public.erp_journal_entries.reverses_entry_id IS
  'DEPRECATED after rollback of 0012: kept for history, no longer maintained.';
