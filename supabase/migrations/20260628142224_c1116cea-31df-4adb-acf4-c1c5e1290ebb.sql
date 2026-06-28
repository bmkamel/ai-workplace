
-- Profit Centers
CREATE TABLE public.profit_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  code text NOT NULL,
  name text NOT NULL,
  manager_name text,
  budget numeric(18,2) DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profit_centers TO authenticated;
GRANT ALL ON public.profit_centers TO service_role;
ALTER TABLE public.profit_centers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pc_own" ON public.profit_centers FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Inventory Valuation Layers (per item, per receipt for FIFO/LIFO)
CREATE TABLE public.inventory_layers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  receipt_date date NOT NULL DEFAULT CURRENT_DATE,
  quantity numeric(18,4) NOT NULL,
  unit_cost numeric(18,4) NOT NULL,
  remaining_qty numeric(18,4) NOT NULL,
  reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_layers TO authenticated;
GRANT ALL ON public.inventory_layers TO service_role;
ALTER TABLE public.inventory_layers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "il_own" ON public.inventory_layers FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE INDEX idx_layers_item_date ON public.inventory_layers(item_id, receipt_date);

-- Inventory Issues (for valuation)
CREATE TABLE public.inventory_issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id uuid NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  issue_date date NOT NULL DEFAULT CURRENT_DATE,
  quantity numeric(18,4) NOT NULL,
  method text NOT NULL DEFAULT 'FIFO',
  cogs_amount numeric(18,4) NOT NULL DEFAULT 0,
  reference text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_issues TO authenticated;
GRANT ALL ON public.inventory_issues TO service_role;
ALTER TABLE public.inventory_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ii_own" ON public.inventory_issues FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Commitments (encumbrance accounting)
CREATE TABLE public.commitments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reference text NOT NULL,
  commitment_type text NOT NULL DEFAULT 'PO',
  description text,
  amount numeric(18,2) NOT NULL,
  used_amount numeric(18,2) NOT NULL DEFAULT 0,
  budget_id uuid REFERENCES public.budgets(id) ON DELETE SET NULL,
  cost_center_id uuid REFERENCES public.cost_centers(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'open',
  committed_at date NOT NULL DEFAULT CURRENT_DATE,
  released_at date,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.commitments TO authenticated;
GRANT ALL ON public.commitments TO service_role;
ALTER TABLE public.commitments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cm_own" ON public.commitments FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Equity Movements (for Statement of Changes in Equity)
CREATE TABLE public.equity_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period text NOT NULL,
  movement_date date NOT NULL DEFAULT CURRENT_DATE,
  movement_type text NOT NULL,
  description text,
  share_capital numeric(18,2) NOT NULL DEFAULT 0,
  retained_earnings numeric(18,2) NOT NULL DEFAULT 0,
  reserves numeric(18,2) NOT NULL DEFAULT 0,
  other_comprehensive numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.equity_movements TO authenticated;
GRANT ALL ON public.equity_movements TO service_role;
ALTER TABLE public.equity_movements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "em_own" ON public.equity_movements FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- IPSAS Reports (Government accounting)
CREATE TABLE public.ipsas_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_name text NOT NULL,
  period text NOT NULL,
  report_type text NOT NULL,
  basis text NOT NULL DEFAULT 'accrual',
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ipsas_reports TO authenticated;
GRANT ALL ON public.ipsas_reports TO service_role;
ALTER TABLE public.ipsas_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ipsas_own" ON public.ipsas_reports FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Add company_id to ERP journal entries for multi-company isolation
ALTER TABLE public.erp_journal_entries ADD COLUMN IF NOT EXISTS company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL;
ALTER TABLE public.erp_journal_entries ADD COLUMN IF NOT EXISTS profit_center_id uuid REFERENCES public.profit_centers(id) ON DELETE SET NULL;
ALTER TABLE public.erp_journal_entries ADD COLUMN IF NOT EXISTS currency_code text DEFAULT 'SAR';
ALTER TABLE public.erp_journal_entries ADD COLUMN IF NOT EXISTS exchange_rate numeric(18,8) DEFAULT 1;
CREATE INDEX IF NOT EXISTS idx_journal_company ON public.erp_journal_entries(company_id);
