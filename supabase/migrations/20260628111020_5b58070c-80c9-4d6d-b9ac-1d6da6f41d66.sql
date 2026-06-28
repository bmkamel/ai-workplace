
CREATE TABLE public.ai_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  base_url TEXT,
  default_model TEXT,
  status TEXT NOT NULL DEFAULT 'available',
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ai_providers TO authenticated;
GRANT ALL ON public.ai_providers TO service_role;
ALTER TABLE public.ai_providers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read providers" ON public.ai_providers FOR SELECT USING (true);
CREATE POLICY "admin providers" ON public.ai_providers FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.ai_providers(code, name, base_url, default_model, status) VALUES
('lovable','Lovable AI Gateway','https://ai.gateway.lovable.dev/v1','google/gemini-3-flash-preview','available'),
('openai','OpenAI','https://api.openai.com/v1','gpt-4o-mini','planned'),
('anthropic','Anthropic','https://api.anthropic.com/v1','claude-3-5-sonnet','planned'),
('gemini','Google Gemini','https://generativelanguage.googleapis.com/v1','gemini-2.0-flash','planned'),
('groq','Groq','https://api.groq.com/openai/v1','llama-3.3-70b-versatile','planned'),
('openrouter','OpenRouter','https://openrouter.ai/api/v1','meta-llama/llama-3.1-70b-instruct','planned'),
('deepseek','DeepSeek','https://api.deepseek.com/v1','deepseek-chat','planned'),
('ollama','Ollama (Local)','http://localhost:11434/v1','llama3','planned');

CREATE TABLE public.achievement_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'work',
  unit TEXT NOT NULL DEFAULT 'count',
  icon TEXT
);
GRANT SELECT ON public.achievement_types TO authenticated;
GRANT ALL ON public.achievement_types TO service_role;
ALTER TABLE public.achievement_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read ach types" ON public.achievement_types FOR SELECT USING (true);

INSERT INTO public.achievement_types(code, name_en, name_ar, category, unit, icon) VALUES
('hours_worked','Hours Worked','ساعات العمل','time','hours','clock'),
('journal_entries','Journal Entries','قيود اليومية','accounting','count','book'),
('purchase_orders','Purchase Orders','أوامر الشراء','procurement','count','shopping-cart'),
('sales_invoices','Sales Invoices','فواتير المبيعات','sales','count','file-text'),
('bank_recs','Bank Reconciliations','تسويات بنكية','treasury','count','wallet'),
('reports_created','Reports Created','تقارير منشأة','reporting','count','bar-chart'),
('excel_tasks','Excel Tasks','مهام Excel','office','count','table'),
('word_docs','Word Documents','مستندات Word','office','count','file'),
('ppt_decks','PowerPoint Decks','عروض PowerPoint','office','count','presentation'),
('meetings_attended','Meetings Attended','اجتماعات','collaboration','count','users'),
('tasks_completed','Tasks Completed','مهام منجزة','productivity','count','check-circle');

CREATE TABLE public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  achievement_code TEXT NOT NULL REFERENCES public.achievement_types(code),
  amount NUMERIC(12,2) NOT NULL DEFAULT 1,
  evidence_ref TEXT,
  evidence_type TEXT,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.user_achievements TO authenticated;
GRANT ALL ON public.user_achievements TO service_role;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own ach" ON public.user_achievements FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own ach ins" ON public.user_achievements FOR INSERT WITH CHECK (auth.uid()=user_id);
CREATE INDEX idx_user_ach_user_code ON public.user_achievements(user_id, achievement_code);
