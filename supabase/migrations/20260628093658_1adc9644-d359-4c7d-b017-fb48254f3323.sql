
-- ===== PHASE 4: ERP =====
CREATE TYPE public.account_type AS ENUM ('asset','liability','equity','revenue','expense');
CREATE TYPE public.journal_status AS ENUM ('draft','posted');

CREATE TABLE public.erp_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  type public.account_type NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_accounts TO authenticated;
GRANT ALL ON public.erp_accounts TO service_role;
ALTER TABLE public.erp_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own accounts" ON public.erp_accounts FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.erp_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  entry_no serial,
  entry_date date NOT NULL DEFAULT current_date,
  description text NOT NULL,
  status public.journal_status NOT NULL DEFAULT 'draft',
  total_amount numeric(18,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  posted_at timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_journal_entries TO authenticated;
GRANT ALL ON public.erp_journal_entries TO service_role;
ALTER TABLE public.erp_journal_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own entries" ON public.erp_journal_entries FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE public.erp_journal_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.erp_journal_entries(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.erp_accounts(id) ON DELETE RESTRICT,
  debit numeric(18,2) NOT NULL DEFAULT 0,
  credit numeric(18,2) NOT NULL DEFAULT 0,
  line_description text,
  position int NOT NULL DEFAULT 0
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_journal_lines TO authenticated;
GRANT ALL ON public.erp_journal_lines TO service_role;
ALTER TABLE public.erp_journal_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own lines" ON public.erp_journal_lines FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = entry_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = entry_id AND e.user_id = auth.uid()));

-- ===== PHASE 5: Academies =====
CREATE TABLE public.academy_lessons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_slug text NOT NULL,
  order_idx int NOT NULL,
  title_en text NOT NULL,
  title_ar text NOT NULL,
  content_en text NOT NULL,
  content_ar text NOT NULL,
  duration_min int NOT NULL DEFAULT 15,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.academy_lessons TO anon, authenticated;
GRANT ALL ON public.academy_lessons TO service_role;
ALTER TABLE public.academy_lessons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lessons readable" ON public.academy_lessons FOR SELECT USING (true);

CREATE TABLE public.academy_quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id uuid NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  position int NOT NULL DEFAULT 0,
  question_en text NOT NULL,
  question_ar text NOT NULL,
  options jsonb NOT NULL,
  correct_index int NOT NULL,
  explanation_en text,
  explanation_ar text
);
GRANT SELECT ON public.academy_quizzes TO anon, authenticated;
GRANT ALL ON public.academy_quizzes TO service_role;
ALTER TABLE public.academy_quizzes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "quizzes readable" ON public.academy_quizzes FOR SELECT USING (true);

CREATE TABLE public.academy_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id uuid NOT NULL REFERENCES public.academy_lessons(id) ON DELETE CASCADE,
  score int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, lesson_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.academy_progress TO authenticated;
GRANT ALL ON public.academy_progress TO service_role;
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own progress" ON public.academy_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== PHASE 6: Certificates =====
CREATE TABLE public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reference_no text NOT NULL UNIQUE,
  kind text NOT NULL,
  title_en text NOT NULL,
  title_ar text NOT NULL,
  recipient_name text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  issued_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.certificates TO authenticated;
GRANT SELECT ON public.certificates TO anon;
GRANT ALL ON public.certificates TO service_role;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own certs read" ON public.certificates FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "own certs insert" ON public.certificates FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
-- Public verification by reference number (no PII beyond name + title)
CREATE POLICY "public verify" ON public.certificates FOR SELECT TO anon USING (true);

-- ===== Seed academy content (IFRS + IPSAS) =====
INSERT INTO public.academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min) VALUES
('ifrs', 1, 'Introduction to IFRS', 'مقدمة في معايير IFRS',
 'IFRS (International Financial Reporting Standards) are the global accounting standards issued by the IASB. They aim to bring transparency, accountability, and efficiency to financial markets. Over 140 jurisdictions require or permit IFRS for listed companies.',
 'معايير IFRS هي المعايير المحاسبية الدولية الصادرة عن مجلس IASB. تهدف إلى تحقيق الشفافية والمساءلة والكفاءة في الأسواق المالية. تطبقها أكثر من 140 دولة على الشركات المدرجة.',
 15),
('ifrs', 2, 'IFRS 15 — Revenue Recognition', 'معيار IFRS 15 — الاعتراف بالإيراد',
 'IFRS 15 establishes a 5-step model for revenue: (1) Identify the contract, (2) Identify performance obligations, (3) Determine transaction price, (4) Allocate price, (5) Recognize revenue when obligation is satisfied.',
 'يضع المعيار IFRS 15 نموذجاً من 5 خطوات للاعتراف بالإيراد: (1) تحديد العقد، (2) تحديد التزامات الأداء، (3) تحديد سعر المعاملة، (4) تخصيص السعر، (5) الاعتراف بالإيراد عند إنجاز الالتزام.',
 20),
