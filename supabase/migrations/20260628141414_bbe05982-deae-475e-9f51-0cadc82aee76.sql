
CREATE TABLE public.currencies (
  code text PRIMARY KEY,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  symbol text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.currencies TO anon, authenticated;
GRANT ALL ON public.currencies TO service_role;
ALTER TABLE public.currencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "currencies_read_all" ON public.currencies FOR SELECT USING (true);
CREATE POLICY "currencies_admin_write" ON public.currencies FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.currencies(code,name_en,name_ar,symbol) VALUES
  ('SAR','Saudi Riyal','ريال سعودي','﷼'),
  ('USD','US Dollar','دولار أمريكي','$'),
  ('EUR','Euro','يورو','€'),
  ('AED','UAE Dirham','درهم إماراتي','د.إ'),
  ('EGP','Egyptian Pound','جنيه مصري','ج.م'),
  ('KWD','Kuwaiti Dinar','دينار كويتي','د.ك'),
  ('QAR','Qatari Riyal','ريال قطري','ر.ق'),
  ('GBP','British Pound','جنيه إسترليني','£'),
  ('JOD','Jordanian Dinar','دينار أردني','د.أ'),
  ('OMR','Omani Rial','ريال عماني','ر.ع');

CREATE TABLE public.exchange_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  base_currency text NOT NULL REFERENCES public.currencies(code),
  quote_currency text NOT NULL REFERENCES public.currencies(code),
  rate numeric(18,8) NOT NULL CHECK (rate > 0),
  rate_date date NOT NULL DEFAULT CURRENT_DATE,
  source text DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (base_currency, quote_currency, rate_date)
);
GRANT SELECT, INSERT ON public.exchange_rates TO authenticated;
GRANT ALL ON public.exchange_rates TO service_role;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rates_read_auth" ON public.exchange_rates FOR SELECT TO authenticated USING (true);
CREATE POLICY "rates_admin_write" ON public.exchange_rates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.ai_gateway_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  agent_code text,
  provider text NOT NULL,
  model text NOT NULL,
  operation text DEFAULT 'chat',
  latency_ms integer,
  prompt_tokens integer,
  completion_tokens integer,
  total_tokens integer,
  cost_credits numeric(12,4) DEFAULT 0,
  status text DEFAULT 'success',
  error_message text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.ai_gateway_logs TO authenticated;
GRANT ALL ON public.ai_gateway_logs TO service_role;
ALTER TABLE public.ai_gateway_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai_logs_own_read" ON public.ai_gateway_logs FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "ai_logs_insert" ON public.ai_gateway_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE INDEX idx_ai_logs_user_created ON public.ai_gateway_logs(user_id, created_at DESC);

CREATE TABLE public.permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  category text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.permissions TO authenticated;
GRANT ALL ON public.permissions TO service_role;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perms_read_auth" ON public.permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "perms_admin_write" ON public.permissions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.role_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role app_role NOT NULL,
  permission_id uuid NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (role, permission_id)
);
GRANT SELECT ON public.role_permissions TO authenticated;
GRANT ALL ON public.role_permissions TO service_role;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rp_read_auth" ON public.role_permissions FOR SELECT TO authenticated USING (true);
CREATE POLICY "rp_admin_write" ON public.role_permissions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.permissions(code,name_en,name_ar,category) VALUES
  ('erp.read','View ERP','عرض النظام المحاسبي','ERP'),
  ('erp.post','Post Journal Entries','ترحيل القيود','ERP'),
  ('sales.manage','Manage Sales','إدارة المبيعات','Sales'),
  ('procurement.manage','Manage Procurement','إدارة المشتريات','Procurement'),
  ('payroll.run','Run Payroll','تشغيل الرواتب','Payroll'),
  ('reports.financial','View Financial Reports','عرض التقارير المالية','Reports'),
  ('admin.users','Manage Users','إدارة المستخدمين','Admin'),
  ('admin.ai','Manage AI','إدارة الذكاء الاصطناعي','Admin'),
  ('approvals.approve','Approve Requests','اعتماد الطلبات','Workflow'),
  ('audit.view','View Audit Logs','عرض سجل التدقيق','Admin');

CREATE TABLE public.approval_matrix (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module text NOT NULL,
  min_amount numeric(18,2) NOT NULL DEFAULT 0,
  max_amount numeric(18,2),
  approval_level integer NOT NULL DEFAULT 1,
  approver_role app_role NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.approval_matrix TO authenticated;
GRANT ALL ON public.approval_matrix TO service_role;
ALTER TABLE public.approval_matrix ENABLE ROW LEVEL SECURITY;
CREATE POLICY "am_read_auth" ON public.approval_matrix FOR SELECT TO authenticated USING (true);
CREATE POLICY "am_admin_write" ON public.approval_matrix FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.approval_matrix(module,min_amount,max_amount,approval_level,approver_role) VALUES
  ('procurement',0,5000,1,'accountant'),
  ('procurement',5000,50000,2,'admin'),
  ('procurement',50000,NULL,3,'admin'),
  ('payroll',0,NULL,1,'admin'),
  ('sales_discount',0,1000,1,'accountant'),
  ('sales_discount',1000,NULL,2,'admin');

CREATE TABLE public.knowledge_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL,
  category text DEFAULT 'general',
  tags text[] DEFAULT '{}',
  source_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.knowledge_documents TO authenticated;
GRANT ALL ON public.knowledge_documents TO service_role;
ALTER TABLE public.knowledge_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "kb_own" ON public.knowledge_documents FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
