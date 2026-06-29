
CREATE TABLE public.erp_dynamics_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_number TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  legal_entity TEXT,
  invoice_date DATE NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  tax NUMERIC(18,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID REFERENCES public.erp_journal_entries(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_dynamics_invoices TO authenticated;
GRANT ALL ON public.erp_dynamics_invoices TO service_role;
ALTER TABLE public.erp_dynamics_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own dynamics invoices" ON public.erp_dynamics_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.erp_odoo_invoices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_number TEXT NOT NULL,
  move_type TEXT NOT NULL DEFAULT 'in_invoice',
  partner_name TEXT NOT NULL,
  company_name TEXT,
  invoice_date DATE NOT NULL,
  amount NUMERIC(18,2) NOT NULL,
  tax NUMERIC(18,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID REFERENCES public.erp_journal_entries(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_odoo_invoices TO authenticated;
GRANT ALL ON public.erp_odoo_invoices TO service_role;
ALTER TABLE public.erp_odoo_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own odoo invoices" ON public.erp_odoo_invoices FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