('ifrs', 3, 'IFRS 16 — Leases', 'معيار IFRS 16 — عقود الإيجار',
 'IFRS 16 requires lessees to recognize a right-of-use asset and a lease liability for almost all leases on the balance sheet, eliminating the operating/finance lease distinction for lessees.',
 'يلزم المعيار IFRS 16 المستأجر بإثبات أصل حق الاستخدام والتزام الإيجار في الميزانية لمعظم العقود، ملغياً التمييز بين الإيجار التشغيلي والتمويلي.',
 20),
('ipsas', 1, 'Introduction to IPSAS', 'مقدمة في معايير IPSAS',
 'IPSAS (International Public Sector Accounting Standards) are issued by IPSASB for use by government entities. They cover both cash basis and accrual basis accounting in the public sector.',
 'معايير IPSAS هي المعايير المحاسبية الدولية للقطاع العام الصادرة عن مجلس IPSASB لاستخدام الجهات الحكومية. تغطي كلاً من الأساس النقدي وأساس الاستحقاق في القطاع العام.',
 15),
('ipsas', 2, 'Accrual vs Cash Basis', 'أساس الاستحقاق مقابل النقدي',
 'Accrual basis recognizes transactions when they occur, regardless of cash movement. Cash basis recognizes only when cash is received or paid. IPSAS encourages transition to accrual for richer reporting.',
 'يعترف أساس الاستحقاق بالعمليات عند حدوثها بغض النظر عن التدفق النقدي، بينما يعترف الأساس النقدي بها فقط عند قبض أو دفع النقدية. تشجع IPSAS على التحول لأساس الاستحقاق لتقارير أشمل.',
 18);

-- Quizzes
WITH lessons AS (SELECT id, academy_slug, order_idx FROM public.academy_lessons)
INSERT INTO public.academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT id, 0,
  CASE WHEN academy_slug='ifrs' AND order_idx=1 THEN 'Who issues IFRS?'
       WHEN academy_slug='ifrs' AND order_idx=2 THEN 'How many steps in the IFRS 15 revenue model?'
       WHEN academy_slug='ifrs' AND order_idx=3 THEN 'Under IFRS 16, the lessee recognizes:'
       WHEN academy_slug='ipsas' AND order_idx=1 THEN 'IPSAS are designed for:'
       WHEN academy_slug='ipsas' AND order_idx=2 THEN 'Accrual basis recognizes transactions:'
  END,
  CASE WHEN academy_slug='ifrs' AND order_idx=1 THEN 'من يصدر معايير IFRS؟'
       WHEN academy_slug='ifrs' AND order_idx=2 THEN 'كم عدد خطوات نموذج الإيراد في IFRS 15؟'
       WHEN academy_slug='ifrs' AND order_idx=3 THEN 'وفقاً لـ IFRS 16، يعترف المستأجر بـ:'
       WHEN academy_slug='ipsas' AND order_idx=1 THEN 'تستهدف معايير IPSAS:'
       WHEN academy_slug='ipsas' AND order_idx=2 THEN 'يعترف أساس الاستحقاق بالعمليات:'
  END,
  CASE WHEN academy_slug='ifrs' AND order_idx=1 THEN '["FASB","IASB","SEC","AICPA"]'::jsonb
       WHEN academy_slug='ifrs' AND order_idx=2 THEN '["3","4","5","6"]'::jsonb
       WHEN academy_slug='ifrs' AND order_idx=3 THEN '["Only expense","Right-of-use asset and lease liability","Only the asset","Nothing"]'::jsonb
       WHEN academy_slug='ipsas' AND order_idx=1 THEN '["Listed companies","Government entities","SMEs","Banks only"]'::jsonb
       WHEN academy_slug='ipsas' AND order_idx=2 THEN '["When cash moves","When they occur","At year end","Never"]'::jsonb
  END,
  CASE WHEN academy_slug='ifrs' AND order_idx=1 THEN 1
       WHEN academy_slug='ifrs' AND order_idx=2 THEN 2
       WHEN academy_slug='ifrs' AND order_idx=3 THEN 1
       WHEN academy_slug='ipsas' AND order_idx=1 THEN 1
       WHEN academy_slug='ipsas' AND order_idx=2 THEN 1
  END,
  'See lesson content for details.',
  'راجع محتوى الدرس للتفاصيل.'
FROM lessons;
