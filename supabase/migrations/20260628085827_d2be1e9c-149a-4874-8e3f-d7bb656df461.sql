
-- ============ REFERENCE TABLES ============

CREATE TABLE public.countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  currency_code text NOT NULL,
  currency_symbol text NOT NULL,
  vat_rate numeric(5,2) DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.countries TO anon, authenticated;
GRANT ALL ON public.countries TO service_role;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "countries readable by all" ON public.countries FOR SELECT USING (true);
CREATE POLICY "admins manage countries" ON public.countries FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

CREATE TABLE public.industries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text,
  description_ar text,
  icon text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.industries TO anon, authenticated;
GRANT ALL ON public.industries TO service_role;
ALTER TABLE public.industries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "industries readable by all" ON public.industries FOR SELECT USING (true);
CREATE POLICY "admins manage industries" ON public.industries FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

CREATE TABLE public.job_levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text,
  description_ar text,
  rank integer NOT NULL DEFAULT 0,
  category text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.job_levels TO anon, authenticated;
GRANT ALL ON public.job_levels TO service_role;
ALTER TABLE public.job_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "job_levels readable by all" ON public.job_levels FOR SELECT USING (true);
CREATE POLICY "admins manage job_levels" ON public.job_levels FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

CREATE TABLE public.virtual_companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  industry_id uuid REFERENCES public.industries(id) ON DELETE SET NULL,
  country_id uuid REFERENCES public.countries(id) ON DELETE SET NULL,
  size text,
  description_en text,
  description_ar text,
  logo text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.virtual_companies TO anon, authenticated;
GRANT ALL ON public.virtual_companies TO service_role;
ALTER TABLE public.virtual_companies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "virtual_companies readable by all" ON public.virtual_companies FOR SELECT USING (true);
CREATE POLICY "admins manage virtual_companies" ON public.virtual_companies FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

-- ============ USER STATE TABLES ============

CREATE TABLE public.user_onboarding (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  country_id uuid REFERENCES public.countries(id),
  industry_id uuid REFERENCES public.industries(id),
  job_level_id uuid REFERENCES public.job_levels(id),
  target_role text,
  current_step integer NOT NULL DEFAULT 1,
  completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_onboarding TO authenticated;
GRANT ALL ON public.user_onboarding TO service_role;
ALTER TABLE public.user_onboarding ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own onboarding" ON public.user_onboarding FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all onboarding" ON public.user_onboarding FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_user_onboarding_updated BEFORE UPDATE ON public.user_onboarding
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.cv_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text,
  raw_text text,
  summary text,
  skills jsonb DEFAULT '[]'::jsonb,
  years_experience numeric(4,1),
  fields jsonb DEFAULT '[]'::jsonb,
  recommended_level text,
  ai_score integer,
  ai_feedback text,
  language text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cv_analyses_user_idx ON public.cv_analyses(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cv_analyses TO authenticated;
GRANT ALL ON public.cv_analyses TO service_role;
ALTER TABLE public.cv_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own cv" ON public.cv_analyses FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all cv" ON public.cv_analyses FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'admin'));

CREATE TABLE public.points_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  delta integer NOT NULL,
  reason text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX points_ledger_user_idx ON public.points_ledger(user_id, created_at DESC);
GRANT SELECT, INSERT ON public.points_ledger TO authenticated;
GRANT ALL ON public.points_ledger TO service_role;
ALTER TABLE public.points_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users view own points" ON public.points_ledger FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "users insert own points" ON public.points_ledger FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins view all points" ON public.points_ledger FOR SELECT TO authenticated
  USING (has_role(auth.uid(),'admin'));

-- ============ SEED DATA ============

INSERT INTO public.countries (code, name_en, name_ar, currency_code, currency_symbol, vat_rate) VALUES
  ('EG','Egypt','مصر','EGP','ج.م',14),
  ('SA','Saudi Arabia','المملكة العربية السعودية','SAR','﷼',15),
  ('AE','United Arab Emirates','الإمارات العربية المتحدة','AED','د.إ',5),
  ('JO','Jordan','الأردن','JOD','د.أ',16),
  ('KW','Kuwait','الكويت','KWD','د.ك',0),
  ('QA','Qatar','قطر','QAR','﷼',0);

