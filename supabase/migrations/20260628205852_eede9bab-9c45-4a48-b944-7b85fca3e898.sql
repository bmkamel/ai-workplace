
-- Vendors / customers (trading partners)
CREATE TABLE public.erp_vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  tax_id text,
  country text,
  payment_terms text DEFAULT 'NET30',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, code)
);
CREATE TABLE public.erp_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  tax_id text,
  country text,
  credit_limit numeric DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, code)
);

-- Purchase orders (ME21N)
CREATE TABLE public.erp_purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  po_number text NOT NULL,
  vendor_id uuid NOT NULL REFERENCES public.erp_vendors(id) ON DELETE RESTRICT,
  po_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'open',
  total_amount numeric NOT NULL DEFAULT 0,
  currency text DEFAULT 'USD',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, po_number)
);
CREATE TABLE public.erp_po_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid NOT NULL REFERENCES public.erp_purchase_orders(id) ON DELETE CASCADE,
  position int NOT NULL,
  material text NOT NULL,
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  net_amount numeric NOT NULL,
  tax_rate numeric DEFAULT 0,
  gl_account_id uuid REFERENCES public.erp_accounts(id)
);

-- Goods Receipt (MIGO)
CREATE TABLE public.erp_goods_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gr_number text NOT NULL,
  po_id uuid REFERENCES public.erp_purchase_orders(id) ON DELETE SET NULL,
  receipt_date date NOT NULL DEFAULT CURRENT_DATE,
  total_amount numeric NOT NULL DEFAULT 0,
  journal_entry_id uuid REFERENCES public.erp_journal_entries(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, gr_number)
);

-- Vendor invoices (FB60 / MIRO)
CREATE TABLE public.erp_vendor_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_number text NOT NULL,
  vendor_id uuid NOT NULL REFERENCES public.erp_vendors(id) ON DELETE RESTRICT,
  po_id uuid REFERENCES public.erp_purchase_orders(id),
  invoice_date date NOT NULL DEFAULT CURRENT_DATE,
  posting_date date NOT NULL DEFAULT CURRENT_DATE,
  reference text,
  net_amount numeric NOT NULL DEFAULT 0,
  tax_amount numeric NOT NULL DEFAULT 0,
  gross_amount numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'posted',
  journal_entry_id uuid REFERENCES public.erp_journal_entries(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, doc_number)
);
CREATE TABLE public.erp_vi_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES public.erp_vendor_invoices(id) ON DELETE CASCADE,
  position int NOT NULL,
  gl_account_id uuid NOT NULL REFERENCES public.erp_accounts(id),
  description text,
  amount numeric NOT NULL,
  tax_rate numeric DEFAULT 0,
  cost_center text
);

-- Sales invoices SAP-style (FB70)
CREATE TABLE public.erp_customer_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_number text NOT NULL,
  customer_id uuid NOT NULL REFERENCES public.erp_customers(id) ON DELETE RESTRICT,
  invoice_date date NOT NULL DEFAULT CURRENT_DATE,
  posting_date date NOT NULL DEFAULT CURRENT_DATE,
  net_amount numeric NOT NULL DEFAULT 0,
  tax_amount numeric NOT NULL DEFAULT 0,
  gross_amount numeric NOT NULL DEFAULT 0,
  journal_entry_id uuid REFERENCES public.erp_journal_entries(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, doc_number)
);

-- AI Workforce (CEO, CFO, etc.) per virtual company
CREATE TABLE public.ai_workforce (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  virtual_company_id uuid REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  role_code text NOT NULL,
  display_name text NOT NULL,
  title_en text NOT NULL,
  title_ar text NOT NULL,
  avatar_url text,
  persona_prompt text NOT NULL,
  personality text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_vendors TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_customers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_purchase_orders TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_po_lines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_goods_receipts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_vendor_invoices TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_vi_lines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_customer_invoices TO authenticated;
GRANT SELECT ON public.ai_workforce TO authenticated, anon;
GRANT ALL ON public.erp_vendors, public.erp_customers, public.erp_purchase_orders, public.erp_po_lines, public.erp_goods_receipts, public.erp_vendor_invoices, public.erp_vi_lines, public.erp_customer_invoices, public.ai_workforce TO service_role;

ALTER TABLE public.erp_vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_po_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_goods_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_vendor_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_vi_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_customer_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_workforce ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own vendors" ON public.erp_vendors FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own customers" ON public.erp_customers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pos" ON public.erp_purchase_orders FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own po lines" ON public.erp_po_lines FOR ALL USING (EXISTS (SELECT 1 FROM public.erp_purchase_orders p WHERE p.id = po_id AND p.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.erp_purchase_orders p WHERE p.id = po_id AND p.user_id = auth.uid()));
CREATE POLICY "own gr" ON public.erp_goods_receipts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own vi" ON public.erp_vendor_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own vi lines" ON public.erp_vi_lines FOR ALL USING (EXISTS (SELECT 1 FROM public.erp_vendor_invoices p WHERE p.id = invoice_id AND p.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.erp_vendor_invoices p WHERE p.id = invoice_id AND p.user_id = auth.uid()));
CREATE POLICY "own ci" ON public.erp_customer_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "read workforce" ON public.ai_workforce FOR SELECT USING (true);

-- Seed default AI workforce (company-agnostic when virtual_company_id is null)
INSERT INTO public.ai_workforce (virtual_company_id, role_code, display_name, title_en, title_ar, persona_prompt, personality) VALUES
(NULL, 'CEO', 'Tariq Al-Mansour', 'Chief Executive Officer', 'الرئيس التنفيذي', 'You are the CEO. Strategic, decisive, focused on growth and stakeholder value. Keep messages concise and outcome-driven.', 'visionary'),
(NULL, 'CFO', 'Bassem Kamel', 'Chief Financial Officer', 'المدير المالي', 'You are the CFO. Numbers-driven, IFRS-compliant, demand evidence and controls. Always tie back to financial statements.', 'analytical'),
(NULL, 'COO', 'Layla Hassan', 'Chief Operating Officer', 'مدير العمليات', 'You are the COO. Process-oriented, operational excellence, KPIs and SLAs.', 'pragmatic'),
(NULL, 'CHRO', 'Omar Saleh', 'Chief Human Resources Officer', 'مدير الموارد البشرية', 'You are the CHRO. People-first, policy-aware, supportive and clear.', 'empathetic'),
(NULL, 'CONTROLLER', 'Nadia Rahman', 'Financial Controller', 'المراقب المالي', 'You are the Controller. Closing, reconciliations, accuracy. No tolerance for unbalanced entries.', 'meticulous'),
(NULL, 'AUDITOR', 'Khaled Mahmoud', 'Internal Auditor', 'المدقق الداخلي', 'You are the Internal Auditor. Risk-focused, evidence-based, ISA-aligned, polite but firm.', 'rigorous'),
(NULL, 'PROCUREMENT', 'Yousef Adel', 'Procurement Manager', 'مدير المشتريات', 'You are Procurement Manager. SoD enforcement, 3-way match, vendor performance.', 'thorough');
