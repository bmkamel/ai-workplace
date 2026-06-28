
-- MANUFACTURING / BOM
CREATE TABLE public.bom_headers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_code text NOT NULL,
  product_name text NOT NULL,
  output_qty numeric(18,4) NOT NULL DEFAULT 1,
  unit text DEFAULT 'unit',
  labor_cost numeric(18,2) DEFAULT 0,
  overhead_cost numeric(18,2) DEFAULT 0,
  status text NOT NULL DEFAULT 'active',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bom_headers TO authenticated;
GRANT ALL ON public.bom_headers TO service_role;
ALTER TABLE public.bom_headers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own bom" ON public.bom_headers FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER bom_h_updated BEFORE UPDATE ON public.bom_headers FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.bom_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bom_id uuid NOT NULL REFERENCES public.bom_headers(id) ON DELETE CASCADE,
  material text NOT NULL,
  quantity numeric(18,4) NOT NULL DEFAULT 0,
  unit_cost numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bom_lines TO authenticated;
GRANT ALL ON public.bom_lines TO service_role;
ALTER TABLE public.bom_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own boml" ON public.bom_lines FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- POS
CREATE TABLE public.pos_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receipt_no text NOT NULL,
  sale_date timestamptz NOT NULL DEFAULT now(),
  customer text,
  subtotal numeric(18,2) NOT NULL DEFAULT 0,
  tax numeric(18,2) NOT NULL DEFAULT 0,
  total numeric(18,2) NOT NULL DEFAULT 0,
  payment_method text DEFAULT 'cash',
  currency text DEFAULT 'SAR',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_sales TO authenticated;
GRANT ALL ON public.pos_sales TO service_role;
ALTER TABLE public.pos_sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own pos" ON public.pos_sales FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.pos_sale_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sale_id uuid NOT NULL REFERENCES public.pos_sales(id) ON DELETE CASCADE,
  item text NOT NULL,
  qty numeric(18,4) NOT NULL DEFAULT 1,
  unit_price numeric(18,2) NOT NULL DEFAULT 0,
  line_total numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_sale_lines TO authenticated;
GRANT ALL ON public.pos_sale_lines TO service_role;
ALTER TABLE public.pos_sale_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own posl" ON public.pos_sale_lines FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- DOCUMENT REGISTRY
CREATE TABLE public.documents_registry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  doc_no text NOT NULL,
  doc_type text NOT NULL,
  title text NOT NULL,
  party text,
  doc_date date NOT NULL DEFAULT CURRENT_DATE,
  expiry_date date,
  status text NOT NULL DEFAULT 'active',
  tags text,
  file_url text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documents_registry TO authenticated;
GRANT ALL ON public.documents_registry TO service_role;
ALTER TABLE public.documents_registry ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own dreg" ON public.documents_registry FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER dreg_updated BEFORE UPDATE ON public.documents_registry FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();
