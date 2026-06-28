
CREATE OR REPLACE FUNCTION public.bmk_touch_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TABLE public.ai_skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  description TEXT, sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_skill_categories TO authenticated, anon;
GRANT ALL ON public.ai_skill_categories TO service_role;
ALTER TABLE public.ai_skill_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cat_read" ON public.ai_skill_categories FOR SELECT USING (true);
CREATE POLICY "cat_admin" ON public.ai_skill_categories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.ai_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.ai_skill_categories(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL, name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  description TEXT, version TEXT NOT NULL DEFAULT 'v1.0.0',
  enabled BOOLEAN NOT NULL DEFAULT true,
  provider TEXT NOT NULL DEFAULT 'lovable',
  model TEXT NOT NULL DEFAULT 'google/gemini-3-flash-preview',
  prompt_template TEXT,
  allowed_roles TEXT[] NOT NULL DEFAULT ARRAY['user','admin'],
  cost_per_call_credits NUMERIC(10,4) NOT NULL DEFAULT 0,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_skills TO authenticated, anon;
GRANT ALL ON public.ai_skills TO service_role;
ALTER TABLE public.ai_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "skill_read" ON public.ai_skills FOR SELECT USING (enabled OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "skill_admin" ON public.ai_skills FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_ai_skills_upd BEFORE UPDATE ON public.ai_skills
  FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.ai_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL, name_en TEXT NOT NULL, name_ar TEXT NOT NULL,
  description TEXT, persona TEXT, system_prompt TEXT, avatar_url TEXT,
  enabled BOOLEAN NOT NULL DEFAULT true, version TEXT NOT NULL DEFAULT 'v1.0.0',
  provider TEXT NOT NULL DEFAULT 'lovable',
  model TEXT NOT NULL DEFAULT 'google/gemini-3-flash-preview',
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_agents TO authenticated, anon;
GRANT ALL ON public.ai_agents TO service_role;
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "agent_read" ON public.ai_agents FOR SELECT USING (enabled OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "agent_admin" ON public.ai_agents FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_ai_agents_upd BEFORE UPDATE ON public.ai_agents
  FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.ai_agent_skills (
  agent_id UUID NOT NULL REFERENCES public.ai_agents(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.ai_skills(id) ON DELETE CASCADE,
  PRIMARY KEY (agent_id, skill_id)
);
GRANT SELECT ON public.ai_agent_skills TO authenticated, anon;
GRANT ALL ON public.ai_agent_skills TO service_role;
ALTER TABLE public.ai_agent_skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "as_read" ON public.ai_agent_skills FOR SELECT USING (true);
CREATE POLICY "as_admin" ON public.ai_agent_skills FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.ai_skill_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id UUID REFERENCES public.ai_skills(id) ON DELETE SET NULL,
  agent_id UUID REFERENCES public.ai_agents(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tokens_in INT NOT NULL DEFAULT 0, tokens_out INT NOT NULL DEFAULT 0,
  latency_ms INT NOT NULL DEFAULT 0,
  cost_credits NUMERIC(10,4) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'success',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.ai_skill_usage TO authenticated;
GRANT ALL ON public.ai_skill_usage TO service_role;
ALTER TABLE public.ai_skill_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usage_read" ON public.ai_skill_usage FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "usage_ins" ON public.ai_skill_usage FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

INSERT INTO public.ai_skill_categories (slug,name_en,name_ar,sort_order) VALUES
('professional','Professional Skills','المهارات المهنية',1),
('erp','ERP Skills','مهارات أنظمة ERP',2),
('learning','Learning Skills','مهارات التعلم',3),
('career-simulation','Career Simulation Skills','مهارات محاكاة المسار المهني',4),
('assessment','Assessment Skills','مهارات التقييم',5),
('communication','Communication Skills','مهارات التواصل',6),
('analytics','Analytics Skills','مهارات التحليل',7),
('ai-platform','AI Platform Skills','مهارات منصة الذكاء الاصطناعي',8),
('management','Management Skills','المهارات الإدارية',9),
('platform-admin','Platform Administration Skills','مهارات إدارة المنصة',10);

WITH c AS (SELECT id, slug FROM public.ai_skill_categories)
INSERT INTO public.ai_skills (category_id, slug, name_en, name_ar)
SELECT (SELECT id FROM c WHERE slug=v.cat), v.slug, v.en, v.ar FROM (VALUES
('professional','ifrs-expert','IFRS Expert','خبير IFRS'),
('professional','ipsas-expert','IPSAS Expert','خبير IPSAS'),
('professional','accounting-expert','Accounting Expert','خبير محاسبة'),
('professional','financial-reporting','Financial Reporting Expert','خبير التقارير المالية'),
('professional','internal-audit','Internal Audit Expert','خبير التدقيق الداخلي'),
('professional','external-audit','External Audit Expert','خبير التدقيق الخارجي'),
('professional','tax-expert','Tax Expert','خبير ضرائب'),
('professional','payroll-expert','Payroll Expert','خبير الرواتب'),
('professional','procurement-expert','Procurement Expert','خبير المشتريات'),
('professional','warehouse-expert','Warehouse & Inventory Expert','خبير المخازن والمخزون'),
('professional','treasury-expert','Treasury Expert','خبير الخزينة'),
('professional','budgeting-expert','Budgeting Expert','خبير الموازنات'),
('professional','cost-accounting','Cost Accounting Expert','خبير محاسبة التكاليف'),
('professional','risk-management','Risk Management Expert','خبير إدارة المخاطر'),
('professional','compliance-expert','Compliance Expert','خبير الامتثال'),
('professional','internal-control','Internal Control Expert','خبير الرقابة الداخلية'),
('professional','fraud-detection','Fraud Detection Expert','خبير كشف الاحتيال'),
('erp','sap-consultant','SAP Consultant','استشاري SAP'),
('erp','sap-s4hana','SAP S/4HANA Specialist','أخصائي SAP S/4HANA'),
('erp','oracle-erp','Oracle ERP Consultant','استشاري Oracle ERP'),
('erp','oracle-fusion','Oracle Fusion Consultant','استشاري Oracle Fusion'),
('erp','dynamics-365','Microsoft Dynamics 365 Consultant','استشاري Microsoft Dynamics 365'),
('erp','odoo-consultant','Odoo Consultant','استشاري Odoo'),
('erp','erpnext','ERPNext Consultant','استشاري ERPNext'),
('erp','workday','Workday Consultant','استشاري Workday'),
('erp','bpm','Business Process Mapping','رسم خرائط العمليات'),
('erp','erp-config','ERP Configuration Advisor','مستشار إعدادات ERP'),
('erp','erp-troubleshooting','ERP Troubleshooting','استكشاف أخطاء ERP'),
('erp','erp-best-practices','ERP Best Practices','أفضل ممارسات ERP'),
('learning','personalized-tutoring','Personalized Tutoring','تعليم شخصي'),
('learning','adaptive-learning','Adaptive Learning','تعلم تكيفي'),
('learning','learning-path','Learning Path Generation','توليد مسارات التعلم'),
('learning','gap-analysis','Knowledge Gap Analysis','تحليل فجوات المعرفة'),
('learning','question-gen','Question Generation','توليد الأسئلة'),
('learning','quiz-gen','Quiz Generation','توليد الاختبارات'),
('learning','assignment-gen','Assignment Generation','توليد الواجبات'),
('learning','auto-feedback','Automatic Feedback','تغذية راجعة آلية'),
('learning','recommendations','Learning Recommendations','توصيات تعلم'),
('learning','competency-learning','Competency-Based Learning','تعلم قائم على الكفاءات'),
('career-simulation','virtual-company','Virtual Company Simulation','محاكاة شركة افتراضية'),
('career-simulation','process-sim','Business Process Simulation','محاكاة العمليات'),
('career-simulation','dept-sim','Department Simulation','محاكاة القسم'),
('career-simulation','role-sim','Job Role Simulation','محاكاة الدور الوظيفي'),
('career-simulation','daily-work','Daily Work Simulation','محاكاة العمل اليومي'),
('career-simulation','email-sim','Email Simulation','محاكاة البريد'),
('career-simulation','meeting-sim','Meeting Simulation','محاكاة الاجتماعات'),
('career-simulation','interview-sim','Interview Simulation','محاكاة المقابلات'),
('career-simulation','crisis-sim','Crisis Management Simulation','محاكاة إدارة الأزمات'),
('career-simulation','closing-sim','End-of-Month Closing Simulation','محاكاة إقفال الشهر'),
('career-simulation','audit-sim','Financial Audit Simulation','محاكاة التدقيق المالي'),
('career-simulation','procurement-sim','Procurement Simulation','محاكاة المشتريات'),
('career-simulation','warehouse-sim','Warehouse Operations Simulation','محاكاة عمليات المخازن'),
('assessment','competency-assess','Competency Assessment','تقييم الكفاءات'),
('assessment','performance-eval','Performance Evaluation','تقييم الأداء'),
('assessment','skills-assess','Skills Assessment','تقييم المهارات'),
('assessment','practical-eval','Practical Task Evaluation','تقييم المهام العملية'),
('assessment','behavioral','Behavioral Assessment','التقييم السلوكي'),
('assessment','readiness-score','Readiness Scoring','تقييم الجاهزية'),
('assessment','career-readiness','Career Readiness Analysis','تحليل الجاهزية المهنية'),
('assessment','personalized-feedback','Personalized Feedback','تغذية راجعة شخصية'),
('assessment','ai-coaching','AI-Based Coaching','تدريب بالذكاء الاصطناعي'),
('communication','email-writing','Professional Email Writing','كتابة البريد المهني'),
('communication','report-writing','Business Report Writing','كتابة التقارير'),
('communication','memo-writing','Memo Writing','كتابة المذكرات'),
('communication','minutes','Meeting Minutes','محاضر الاجتماعات'),
('communication','business-comm','Business Communication','التواصل المهني'),
('communication','negotiation','Negotiation Coaching','تدريب التفاوض'),
('communication','presentation','Presentation Coaching','تدريب العروض'),
('communication','prof-writing','Professional Writing','الكتابة الاحترافية'),
('communication','executive-comm','Executive Communication','تواصل تنفيذي'),
('analytics','financial-analysis','Financial Analysis','التحليل المالي'),
('analytics','ratio-analysis','Ratio Analysis','تحليل النسب'),
('analytics','variance-analysis','Variance Analysis','تحليل الانحرافات'),
('analytics','kpi-analysis','KPI Analysis','تحليل مؤشرات الأداء'),
('analytics','dashboard-interp','Dashboard Interpretation','تفسير لوحات المعلومات'),
('analytics','excel-analysis','Excel Analysis','تحليل Excel'),
('analytics','powerbi','Power BI Analysis','تحليل Power BI'),
('analytics','bi','Business Intelligence','ذكاء الأعمال'),
('analytics','predictive','Predictive Analytics','التحليلات التنبؤية'),
('analytics','decision-support','Decision Support','دعم القرار'),
('ai-platform','model-selection','AI Model Selection','اختيار النماذج'),
('ai-platform','prompt-eng','Prompt Engineering','هندسة الأوامر'),
('ai-platform','prompt-opt','Prompt Optimization','تحسين الأوامر'),
('ai-platform','multi-agent','Multi-Agent Orchestration','تنسيق الوكلاء'),
('ai-platform','gateway-routing','AI Gateway Routing','توجيه البوابة'),
('ai-platform','rag','RAG','RAG'),
('ai-platform','kb-search','Knowledge Base Search','البحث في قاعدة المعرفة'),
('ai-platform','tool-calling','Tool Calling','استدعاء الأدوات'),
('ai-platform','function-calling','Function Calling','استدعاء الدوال'),
('ai-platform','doc-analysis','Document Analysis','تحليل المستندات'),
('ai-platform','image-analysis','Image Analysis','تحليل الصور'),
('ai-platform','stt','Speech Recognition','التعرف على الكلام'),
('ai-platform','tts','Text-to-Speech','تحويل النص إلى كلام'),
('ai-platform','memory','Memory Management','إدارة الذاكرة'),
('ai-platform','eval','AI Response Evaluation','تقييم الاستجابات'),
('management','leadership','Leadership Coaching','تدريب القيادة'),
('management','project-mgmt','Project Management','إدارة المشاريع'),
('management','team-mgmt','Team Management','إدارة الفريق'),
('management','time-mgmt','Time Management','إدارة الوقت'),
('management','strategic','Strategic Planning','التخطيط الاستراتيجي'),
('management','decision','Decision Making','اتخاذ القرار'),
('management','conflict','Conflict Resolution','حل النزاعات'),
('management','performance-mgmt','Performance Management','إدارة الأداء'),
('management','change-mgmt','Change Management','إدارة التغيير'),
('platform-admin','user-mgmt','User Management','إدارة المستخدمين'),
('platform-admin','role-mgmt','Role & Permission Management','إدارة الأدوار والصلاحيات'),
('platform-admin','company-mgmt','Company Management','إدارة الشركات'),
('platform-admin','industry-mgmt','Industry Management','إدارة القطاعات'),
('platform-admin','job-mgmt','Job Management','إدارة الوظائف'),
('platform-admin','workflow-mgmt','Workflow Management','إدارة سير العمل'),
('platform-admin','path-mgmt','Learning Path Management','إدارة مسارات التعلم'),
('platform-admin','agent-mgmt','AI Agent Management','إدارة الوكلاء'),
('platform-admin','notif-mgmt','Notification Management','إدارة الإشعارات'),
('platform-admin','report-mgmt','Report Management','إدارة التقارير'),
('platform-admin','dashboard-mgmt','Dashboard Management','إدارة لوحات المعلومات'),
('platform-admin','language-mgmt','Language Management','إدارة اللغات'),
('platform-admin','sys-config','System Configuration','إعدادات النظام')
) AS v(cat,slug,en,ar);

INSERT INTO public.ai_agents (slug,name_en,name_ar,description) VALUES
('career-coach','BMK Career Coach','مدرب المسار المهني BMK','Guides users through career planning and growth.'),
('learning-tutor','BMK Learning Tutor','معلم التعلم BMK','Personalized tutor for accounting and finance topics.'),
('interview-coach','BMK Interview Coach','مدرب المقابلات BMK','Prepares users for professional interviews.'),
('erp-consultant','BMK ERP Consultant','مستشار ERP BMK','Advises on ERP configuration and best practices.'),
('accounting-expert','BMK Accounting Expert','خبير المحاسبة BMK','Answers complex accounting questions.'),
('ifrs-expert','BMK IFRS Expert','خبير IFRS BMK','IFRS standards specialist.'),
('ipsas-expert','BMK IPSAS Expert','خبير IPSAS BMK','Public sector accounting specialist.'),
('auditor','BMK Auditor','المدقق BMK','Internal and external audit guidance.'),
('tax-advisor','BMK Tax Advisor','مستشار الضرائب BMK','Tax planning and compliance.'),
('procurement-advisor','BMK Procurement Advisor','مستشار المشتريات BMK','Procurement best practices.'),
('warehouse-advisor','BMK Warehouse Advisor','مستشار المخازن BMK','Warehouse and inventory operations.'),
('finance-advisor','BMK Finance Advisor','المستشار المالي BMK','Financial planning and analysis.'),
('treasury-advisor','BMK Treasury Advisor','مستشار الخزينة BMK','Treasury and cash management.'),
('hr-advisor','BMK HR Advisor','مستشار الموارد البشرية BMK','HR processes and policies.'),
('compliance-officer','BMK Compliance Officer','مسؤول الامتثال BMK','Regulatory compliance.'),
('risk-manager','BMK Risk Manager','مدير المخاطر BMK','Risk identification and mitigation.'),
('business-analyst','BMK Business Analyst','محلل الأعمال BMK','Business analysis.'),
('data-analyst','BMK Data Analyst','محلل البيانات BMK','Data analysis and visualization.'),
('report-writer','BMK Report Writer','كاتب التقارير BMK','Drafts business and financial reports.'),
('simulation-director','BMK Simulation Director','مدير المحاكاة BMK','Orchestrates virtual simulations.'),
('virtual-ceo','BMK Virtual CEO','المدير التنفيذي الافتراضي BMK','Plays CEO role in simulations.'),
('virtual-manager','BMK Virtual Manager','المدير الافتراضي BMK','Plays direct manager role.'),
('virtual-customer','BMK Virtual Customer','العميل الافتراضي BMK','Plays customer role.'),
('virtual-supplier','BMK Virtual Supplier','المورد الافتراضي BMK','Plays supplier role.');
