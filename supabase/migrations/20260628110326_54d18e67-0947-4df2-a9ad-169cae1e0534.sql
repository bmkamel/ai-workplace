
-- Extend virtual_companies
ALTER TABLE public.virtual_companies
  ADD COLUMN IF NOT EXISTS framework TEXT NOT NULL DEFAULT 'IFRS',
  ADD COLUMN IF NOT EXISTS fiscal_year_start TEXT NOT NULL DEFAULT '01-01',
  ADD COLUMN IF NOT EXISTS currency TEXT NOT NULL DEFAULT 'SAR',
  ADD COLUMN IF NOT EXISTS working_days TEXT[] NOT NULL DEFAULT ARRAY['Sun','Mon','Tue','Wed','Thu'],
  ADD COLUMN IF NOT EXISTS working_hours JSONB NOT NULL DEFAULT '{"start":"09:00","end":"17:00"}'::jsonb,
  ADD COLUMN IF NOT EXISTS branding JSONB NOT NULL DEFAULT '{"primary":"#D4AF37","secondary":"#07182f","slogan":""}'::jsonb,
  ADD COLUMN IF NOT EXISTS policies JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS org_chart JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

DROP TRIGGER IF EXISTS tg_vcomp_upd ON public.virtual_companies;
CREATE TRIGGER tg_vcomp_upd BEFORE UPDATE ON public.virtual_companies FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Departments
CREATE TABLE public.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
  code TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  manager_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read departments" ON public.departments FOR SELECT USING (true);
