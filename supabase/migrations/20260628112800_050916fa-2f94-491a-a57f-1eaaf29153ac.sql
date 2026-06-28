
-- PROJECTS
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  client text,
  status text NOT NULL DEFAULT 'active',
  start_date date,
  end_date date,
  budget_amount numeric(18,2) DEFAULT 0,
  actual_cost numeric(18,2) DEFAULT 0,
  actual_revenue numeric(18,2) DEFAULT 0,
  currency text DEFAULT 'SAR',
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.projects TO authenticated;
GRANT ALL ON public.projects TO service_role;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own projects" ON public.projects FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER projects_updated BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.project_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  txn_date date NOT NULL DEFAULT CURRENT_DATE,
  txn_type text NOT NULL,
  description text,
  amount numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.project_transactions TO authenticated;
GRANT ALL ON public.project_transactions TO service_role;
ALTER TABLE public.project_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ptxn" ON public.project_transactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- BANK RECONCILIATION
CREATE TABLE public.bank_statements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id uuid REFERENCES public.treasury_accounts(id) ON DELETE SET NULL,
  statement_date date NOT NULL,
  opening_balance numeric(18,2) DEFAULT 0,
  closing_balance numeric(18,2) DEFAULT 0,
  currency text DEFAULT 'SAR',
  status text NOT NULL DEFAULT 'open',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bank_statements TO authenticated;
GRANT ALL ON public.bank_statements TO service_role;
ALTER TABLE public.bank_statements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own bs" ON public.bank_statements FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER bs_updated BEFORE UPDATE ON public.bank_statements FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.bank_statement_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  statement_id uuid NOT NULL REFERENCES public.bank_statements(id) ON DELETE CASCADE,
  line_date date NOT NULL,
  description text,
  reference text,
  debit numeric(18,2) DEFAULT 0,
  credit numeric(18,2) DEFAULT 0,
  matched boolean NOT NULL DEFAULT false,
  matched_entry_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bank_statement_lines TO authenticated;
GRANT ALL ON public.bank_statement_lines TO service_role;
ALTER TABLE public.bank_statement_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own bsl" ON public.bank_statement_lines FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- LOANS
CREATE TABLE public.loans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lender text NOT NULL,
  loan_type text NOT NULL DEFAULT 'term',
  principal numeric(18,2) NOT NULL,
  interest_rate numeric(7,4) DEFAULT 0,
  term_months integer DEFAULT 12,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  outstanding numeric(18,2) DEFAULT 0,
  currency text DEFAULT 'SAR',
  status text NOT NULL DEFAULT 'active',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.loans TO authenticated;
GRANT ALL ON public.loans TO service_role;
ALTER TABLE public.loans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own loans" ON public.loans FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER loans_updated BEFORE UPDATE ON public.loans FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

-- INVESTMENTS
CREATE TABLE public.investments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  instrument text NOT NULL,
  asset_class text NOT NULL DEFAULT 'equity',
  amount_invested numeric(18,2) NOT NULL,
  current_value numeric(18,2) DEFAULT 0,
  expected_return numeric(7,4) DEFAULT 0,
  purchase_date date NOT NULL DEFAULT CURRENT_DATE,
  maturity_date date,
  currency text DEFAULT 'SAR',
  status text NOT NULL DEFAULT 'active',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.investments TO authenticated;
GRANT ALL ON public.investments TO service_role;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own inv" ON public.investments FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER inv_updated BEFORE UPDATE ON public.investments FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

-- ESG / SUSTAINABILITY
CREATE TABLE public.esg_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  period text NOT NULL,
  category text NOT NULL,
  metric text NOT NULL,
  value numeric(18,4) NOT NULL DEFAULT 0,
  unit text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.esg_metrics TO authenticated;
GRANT ALL ON public.esg_metrics TO service_role;
ALTER TABLE public.esg_metrics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own esg" ON public.esg_metrics FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
