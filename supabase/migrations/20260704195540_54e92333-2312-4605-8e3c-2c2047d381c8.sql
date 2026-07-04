
-- =============================================================
-- TIER 1: IPSAS Government Module — Core Schema
-- =============================================================

-- Role enum for gov entity members
DO $$ BEGIN
  CREATE TYPE public.gov_role AS ENUM ('analyst','finance_manager','auditor','ministry_viewer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1) gov_entities: hierarchical government entities
CREATE TABLE public.gov_entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  parent_entity_id uuid REFERENCES public.gov_entities(id) ON DELETE SET NULL,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  entity_type text NOT NULL CHECK (entity_type IN ('ministry','department','agency','fund')),
  country text,
  is_controlling boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gov_entities TO authenticated;
GRANT ALL ON public.gov_entities TO service_role;
ALTER TABLE public.gov_entities ENABLE ROW LEVEL SECURITY;

-- 2) gov_entity_members: link users to entities with roles
CREATE TABLE public.gov_entity_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id uuid NOT NULL REFERENCES public.gov_entities(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.gov_role NOT NULL DEFAULT 'analyst',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (entity_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.gov_entity_members TO authenticated;
GRANT ALL ON public.gov_entity_members TO service_role;
ALTER TABLE public.gov_entity_members ENABLE ROW LEVEL SECURITY;

-- Security definer helpers to avoid recursive RLS
CREATE OR REPLACE FUNCTION public.is_gov_entity_member(_entity_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.gov_entity_members
    WHERE entity_id = _entity_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.gov_entities WHERE id = _entity_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.gov_entity_role(_entity_id uuid)
RETURNS public.gov_role LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(
    (SELECT role FROM public.gov_entity_members
      WHERE entity_id = _entity_id AND user_id = auth.uid() LIMIT 1),
    CASE WHEN EXISTS (
      SELECT 1 FROM public.gov_entities WHERE id = _entity_id AND user_id = auth.uid()
    ) THEN 'finance_manager'::public.gov_role ELSE NULL END
  );
$$;

CREATE OR REPLACE FUNCTION public.can_manage_gov_entity(_entity_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.gov_entity_role(_entity_id) IN ('finance_manager');
$$;

-- Policies: gov_entities
CREATE POLICY "gov_entities read for members or owner" ON public.gov_entities
  FOR SELECT TO authenticated USING (public.is_gov_entity_member(id));
CREATE POLICY "gov_entities owner insert" ON public.gov_entities
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "gov_entities owner update" ON public.gov_entities
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "gov_entities owner delete" ON public.gov_entities
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Policies: gov_entity_members
CREATE POLICY "gov_members read same entity" ON public.gov_entity_members
  FOR SELECT TO authenticated USING (public.is_gov_entity_member(entity_id));
CREATE POLICY "gov_members owner manages" ON public.gov_entity_members
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.gov_entities e WHERE e.id = entity_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.gov_entities e WHERE e.id = entity_id AND e.user_id = auth.uid()));

-- 3) gfs_coa_accounts: shared GFS 2014 chart of accounts
CREATE TABLE public.gfs_coa_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  classification text NOT NULL CHECK (classification IN ('revenue','expense','asset','liability','net_assets')),
  cofog_code text,
  economic_code text,
  parent_code text REFERENCES public.gfs_coa_accounts(code),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gfs_coa_accounts TO authenticated;
GRANT ALL ON public.gfs_coa_accounts TO service_role;
ALTER TABLE public.gfs_coa_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "gfs_coa read all authenticated" ON public.gfs_coa_accounts
  FOR SELECT TO authenticated USING (true);

-- Seed GFS COA with realistic 2-level data per classification
INSERT INTO public.gfs_coa_accounts (code, name_ar, name_en, classification, cofog_code, economic_code, parent_code) VALUES
  -- Revenue
  ('1','الإيرادات','Revenue','revenue',NULL,'1',NULL),
  ('1.1','الإيرادات الضريبية','Tax Revenue','revenue',NULL,'11','1'),
  ('1.1.1','ضرائب على الدخل والأرباح','Taxes on income and profits','revenue',NULL,'111','1.1'),
  ('1.1.2','ضرائب على السلع والخدمات','Taxes on goods and services','revenue',NULL,'114','1.1'),
  ('1.1.3','ضرائب على التجارة الدولية','Taxes on international trade','revenue',NULL,'115','1.1'),
  ('1.2','المنح','Grants','revenue',NULL,'13','1'),
  ('1.2.1','منح من حكومات أجنبية','Grants from foreign governments','revenue',NULL,'131','1.2'),
  ('1.2.2','منح من منظمات دولية','Grants from international organizations','revenue',NULL,'132','1.2'),
  ('1.3','إيرادات أخرى غير تبادلية','Other non-exchange revenue','revenue',NULL,'14','1'),
  ('1.3.1','رسوم وغرامات','Fees and fines','revenue',NULL,'143','1.3'),
  ('1.4','إيرادات تبادلية','Exchange revenue','revenue',NULL,'142','1'),
  ('1.4.1','مبيعات سلع وخدمات','Sales of goods and services','revenue',NULL,'1422','1.4'),
  -- Expense
  ('2','المصروفات','Expense','expense',NULL,'2',NULL),
  ('2.1','تعويضات العاملين','Compensation of employees','expense','01','21','2'),
  ('2.1.1','الأجور والرواتب','Wages and salaries','expense','01','211','2.1'),
  ('2.1.2','مساهمات اجتماعية','Social contributions','expense','01','212','2.1'),
  ('2.2','استخدام سلع وخدمات','Use of goods and services','expense','01','22','2'),
  ('2.2.1','خدمات عامة','General services','expense','01','221','2.2'),
  ('2.3','الفوائد','Interest','expense',NULL,'24','2'),
  ('2.4','الإعانات','Subsidies','expense','04','25','2'),
  ('2.5','المنح المدفوعة','Grants paid','expense',NULL,'26','2'),
  ('2.6','المزايا الاجتماعية','Social benefits','expense','10','27','2'),
  ('2.6.1','معاشات تقاعدية','Pensions','expense','10','2711','2.6'),
  -- Asset
  ('3','الأصول','Assets','asset',NULL,'3',NULL),
  ('3.1','الأصول غير المالية','Non-financial assets','asset',NULL,'31','3'),
  ('3.1.1','الأصول الثابتة','Fixed assets','asset',NULL,'311','3.1'),
  ('3.1.2','المخزونات','Inventories','asset',NULL,'312','3.1'),
  ('3.2','الأصول المالية','Financial assets','asset',NULL,'32','3'),
  ('3.2.1','النقد والودائع','Cash and deposits','asset',NULL,'3202','3.2'),
  ('3.2.2','الذمم المدينة','Receivables','asset',NULL,'3204','3.2'),
  -- Liability
  ('4','الالتزامات','Liabilities','liability',NULL,'4',NULL),
  ('4.1','التزامات محلية','Domestic liabilities','liability',NULL,'41','4'),
  ('4.1.1','قروض محلية','Domestic loans','liability',NULL,'4103','4.1'),
  ('4.1.2','ذمم دائنة','Payables','liability',NULL,'4108','4.1'),
  ('4.2','التزامات خارجية','External liabilities','liability',NULL,'42','4'),
  ('4.2.1','قروض خارجية','External loans','liability',NULL,'4203','4.2'),
  -- Net assets
  ('5','صافي الأصول/حقوق الملكية','Net assets/equity','net_assets',NULL,'5',NULL),
  ('5.1','الاحتياطيات','Reserves','net_assets',NULL,'51','5'),
  ('5.2','الفائض/العجز المتراكم','Accumulated surplus/deficit','net_assets',NULL,'52','5');

-- 4) budget_appropriations
CREATE TABLE public.budget_appropriations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES public.gov_entities(id) ON DELETE CASCADE,
  gfs_account_code text NOT NULL REFERENCES public.gfs_coa_accounts(code),
  fiscal_year text NOT NULL,
  original_budget numeric(18,2) NOT NULL DEFAULT 0,
  revised_budget numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_appropriations TO authenticated;
