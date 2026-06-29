-- 1) Points ledger — re-assert that only service_role can write
DROP POLICY IF EXISTS "users insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "Users can insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "insert own points" ON public.points_ledger;
DROP POLICY IF EXISTS "points_ledger_insert_own" ON public.points_ledger;
REVOKE INSERT, UPDATE, DELETE ON public.points_ledger FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.points_ledger FROM anon;
GRANT SELECT ON public.points_ledger TO authenticated;
GRANT ALL ON public.points_ledger TO service_role;

-- 2) Chart of Accounts — IFRS / IPSAS reference metadata
ALTER TABLE public.erp_accounts
  ADD COLUMN IF NOT EXISTS ifrs_reference text,
  ADD COLUMN IF NOT EXISTS ipsas_reference text;

-- 3) ERP session isolation — add nullable session_id columns
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'erp_accounts','erp_vendors','erp_customers','erp_purchase_orders',
    'erp_goods_receipts','erp_vendor_invoices','erp_journal_entries'
  ] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='public' AND table_name=t) THEN
      EXECUTE format(
        'ALTER TABLE public.%I ADD COLUMN IF NOT EXISTS session_id uuid REFERENCES public.workspace_sessions(id) ON DELETE CASCADE',
        t);
      EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON public.%I (session_id)', t || '_session_idx', t);
    END IF;
  END LOOP;
END $$;