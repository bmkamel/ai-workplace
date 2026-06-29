
CREATE TABLE IF NOT EXISTS public.ai_manager_memory (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  agent_role TEXT NOT NULL,
  memory_type TEXT NOT NULL DEFAULT 'note',
  content TEXT NOT NULL,
  importance INT NOT NULL DEFAULT 1,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_manager_memory_user_role_idx ON public.ai_manager_memory(user_id, agent_role, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_manager_memory TO authenticated;
GRANT ALL ON public.ai_manager_memory TO service_role;
ALTER TABLE public.ai_manager_memory ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own memory select" ON public.ai_manager_memory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "own memory insert" ON public.ai_manager_memory FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own memory delete" ON public.ai_manager_memory FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.industry_coa_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  industry_code TEXT NOT NULL,
  industry_name_en TEXT NOT NULL,
  industry_name_ar TEXT NOT NULL,
  account_code TEXT NOT NULL,
  account_name_en TEXT NOT NULL,
  account_name_ar TEXT NOT NULL,
  account_type TEXT NOT NULL,
  ifrs_reference TEXT,
  ipsas_reference TEXT,
  notes TEXT,
  UNIQUE(industry_code, account_code)
);
GRANT SELECT ON public.industry_coa_templates TO authenticated, anon;
GRANT ALL ON public.industry_coa_templates TO service_role;
ALTER TABLE public.industry_coa_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read industry coa" ON public.industry_coa_templates FOR SELECT USING (true);

INSERT INTO public.industry_coa_templates (industry_code, industry_name_en, industry_name_ar, account_code, account_name_en, account_name_ar, account_type, ifrs_reference, ipsas_reference) VALUES
('MFG','Manufacturing','صناعة','1410','Raw Materials Inventory','مخزون مواد خام','asset','IAS 2',NULL),
('MFG','Manufacturing','صناعة','1420','Work-in-Process','إنتاج تحت التشغيل','asset','IAS 2',NULL),
('MFG','Manufacturing','صناعة','1430','Finished Goods','بضاعة تامة الصنع','asset','IAS 2',NULL),
('MFG','Manufacturing','صناعة','5100','Direct Materials Cost','تكلفة مواد مباشرة','expense','IAS 2',NULL),
('MFG','Manufacturing','صناعة','5200','Direct Labor','أجور مباشرة','expense','IAS 19',NULL),
('MFG','Manufacturing','صناعة','5300','Manufacturing Overhead','تكاليف صناعية غير مباشرة','expense','IAS 2',NULL),
('RET','Retail','تجارة تجزئة','1450','Merchandise Inventory','مخزون بضاعة','asset','IAS 2',NULL),
('RET','Retail','تجارة تجزئة','4100','Sales Revenue','إيرادات مبيعات','revenue','IFRS 15',NULL),
('RET','Retail','تجارة تجزئة','5050','Cost of Goods Sold','تكلفة البضاعة المباعة','expense','IAS 2',NULL),
('CON','Construction','مقاولات','1460','Contract Work-in-Progress','أعمال عقود تحت التنفيذ','asset','IFRS 15',NULL),
('CON','Construction','مقاولات','4150','Contract Revenue','إيرادات عقود','revenue','IFRS 15',NULL),
('CON','Construction','مقاولات','2150','Contract Liabilities','التزامات عقود','liability','IFRS 15',NULL),
('GOV','Government','حكومي','4200','Tax Revenue','إيرادات ضريبية','revenue',NULL,'IPSAS 23'),
('GOV','Government','حكومي','4210','Grants & Transfers','منح وتحويلات','revenue',NULL,'IPSAS 23'),
('GOV','Government','حكومي','5400','Public Service Expenses','مصروفات خدمات عامة','expense',NULL,'IPSAS 1'),
('SVC','Services','خدمات','4300','Service Revenue','إيرادات خدمات','revenue','IFRS 15',NULL),
('SVC','Services','خدمات','5500','Professional Fees','أتعاب مهنية','expense','IAS 1',NULL),
('NPO','Non-Profit','منظمات غير ربحية','4400','Donations Revenue','إيرادات تبرعات','revenue',NULL,'IPSAS 23'),
('NPO','Non-Profit','منظمات غير ربحية','5600','Program Expenses','مصروفات البرامج','expense',NULL,'IPSAS 1')
ON CONFLICT (industry_code, account_code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.standards_config (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  standard_code TEXT NOT NULL UNIQUE,
  standard_name_en TEXT NOT NULL,
  standard_name_ar TEXT NOT NULL,
  framework TEXT NOT NULL,
  rule_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.standards_config TO authenticated, anon;
GRANT ALL ON public.standards_config TO service_role;
ALTER TABLE public.standards_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read standards" ON public.standards_config FOR SELECT USING (true);
CREATE POLICY "admin manage standards" ON public.standards_config FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin'))
  WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.standards_config (standard_code, standard_name_en, standard_name_ar, framework, rule_json) VALUES
('IFRS-15','IFRS 15 Revenue from Contracts','الإيراد من العقود','IFRS','{"recognize":"performance_obligation","disclose_disaggregation":true}'),
('IAS-2','IAS 2 Inventories','المخزون','IFRS','{"measure":"lower_of_cost_or_NRV","methods":["FIFO","Weighted Average"]}'),
('IAS-16','IAS 16 Property, Plant & Equipment','الأصول الثابتة','IFRS','{"depreciation_methods":["SL","DDB","UOP"],"componentization":true}'),
('IAS-36','IAS 36 Impairment','اضمحلال الأصول','IFRS','{"test":"recoverable_amount<carrying_amount"}'),
('IFRS-9','IFRS 9 Financial Instruments','الأدوات المالية','IFRS','{"ecl_model":"3_stage"}'),
('IPSAS-1','IPSAS 1 Presentation','عرض القوائم المالية الحكومية','IPSAS','{"requires":"statement_of_financial_position"}'),
('IPSAS-23','IPSAS 23 Revenue from Non-Exchange','الإيرادات غير التبادلية','IPSAS','{"recognize_on":"controlled_resource"}')
ON CONFLICT (standard_code) DO NOTHING;
