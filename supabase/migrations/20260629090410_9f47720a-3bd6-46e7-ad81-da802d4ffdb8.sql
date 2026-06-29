
-- Industry-linked journal entry templates + academy↔industry linkage
CREATE TABLE public.industry_je_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  industry_code text NOT NULL,
  template_code text NOT NULL,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  scenario_en text,
  scenario_ar text,
  framework text NOT NULL DEFAULT 'IFRS',
  standard_ref text,
  lines jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (industry_code, template_code)
);

GRANT SELECT ON public.industry_je_templates TO anon, authenticated;
GRANT ALL    ON public.industry_je_templates TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.industry_je_templates TO authenticated;
ALTER TABLE public.industry_je_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read je templates"
  ON public.industry_je_templates FOR SELECT USING (true);
CREATE POLICY "admin write je templates"
  ON public.industry_je_templates FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER trg_je_tpl_upd BEFORE UPDATE ON public.industry_je_templates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


CREATE TABLE public.training_industry_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_slug text NOT NULL,
  industry_code text NOT NULL,
  priority int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (academy_slug, industry_code)
);

GRANT SELECT ON public.training_industry_links TO anon, authenticated;
GRANT ALL    ON public.training_industry_links TO service_role;
GRANT INSERT, UPDATE, DELETE ON public.training_industry_links TO authenticated;
ALTER TABLE public.training_industry_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read tr links"
  ON public.training_industry_links FOR SELECT USING (true);
CREATE POLICY "admin write tr links"
  ON public.training_industry_links FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));


-- Seed: starter journal templates per industry (lines reference account_codes
-- defined in industry_coa_templates for that industry, plus generic codes).
INSERT INTO public.industry_je_templates (industry_code, template_code, name_en, name_ar, scenario_en, scenario_ar, framework, standard_ref, lines) VALUES
('MFG','RM_PURCHASE','Raw material purchase on credit','شراء مواد خام بالأجل',
 'Receive raw materials worth 10,000 from a supplier on 30-day credit terms.',
 'استلام مواد خام بقيمة 10,000 من مورد بشروط 30 يومًا.',
 'IFRS','IAS 2',
 '[
   {"account_code":"1410","side":"debit","amount":10000,"memo_en":"Raw materials inventory","memo_ar":"مخزون مواد خام"},
   {"account_code":"2110","side":"credit","amount":10000,"memo_en":"Accounts payable","memo_ar":"موردون"}
 ]'::jsonb),
('MFG','WIP_TO_FG','Transfer WIP to finished goods','تحويل تحت التشغيل لتام',
 'Production batch completed: move 8,000 of WIP into finished goods.',
 'انتهاء أمر إنتاج: نقل 8,000 من تحت التشغيل إلى الإنتاج التام.',
 'IFRS','IAS 2',
 '[
   {"account_code":"1430","side":"debit","amount":8000,"memo_en":"Finished goods","memo_ar":"مخزون تام"},
   {"account_code":"1420","side":"credit","amount":8000,"memo_en":"Work in process","memo_ar":"تحت التشغيل"}
 ]'::jsonb),
('RET','POS_SALE_VAT','POS cash sale with VAT 15%','بيع نقدي بنقطة بيع مع ضريبة 15%',
 'Cash sale of 1,150 (1,000 + 150 VAT) — recognize revenue, output VAT and cash.',
 'بيع نقدي بقيمة 1,150 (1,000 + 150 ضريبة) — إثبات الإيراد وضريبة المخرجات والنقدية.',
 'IFRS','IFRS 15',
 '[
   {"account_code":"1110","side":"debit","amount":1150,"memo_en":"Cash","memo_ar":"النقدية"},
   {"account_code":"4100","side":"credit","amount":1000,"memo_en":"Sales revenue","memo_ar":"إيرادات المبيعات"},
   {"account_code":"2310","side":"credit","amount":150,"memo_en":"Output VAT payable","memo_ar":"ضريبة قيمة مضافة مستحقة"}
 ]'::jsonb),
('CON','PROGRESS_BILL','Construction progress billing','مستخلص مرحلي للمقاولات',
 'Issue progress billing of 50,000 — recognize revenue over time (input method).',
 'إصدار مستخلص جاري 50,000 — إثبات الإيراد على مدار العقد (طريقة المدخلات).',
 'IFRS','IFRS 15',
 '[
   {"account_code":"1210","side":"debit","amount":50000,"memo_en":"Contract receivable","memo_ar":"عملاء عقود"},
   {"account_code":"4200","side":"credit","amount":50000,"memo_en":"Contract revenue","memo_ar":"إيرادات عقود إنشاء"}
 ]'::jsonb),
('SVC','SERVICE_REVENUE','Service revenue invoice','فاتورة إيراد خدمات',
 'Issue an invoice for 5,000 of consulting services completed.',
 'إصدار فاتورة خدمات استشارية مكتملة بقيمة 5,000.',
 'IFRS','IFRS 15',
 '[
   {"account_code":"1200","side":"debit","amount":5000,"memo_en":"Trade receivables","memo_ar":"عملاء"},
   {"account_code":"4000","side":"credit","amount":5000,"memo_en":"Service revenue","memo_ar":"إيراد خدمات"}
 ]'::jsonb),
('GOV','BUDGET_APPROP','Budget appropriation','اعتماد موازنة',
 'Record annual budget appropriation of 1,000,000 for a government unit.',
 'إثبات اعتماد الموازنة السنوية بقيمة 1,000,000 لجهة حكومية.',
 'IPSAS','IPSAS 24',
 '[
   {"account_code":"8100","side":"debit","amount":1000000,"memo_en":"Appropriations","memo_ar":"اعتمادات الموازنة"},
   {"account_code":"3110","side":"credit","amount":1000000,"memo_en":"Budgetary fund balance","memo_ar":"رصيد الموازنة"}
 ]'::jsonb),
('GOV','TAX_REVENUE','Non-exchange tax revenue','إيراد ضريبي (لا تبادل)',
 'Collect 200,000 of non-exchange tax revenue.',
 'تحصيل إيراد ضريبي (لا تبادل) بقيمة 200,000.',
 'IPSAS','IPSAS 23',
 '[
   {"account_code":"1110","side":"debit","amount":200000,"memo_en":"Cash","memo_ar":"النقدية"},
   {"account_code":"4700","side":"credit","amount":200000,"memo_en":"Tax revenue","memo_ar":"إيراد ضريبي"}
 ]'::jsonb),
('NPO','GRANT_RECEIVED','Restricted grant received','منحة مقيّدة',
 'Receive a restricted grant of 30,000 — recognize deferred income until conditions met.',
 'استلام منحة مقيدة بقيمة 30,000 — إثبات إيراد مؤجل حتى استيفاء الشروط.',
 'IPSAS','IPSAS 23',
 '[
   {"account_code":"1110","side":"debit","amount":30000,"memo_en":"Cash","memo_ar":"النقدية"},
   {"account_code":"2400","side":"credit","amount":30000,"memo_en":"Deferred grant income","memo_ar":"إيراد منح مؤجل"}
 ]'::jsonb);


-- Default academy ↔ industry links
INSERT INTO public.training_industry_links (academy_slug, industry_code, priority) VALUES
 ('ifrs','MFG',1),('ifrs','RET',2),('ifrs','CON',3),('ifrs','SVC',4),
 ('ipsas','GOV',1),('ipsas','NPO',2);
