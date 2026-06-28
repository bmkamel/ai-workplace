
CREATE TABLE public.document_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doc_type TEXT NOT NULL DEFAULT 'invoice',
  title TEXT,
  source_text TEXT NOT NULL,
  extracted JSONB,
  ai_summary TEXT,
  risk_flags JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.document_analyses TO authenticated;
GRANT ALL ON public.document_analyses TO service_role;
ALTER TABLE public.document_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own docs" ON public.document_analyses FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own docs ins" ON public.document_analyses FOR INSERT WITH CHECK (auth.uid()=user_id);
CREATE POLICY "own docs del" ON public.document_analyses FOR DELETE USING (auth.uid()=user_id);

CREATE TABLE public.fraud_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  entry_id UUID REFERENCES public.erp_journal_entries(id) ON DELETE SET NULL,
  severity TEXT NOT NULL DEFAULT 'medium',
  rule TEXT NOT NULL,
  finding TEXT NOT NULL,
  details JSONB,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.fraud_alerts TO authenticated;
GRANT ALL ON public.fraud_alerts TO service_role;
ALTER TABLE public.fraud_alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own fraud" ON public.fraud_alerts FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own fraud ins" ON public.fraud_alerts FOR INSERT WITH CHECK (auth.uid()=user_id);
CREATE POLICY "own fraud upd" ON public.fraud_alerts FOR UPDATE USING (auth.uid()=user_id);
CREATE INDEX idx_fraud_user ON public.fraud_alerts(user_id, created_at DESC);

CREATE TABLE public.office_exercises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  app TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  brief_en TEXT NOT NULL,
  brief_ar TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'medium',
  competency_code TEXT REFERENCES public.competencies(code),
  estimated_minutes INT NOT NULL DEFAULT 20,
  sort_order INT NOT NULL DEFAULT 0
);
GRANT SELECT ON public.office_exercises TO authenticated;
GRANT ALL ON public.office_exercises TO service_role;
ALTER TABLE public.office_exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read ex" ON public.office_exercises FOR SELECT USING (true);
CREATE POLICY "admin ex" ON public.office_exercises FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.office_exercises(slug, app, title_en, title_ar, brief_en, brief_ar, difficulty, estimated_minutes, sort_order) VALUES
('excel-pivot-sales','excel','Sales Pivot Analysis','تحليل المبيعات بـ Pivot','Given a sample sales dataset, build a pivot summarizing revenue per region and product, then describe the top 3 insights.','من ملف مبيعات تجريبي، أنشئ Pivot يلخّص الإيرادات حسب المنطقة والمنتج، ثم اذكر أهم 3 رؤى.','medium',25,1),
('excel-vlookup-ap','excel','VLOOKUP for AP Matching','VLOOKUP لمطابقة الموردين','Match invoices with PO numbers using VLOOKUP/XLOOKUP and report unmatched lines.','طابق الفواتير مع أوامر الشراء باستخدام VLOOKUP/XLOOKUP واذكر السطور غير المطابقة.','easy',15,2),
('excel-cash-forecast','excel','13-Week Cash Forecast','تنبؤ نقدية 13 أسبوع','Build a 13-week rolling cash flow forecast with opening balance, inflows, outflows.','أنشئ تنبؤ نقدية مدور لـ13 أسبوع مع الرصيد الافتتاحي والتدفقات.','hard',45,3),
('word-audit-memo','word','Internal Audit Memo','مذكرة تدقيق داخلي','Draft a 1-page internal audit memo for a weak inventory control finding.','اكتب مذكرة تدقيق داخلي من صفحة واحدة حول ضعف رقابة المخزون.','medium',20,4),
('word-policy-procurement','word','Procurement Policy Draft','مسودة سياسة المشتريات','Write a short procurement policy covering thresholds, approvals and segregation of duties.','اكتب سياسة مشتريات مختصرة تغطي الحدود والموافقات وفصل المهام.','medium',30,5),
('ppt-board-deck','powerpoint','Board Finance Deck','عرض مالي لمجلس الإدارة','Outline a 6-slide finance update for the board (Revenue, Margin, Cash, Risks, Outlook, Asks).','حدد محتوى عرض مالي من 6 شرائح للمجلس (إيرادات، هامش، نقدية، مخاطر، توقعات، طلبات).','hard',35,6),
('ppt-budget-pitch','powerpoint','Budget Pitch','عرض الموازنة','Outline a 5-slide pitch to defend next year''s departmental budget.','حدد عرضًا من 5 شرائح للدفاع عن موازنة قسمك للسنة القادمة.','medium',25,7);

CREATE TABLE public.office_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  exercise_id UUID NOT NULL REFERENCES public.office_exercises(id) ON DELETE CASCADE,
  submission TEXT NOT NULL,
  ai_score NUMERIC(5,2),
  ai_feedback TEXT,
  status TEXT NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.office_submissions TO authenticated;
GRANT ALL ON public.office_submissions TO service_role;
ALTER TABLE public.office_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sub" ON public.office_submissions FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own sub ins" ON public.office_submissions FOR INSERT WITH CHECK (auth.uid()=user_id);