GRANT ALL ON public.budget_appropriations TO service_role;
ALTER TABLE public.budget_appropriations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "appropriations read by members" ON public.budget_appropriations
  FOR SELECT TO authenticated USING (public.is_gov_entity_member(entity_id));
CREATE POLICY "appropriations manage by finance_manager" ON public.budget_appropriations
  FOR ALL TO authenticated
  USING (public.can_manage_gov_entity(entity_id))
  WITH CHECK (public.can_manage_gov_entity(entity_id));

-- 5) budget_execution
CREATE TABLE public.budget_execution (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  appropriation_id uuid NOT NULL REFERENCES public.budget_appropriations(id) ON DELETE CASCADE,
  period text NOT NULL,
  actual_amount numeric(18,2) NOT NULL DEFAULT 0,
  committed_amount numeric(18,2) NOT NULL DEFAULT 0,
  variance_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.budget_execution TO authenticated;
GRANT ALL ON public.budget_execution TO service_role;
ALTER TABLE public.budget_execution ENABLE ROW LEVEL SECURITY;
CREATE POLICY "execution read by members" ON public.budget_execution
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.budget_appropriations a
      WHERE a.id = appropriation_id AND public.is_gov_entity_member(a.entity_id))
  );
CREATE POLICY "execution manage by finance_manager" ON public.budget_execution
  FOR ALL TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.budget_appropriations a
      WHERE a.id = appropriation_id AND public.can_manage_gov_entity(a.entity_id))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.budget_appropriations a
      WHERE a.id = appropriation_id AND public.can_manage_gov_entity(a.entity_id))
  );

