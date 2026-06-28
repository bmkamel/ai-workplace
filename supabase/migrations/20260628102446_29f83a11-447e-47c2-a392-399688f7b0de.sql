
-- ============ BMK Module Registry ============
CREATE TABLE public.bmk_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  category text NOT NULL DEFAULT 'core',
  status text NOT NULL DEFAULT 'planned',
  version text NOT NULL DEFAULT '0.1.0',
  description_en text,
  description_ar text,
  owner text,
  sort_order int NOT NULL DEFAULT 100,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.bmk_modules TO authenticated;
GRANT ALL ON public.bmk_modules TO service_role;
ALTER TABLE public.bmk_modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "modules read auth" ON public.bmk_modules FOR SELECT TO authenticated USING (true);
CREATE POLICY "modules admin write" ON public.bmk_modules FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_bmk_modules_updated BEFORE UPDATE ON public.bmk_modules
  FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

INSERT INTO public.bmk_modules (slug, name_en, name_ar, category, status, sort_order, description_en, description_ar) VALUES
('learning','Learning Engine','محرك التعلم','academy','live',10,'Lessons, quizzes, learning paths','الدروس والاختبارات ومسارات التعلم'),
('simulation','Simulation Engine','محرك المحاكاة','simulation','live',20,'Virtual companies and scenarios','شركات افتراضية وسيناريوهات'),
('workflow','Workflow Engine','محرك سير العمل','core','planned',30,'Approvals, routing, SLAs','الاعتمادات والتوجيه ومستويات الخدمة'),
('erp','ERP Engine','محرك ERP','erp','live',40,'Core ERP simulator with GL','محاكي ERP مع دفتر الأستاذ العام'),
('accounting','Accounting Engine','محرك المحاسبة','erp','live',50,'Double-entry, COA, periods','القيد المزدوج ودليل الحسابات'),
('finance','Finance Engine','محرك المالية','erp','planned',60,'FP&A, budgeting, forecasting','التخطيط المالي والميزانيات والتنبؤ'),
('career','Career Engine','محرك المسار الوظيفي','career','live',70,'Career paths, levels, progression','المسارات والمستويات والتقدم'),
('interview','Interview Engine','محرك المقابلات','career','live',80,'AI-powered virtual interviews','مقابلات افتراضية بالذكاء الاصطناعي'),
('assessment','Assessment Engine','محرك التقييم','career','planned',90,'Competency and readiness scoring','تقييم الكفاءات والجاهزية'),
('company','Company Engine','محرك الشركات الافتراضية','simulation','live',100,'Industries, structures, roles','الصناعات والهياكل والأدوار'),
('competency','Competency Engine','محرك الكفاءات','career','planned',110,'Skills matrices and gap analysis','مصفوفات المهارات وتحليل الفجوات'),
('ai','AI Engine','محرك الذكاء الاصطناعي','ai','live',120,'Agents, skills, gateway routing','الوكلاء والمهارات وتوجيه البوابة'),
('notification','Notification Engine','محرك الإشعارات','core','live',130,'In-app, email, push notifications','إشعارات داخل التطبيق والبريد'),
('voice','Voice Engine','محرك الصوت','ai','planned',140,'STT/TTS for interviews and tutoring','تحويل الكلام والنص للمقابلات'),
('reporting','Reporting Engine','محرك التقارير','analytics','planned',150,'Financial and operational reports','التقارير المالية والتشغيلية'),
('analytics','Analytics Engine','محرك التحليلات','analytics','planned',160,'Dashboards, KPIs, BI','لوحات المؤشرات وذكاء الأعمال'),
('admin','Admin Engine','محرك الإدارة','admin','live',170,'Admin control center','مركز التحكم الإداري'),
('identity','Identity Engine','محرك الهوية','security','live',180,'Auth, SSO, roles','المصادقة والصلاحيات'),
('security','Security Engine','محرك الأمان','security','live',190,'RLS, audit, encryption','حماية البيانات والتدقيق'),
('document','Document Engine','محرك الوثائق','core','planned',200,'Document storage and templates','تخزين وقوالب الوثائق'),
('scenario','Scenario Engine','محرك السيناريوهات','simulation','planned',210,'Branching business scenarios','سيناريوهات أعمال متفرعة'),
('digitaltwin','Digital Twin Engine','محرك التوأم الرقمي','simulation','planned',220,'Mirror real companies digitally','محاكاة رقمية لشركات حقيقية'),
('marketplace','Marketplace Engine','محرك السوق','career','planned',230,'Jobs, employers, talent marketplace','سوق الوظائف وأصحاب العمل والكفاءات'),
('integration','Integration Engine','محرك التكاملات','core','planned',240,'External APIs and webhooks','واجهات خارجية وويب هوكس'),
('hr','HR Engine','محرك الموارد البشرية','erp','planned',250,'Employees, leave, attendance','الموظفون والإجازات والحضور'),
('outlook','Outlook Engine','محاكي Outlook','productivity','planned',260,'Email simulator with AI clients','محاكي بريد مع عملاء AI'),
('excel','Excel Engine','محاكي Excel','productivity','planned',270,'Spreadsheet drills and grading','تمارين Excel وتقييم'),
('word','Word Engine','محاكي Word','productivity','planned',280,'Document drafting drills','تمارين تحرير المستندات'),
('powerpoint','PowerPoint Engine','محاكي PowerPoint','productivity','planned',290,'Presentation drills','تمارين العروض التقديمية'),
('ifrs','IFRS Engine','محرك IFRS','standards','live',300,'IFRS academy and exam','أكاديمية IFRS واختباراتها'),
('ipsas','IPSAS Engine','محرك IPSAS','standards','live',310,'IPSAS academy and exam','أكاديمية IPSAS واختباراتها'),
('tax','Tax Engine','محرك الضرائب','erp','planned',320,'VAT, corporate, withholding','ضريبة القيمة المضافة والشركات'),
('payroll','Payroll Engine','محرك الرواتب','erp','planned',330,'Salaries, deductions, payslips','الرواتب والاستقطاعات وقسائم الدفع'),
('treasury','Treasury Engine','محرك الخزينة','erp','planned',340,'Cash management and forecasts','إدارة النقد والتنبؤات'),
('inventory','Inventory Engine','محرك المخزون','erp','planned',350,'Items, warehouses, valuation','الأصناف والمستودعات والتقييم'),
('procurement','Procurement Engine','محرك المشتريات','erp','planned',360,'PR, PO, vendor management','طلبات وأوامر الشراء والموردون'),
('fixedassets','Fixed Assets Engine','محرك الأصول الثابتة','erp','planned',370,'Assets, depreciation, disposal','الأصول والإهلاك والاستبعاد');

-- ============ Notifications ============
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  body text,
  link text,
  is_read boolean NOT NULL DEFAULT false,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notif owner read" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notif owner update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "notif owner delete" ON public.notifications FOR DELETE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notif admin insert" ON public.notifications FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin') OR user_id = auth.uid());
CREATE INDEX idx_notifications_user_unread ON public.notifications(user_id, is_read, created_at DESC);
