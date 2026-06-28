
CREATE TABLE public.office_calendar_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  company_id UUID REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'meeting',
  location TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.office_calendar_events TO authenticated;
GRANT ALL ON public.office_calendar_events TO service_role;
ALTER TABLE public.office_calendar_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own cal" ON public.office_calendar_events FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

CREATE TABLE public.company_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL DEFAULT 'policy',
  url TEXT,
  content TEXT,
  access_role TEXT NOT NULL DEFAULT 'all',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.company_documents TO authenticated;
GRANT ALL ON public.company_documents TO service_role;
ALTER TABLE public.company_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read docs" ON public.company_documents FOR SELECT USING (true);
CREATE POLICY "admin write docs" ON public.company_documents FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_doc_upd BEFORE UPDATE ON public.company_documents FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.daily_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  schedule_date DATE NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  generated_by TEXT NOT NULL DEFAULT 'ai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, schedule_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.daily_schedules TO authenticated;
GRANT ALL ON public.daily_schedules TO service_role;
ALTER TABLE public.daily_schedules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own sched" ON public.daily_schedules FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

CREATE TABLE public.weekly_meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  meeting_date DATE NOT NULL DEFAULT CURRENT_DATE,
  agenda TEXT,
  ai_summary TEXT,
  action_items JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.weekly_meetings TO authenticated;
GRANT ALL ON public.weekly_meetings TO service_role;
ALTER TABLE public.weekly_meetings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own meetings" ON public.weekly_meetings FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own meetings ins" ON public.weekly_meetings FOR INSERT WITH CHECK (auth.uid()=user_id);

CREATE TABLE public.performance_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  overall_score NUMERIC(5,2),
  ai_assessment TEXT,
  manager_feedback TEXT,
  promotion_recommended BOOLEAN NOT NULL DEFAULT false,
  next_level INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.performance_reviews TO authenticated;
GRANT ALL ON public.performance_reviews TO service_role;
ALTER TABLE public.performance_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own reviews" ON public.performance_reviews FOR SELECT USING (auth.uid()=user_id);