-- 6) ipsas_financial_statements
CREATE TABLE public.ipsas_financial_statements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entity_id uuid NOT NULL REFERENCES public.gov_entities(id) ON DELETE CASCADE,
  statement_type text NOT NULL CHECK (statement_type IN
    ('financial_position','financial_performance','budget_vs_actual','cash_flow','changes_net_assets','consolidated')),
  basis text NOT NULL DEFAULT 'accrual' CHECK (basis IN ('accrual','cash')),
  fiscal_year text NOT NULL,
  period text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_review','approved','published')),
  generated_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ipsas_financial_statements TO authenticated;
GRANT ALL ON public.ipsas_financial_statements TO service_role;
ALTER TABLE public.ipsas_financial_statements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "statements read by members" ON public.ipsas_financial_statements
  FOR SELECT TO authenticated USING (public.is_gov_entity_member(entity_id));
CREATE POLICY "statements manage by finance_manager" ON public.ipsas_financial_statements
  FOR ALL TO authenticated
  USING (public.can_manage_gov_entity(entity_id))
  WITH CHECK (public.can_manage_gov_entity(entity_id));

-- 7) ipsas_statement_lines
CREATE TABLE public.ipsas_statement_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  statement_id uuid NOT NULL REFERENCES public.ipsas_financial_statements(id) ON DELETE CASCADE,
  gfs_account_code text REFERENCES public.gfs_coa_accounts(code),
  line_label_ar text,
  line_label_en text,
  amount numeric(18,2) NOT NULL DEFAULT 0,
  comparative_amount numeric(18,2),
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ipsas_statement_lines TO authenticated;
GRANT ALL ON public.ipsas_statement_lines TO service_role;
ALTER TABLE public.ipsas_statement_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lines read by members" ON public.ipsas_statement_lines
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
      WHERE s.id = statement_id AND public.is_gov_entity_member(s.entity_id))
  );
CREATE POLICY "lines manage by finance_manager" ON public.ipsas_statement_lines
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
    WHERE s.id = statement_id AND public.can_manage_gov_entity(s.entity_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
    WHERE s.id = statement_id AND public.can_manage_gov_entity(s.entity_id)));

-- 8) ipsas_disclosure_notes
CREATE TABLE public.ipsas_disclosure_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  statement_id uuid NOT NULL REFERENCES public.ipsas_financial_statements(id) ON DELETE CASCADE,
  standard_ref text NOT NULL,
  note_title_ar text,
  note_title_en text,
  note_body_ar text,
  note_body_en text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ipsas_disclosure_notes TO authenticated;
GRANT ALL ON public.ipsas_disclosure_notes TO service_role;
ALTER TABLE public.ipsas_disclosure_notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notes read by members" ON public.ipsas_disclosure_notes
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
      WHERE s.id = statement_id AND public.is_gov_entity_member(s.entity_id))
  );
CREATE POLICY "notes manage by finance_manager" ON public.ipsas_disclosure_notes
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
    WHERE s.id = statement_id AND public.can_manage_gov_entity(s.entity_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.ipsas_financial_statements s
    WHERE s.id = statement_id AND public.can_manage_gov_entity(s.entity_id)));

-- Indexes
CREATE INDEX idx_gov_entities_parent ON public.gov_entities(parent_entity_id);
CREATE INDEX idx_gov_members_user ON public.gov_entity_members(user_id);
CREATE INDEX idx_gfs_parent ON public.gfs_coa_accounts(parent_code);
CREATE INDEX idx_gfs_classification ON public.gfs_coa_accounts(classification);
CREATE INDEX idx_appr_entity_year ON public.budget_appropriations(entity_id, fiscal_year);
CREATE INDEX idx_exec_appr ON public.budget_execution(appropriation_id);
CREATE INDEX idx_stmt_entity ON public.ipsas_financial_statements(entity_id, fiscal_year);
CREATE INDEX idx_lines_stmt ON public.ipsas_statement_lines(statement_id);
CREATE INDEX idx_notes_stmt ON public.ipsas_disclosure_notes(statement_id);