INSERT INTO public.industries (slug, name_en, name_ar, description_en, description_ar, icon) VALUES
  ('manufacturing','Manufacturing','الصناعة','Production, BOM, cost accounting','الإنتاج، قائمة المواد، محاسبة التكاليف','Factory'),
  ('real-estate','Real Estate','العقارات','Rentals, sales, project accounting','تأجير، بيع، محاسبة مشاريع','Building'),
  ('contracting','Contracting','المقاولات','Long-term contracts, WIP, retentions','عقود طويلة، أعمال تحت التنفيذ، محتجزات','HardHat'),
  ('trading','General Trading','التجارة العامة','Buy/sell, inventory turnover','بيع وشراء، دوران مخزون','ShoppingCart'),
  ('retail','Retail','التجزئة','POS, store ops, inventory','نقاط بيع، عمليات المتجر','Store'),
  ('restaurants','Restaurants','المطاعم','Recipes, food cost, POS','وصفات، تكلفة طعام، نقاط بيع','UtensilsCrossed'),
  ('education','Schools & Education','المدارس والتعليم','Tuition, fees, scholarships','رسوم، منح، اعتمادات','GraduationCap'),
  ('healthcare','Healthcare','الرعاية الصحية','Patients, claims, insurance','مرضى، مطالبات، تأمين','Stethoscope'),
  ('services','Professional Services','الخدمات المهنية','Time tracking, billing','تتبع الوقت، الفوترة','Briefcase'),
  ('technology','Technology & SaaS','التقنية والبرمجيات','Subscriptions, deferred revenue','اشتراكات، إيرادات مؤجلة','Cpu'),
  ('logistics','Logistics & Transport','اللوجستيات والنقل','Fleet, fuel, shipments','أسطول، وقود، شحنات','Truck'),
  ('government','Government & Public Sector','القطاع الحكومي','IPSAS, budgets, commitments','إيبساس، موازنات، ارتباطات','Landmark');

INSERT INTO public.job_levels (slug, name_en, name_ar, description_en, description_ar, rank, category) VALUES
  ('non-accountants','Accounting for Non-Accountants','محاسبة لغير المحاسبين','Finance basics for non-finance roles','أساسيات مالية لغير الماليين',1,'foundation'),
  ('fresh-graduate','Fresh Graduate','خريج جديد','New grads entering finance','خريج جديد يدخل المجال',2,'entry'),
  ('accounting-basics','Accounting Basics','مبادئ المحاسبة','Core bookkeeping & cycle','مسك دفاتر ودورة محاسبية',3,'entry'),
  ('assistant-accountant','Assistant Accountant','مساعد محاسب','Support daily entries','يساعد في القيود اليومية',4,'entry'),
  ('accountant','Accountant','محاسب','Standalone accountant','محاسب مستقل',5,'mid'),
  ('senior-accountant','Senior Accountant','محاسب أول','Senior accounting work','عمل محاسبي متقدم',6,'mid'),
  ('ar-accountant','AR & Collections Accountant','محاسب عملاء وتحصيل','Receivables management','إدارة المدينين',6,'specialist'),
  ('ap-accountant','AP Accountant','محاسب موردين','Payables management','إدارة الموردين',6,'specialist'),
  ('sales-accountant','Sales Accountant','محاسب مبيعات','Sales cycle accounting','محاسبة دورة المبيعات',6,'specialist'),
  ('inventory-accountant','Inventory & Warehouse Accountant','محاسب مخازن','Stock valuation & control','تقييم وضبط المخزون',6,'specialist'),
  ('purchasing-accountant','Purchasing Accountant','محاسب مشتريات','Procurement cycle','دورة المشتريات',6,'specialist'),
  ('chief-accountant-asst','Assistant Chief Accountant','مساعد رئيس حسابات','Supports chief accountant','يساعد رئيس الحسابات',7,'senior'),
  ('chief-accountant','Chief Accountant','رئيس حسابات','Leads accounting team','يقود فريق المحاسبة',8,'senior'),
  ('finance-manager-asst','Assistant Finance Manager','مساعد مدير مالي','Supports finance manager','يساعد المدير المالي',9,'management'),
  ('finance-manager','Finance Manager','مدير مالي','Heads finance function','يرأس الإدارة المالية',10,'management'),
  ('group-finance-manager','Group Finance Manager','مدير مالي مجموعة','Multi-entity finance lead','مدير مالي لمجموعة شركات',11,'executive');

