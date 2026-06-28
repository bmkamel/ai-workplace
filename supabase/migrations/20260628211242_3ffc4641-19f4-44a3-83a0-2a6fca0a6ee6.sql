
-- Workforce chats (per-persona memory)
CREATE TABLE IF NOT EXISTS public.workforce_chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID,
  role_code TEXT NOT NULL,
  persona_name TEXT,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_workforce_chats_user ON public.workforce_chats(user_id, role_code);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workforce_chats TO authenticated;
GRANT ALL ON public.workforce_chats TO service_role;
ALTER TABLE public.workforce_chats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "wfc_own" ON public.workforce_chats FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_wfc_updated BEFORE UPDATE ON public.workforce_chats FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

-- Corporate events (dynamic crises/audits)
CREATE TABLE IF NOT EXISTS public.corporate_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  session_id UUID,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  body_en TEXT,
  body_ar TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  xp_reward INT NOT NULL DEFAULT 25,
  due_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_corp_events_user ON public.corporate_events(user_id, status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_events TO authenticated;
GRANT ALL ON public.corporate_events TO service_role;
ALTER TABLE public.corporate_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ce_own" ON public.corporate_events FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_ce_updated BEFORE UPDATE ON public.corporate_events FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

-- Oracle Fusion invoices (lightweight)
CREATE TABLE IF NOT EXISTS public.erp_oracle_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  doc_number TEXT NOT NULL,
  business_unit TEXT,
  supplier_name TEXT NOT NULL,
  invoice_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  tax NUMERIC(14,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_oracle_invoices TO authenticated;
GRANT ALL ON public.erp_oracle_invoices TO service_role;
ALTER TABLE public.erp_oracle_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "oracle_inv_own" ON public.erp_oracle_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- QuickBooks invoices (lightweight)
CREATE TABLE IF NOT EXISTS public.erp_qb_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  doc_number TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'bill', -- bill | invoice
  party_name TEXT NOT NULL,
  txn_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  tax NUMERIC(14,2) NOT NULL DEFAULT 0,
  memo TEXT,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_qb_invoices TO authenticated;
GRANT ALL ON public.erp_qb_invoices TO service_role;
ALTER TABLE public.erp_qb_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "qb_inv_own" ON public.erp_qb_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