CREATE POLICY "admin write departments" ON public.departments FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_dept_upd BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Cost Centers
CREATE TABLE public.cost_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  budget NUMERIC(14,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cost_centers TO authenticated;
GRANT ALL ON public.cost_centers TO service_role;
ALTER TABLE public.cost_centers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read cc" ON public.cost_centers FOR SELECT USING (true);
CREATE POLICY "admin write cc" ON public.cost_centers FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_cc_upd BEFORE UPDATE ON public.cost_centers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Business Units
CREATE TABLE public.business_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.business_units TO authenticated;
GRANT ALL ON public.business_units TO service_role;
ALTER TABLE public.business_units ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read bu" ON public.business_units FOR SELECT USING (true);
CREATE POLICY "admin write bu" ON public.business_units FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_bu_upd BEFORE UPDATE ON public.business_units FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Public Holidays
CREATE TABLE public.public_holidays (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  holiday_date DATE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.public_holidays TO authenticated;
GRANT ALL ON public.public_holidays TO service_role;
ALTER TABLE public.public_holidays ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read ph" ON public.public_holidays FOR SELECT USING (true);
CREATE POLICY "admin write ph" ON public.public_holidays FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Job Grades
CREATE TABLE public.job_grades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  level INT NOT NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  min_salary NUMERIC(14,2) NOT NULL DEFAULT 0,
  max_salary NUMERIC(14,2) NOT NULL DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.job_grades TO authenticated;
GRANT ALL ON public.job_grades TO service_role;
ALTER TABLE public.job_grades ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read jg" ON public.job_grades FOR SELECT USING (true);
CREATE POLICY "admin write jg" ON public.job_grades FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_jg_upd BEFORE UPDATE ON public.job_grades FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Competencies (master list)
CREATE TABLE public.competencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.competencies TO authenticated;
GRANT ALL ON public.competencies TO service_role;
ALTER TABLE public.competencies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read comp" ON public.competencies FOR SELECT USING (true);
CREATE POLICY "admin write comp" ON public.competencies FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Job Competency Requirements (linked to job_levels)
CREATE TABLE public.job_competency_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_level_id UUID NOT NULL REFERENCES public.job_levels(id) ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES public.competencies(id) ON DELETE CASCADE,
  required_level INT NOT NULL DEFAULT 3 CHECK (required_level BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(job_level_id, competency_id)
);
GRANT SELECT ON public.job_competency_requirements TO authenticated;
GRANT ALL ON public.job_competency_requirements TO service_role;
ALTER TABLE public.job_competency_requirements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read jcr" ON public.job_competency_requirements FOR SELECT USING (true);
CREATE POLICY "admin write jcr" ON public.job_competency_requirements FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- User Career History
CREATE TABLE public.user_career_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  company_id UUID REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  job_level_id UUID REFERENCES public.job_levels(id) ON DELETE SET NULL,
  grade_id UUID REFERENCES public.job_grades(id) ON DELETE SET NULL,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  performance_score NUMERIC(5,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_career_history TO authenticated;
GRANT ALL ON public.user_career_history TO service_role;
ALTER TABLE public.user_career_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own career" ON public.user_career_history FOR SELECT USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own career write" ON public.user_career_history FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- User Competency Scores (live profile)
CREATE TABLE public.user_competency_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  competency_id UUID NOT NULL REFERENCES public.competencies(id) ON DELETE CASCADE,
  current_level INT NOT NULL DEFAULT 1 CHECK (current_level BETWEEN 1 AND 5),
  evidence_count INT NOT NULL DEFAULT 0,
  accuracy_score NUMERIC(5,2) NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, competency_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_competency_scores TO authenticated;
GRANT ALL ON public.user_competency_scores TO service_role;
ALTER TABLE public.user_competency_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own scores" ON public.user_competency_scores FOR SELECT USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own scores write" ON public.user_competency_scores FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Seed competencies
INSERT INTO public.competencies (code, name_en, name_ar, category) VALUES
('TECH_EXCEL','Microsoft Excel','مايكروسوفت إكسل','technical'),
('TECH_PBI','Power BI','باور بي آي','technical'),
('TECH_WORD','Microsoft Word','مايكروسوفت وورد','technical'),
('TECH_PPT','PowerPoint','باوربوينت','technical'),
('ERP_SAP','SAP S/4HANA','ساب','erp'),
('ERP_ORACLE','Oracle Fusion','أوراكل فيوجن','erp'),
('ERP_DYN365','Dynamics 365','دايناميكس 365','erp'),
('ERP_ODOO','Odoo','أودو','erp'),
('ACC_JOURNAL','Journal Entries','قيود اليومية','accounting'),
('ACC_AR','Accounts Receivable','الذمم المدينة','accounting'),
('ACC_AP','Accounts Payable','الذمم الدائنة','accounting'),
('ACC_RECON','Bank Reconciliation','تسوية البنوك','accounting'),
('ACC_CLOSE','Month-End Closing','الإقفال الشهري','accounting'),
('ACC_IFRS','IFRS Standards','معايير IFRS','accounting'),
('ACC_IPSAS','IPSAS Standards','معايير IPSAS','accounting'),
('ACC_TAX','Taxation (VAT/CIT)','الضرائب','accounting'),
('ACC_AUDIT','Audit & Internal Control','التدقيق','accounting'),
('ACC_BUDGET','Budgeting & FP&A','الموازنات','accounting'),
('COMM_EMAIL','Professional Email','البريد المهني','communication'),
('COMM_REPORT','Report Writing','كتابة التقارير','communication'),
('COMM_MEETING','Meeting Skills','مهارات الاجتماعات','communication'),
('COMM_NEG','Negotiation','التفاوض','communication'),
('BEHV_PUNCT','Punctuality','الالتزام بالوقت','behavior'),
('BEHV_TEAM','Teamwork','العمل الجماعي','behavior'),
('BEHV_INIT','Initiative','المبادرة','behavior')
ON CONFLICT (code) DO NOTHING;

-- Seed standard job grades (global, company_id null)
INSERT INTO public.job_grades (company_id, level, title_en, title_ar, min_salary, max_salary) VALUES
(NULL, 1, 'Trainee','متدرب', 3000, 5000),
(NULL, 2, 'Junior','محاسب مبتدئ', 5000, 8000),
(NULL, 3, 'Accountant','محاسب', 8000, 12000),
(NULL, 4, 'Senior Accountant','محاسب أول', 12000, 18000),
(NULL, 5, 'Team Lead','رئيس فريق', 18000, 25000),
(NULL, 6, 'Manager','مدير', 25000, 40000),
(NULL, 7, 'Senior Manager','مدير أول', 40000, 60000),
(NULL, 8, 'Director','مدير عام', 60000, 90000),
(NULL, 9, 'CFO','المدير المالي', 90000, 150000)
ON CONFLICT DO NOTHING;