INSERT INTO public.virtual_companies (slug, name_en, name_ar, industry_id, country_id, size, description_en, description_ar)
SELECT
  v.slug, v.name_en, v.name_ar,
  (SELECT id FROM public.industries WHERE slug = v.ind),
  (SELECT id FROM public.countries WHERE code = v.cc),
  v.size, v.desc_en, v.desc_ar
FROM (VALUES
  ('nile-steel','Nile Steel Industries','شركة النيل للصناعات الحديدية','manufacturing','EG','large','Steel manufacturing, multi-plant','تصنيع الحديد، عدة مصانع'),
  ('riyadh-construct','Riyadh Construction Co.','شركة الرياض للمقاولات','contracting','SA','large','Mega projects contractor','مقاول مشاريع كبرى'),
  ('emirates-properties','Emirates Properties','إمارات العقارية','real-estate','AE','large','Rentals & sales portfolio','محفظة تأجير ومبيعات'),
  ('cairo-trading','Cairo General Trading','القاهرة للتجارة العامة','trading','EG','medium','Import/export wholesaler','استيراد وتصدير بالجملة'),
  ('jeddah-mart','Jeddah Mart Retail','جدة مارت للتجزئة','retail','SA','medium','Retail chain across KSA','سلسلة تجزئة في السعودية'),
  ('shawarma-house','Shawarma House Group','مجموعة بيت الشاورما','restaurants','EG','medium','Restaurant chain, 25 branches','سلسلة مطاعم، 25 فرع'),
  ('future-schools','Future Schools','مدارس المستقبل','education','SA','medium','K-12 private schools','مدارس خاصة K-12'),
  ('alnoor-hospital','Al-Noor Hospital','مستشفى النور','healthcare','AE','large','Multi-specialty hospital','مستشفى متعدد التخصصات'),
  ('apex-consulting','Apex Consulting','أبكس للاستشارات','services','JO','small','Management consulting firm','شركة استشارات إدارية'),
  ('cloudkit-sa','CloudKit SaaS','كلاود كيت','technology','SA','medium','B2B SaaS platform','منصة SaaS للشركات'),
  ('swift-logistics','Swift Logistics','سويفت للوجستيات','logistics','AE','large','Regional freight & shipping','شحن إقليمي'),
  ('alkhaleej-textiles','Al-Khaleej Textiles','الخليج للنسيج','manufacturing','SA','medium','Textile manufacturer','مصنع نسيج'),
  ('palm-real-estate','Palm Real Estate','النخيل العقارية','real-estate','AE','medium','Premium developer','مطور فاخر'),
  ('kuwait-foods','Kuwait Foods Co.','الكويت للمواد الغذائية','trading','KW','medium','Food distributor','موزع مواد غذائية'),
  ('doha-build','Doha Build Contracting','الدوحة للبناء','contracting','QA','large','Infrastructure contractor','مقاول بنية تحتية'),
  ('petra-trading','Petra Trading House','بيت البتراء للتجارة','trading','JO','small','SME wholesale','جملة متوسطة'),
  ('jordan-pharma','Jordan Pharma','الأردن الدوائية','manufacturing','JO','medium','Pharmaceutical maker','صانع أدوية'),
  ('ksa-edutech','KSA EduTech','تعليم تك السعودية','technology','SA','small','EdTech startup','شركة تعليم ناشئة'),
  ('alfanar-restaurants','Al-Fanar Restaurants','مطاعم الفنار','restaurants','SA','medium','Casual dining chain','سلسلة مطاعم خفيفة'),
  ('uae-clinics','UAE Clinics Network','شبكة عيادات الإمارات','healthcare','AE','medium','Polyclinic network','شبكة عيادات'),
  ('cairo-academy','Cairo Tech Academy','أكاديمية القاهرة التقنية','education','EG','small','Vocational training center','مركز تدريب مهني'),
  ('alsalam-services','Al-Salam Services','السلام للخدمات','services','EG','small','Outsourcing services','خدمات إسناد'),
  ('gulf-ministry','Ministry of Finance Sim','محاكاة وزارة المالية','government','SA','large','Government entity simulation','محاكاة جهة حكومية'),
  ('city-municipality','City Municipality Sim','محاكاة بلدية','government','AE','large','Municipal accounting','محاسبة بلدية')
) AS v(slug, name_en, name_ar, ind, cc, size, desc_en, desc_ar);
