
-- Job Vacancies
CREATE TABLE public.job_vacancies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.virtual_companies(id) ON DELETE CASCADE,
  job_level_id UUID REFERENCES public.job_levels(id) ON DELETE SET NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description TEXT,
  requirements TEXT[],
  responsibilities TEXT[],
  status TEXT NOT NULL DEFAULT 'open',
  posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closes_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.job_vacancies TO authenticated;
GRANT ALL ON public.job_vacancies TO service_role;
ALTER TABLE public.job_vacancies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read vacancies" ON public.job_vacancies FOR SELECT USING (true);
CREATE POLICY "admin write vacancies" ON public.job_vacancies FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_vac_upd BEFORE UPDATE ON public.job_vacancies FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Job Applications
CREATE TABLE public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vacancy_id UUID NOT NULL REFERENCES public.job_vacancies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  resume_text TEXT,
  cover_letter TEXT,
  status TEXT NOT NULL DEFAULT 'submitted',
  ai_score INT,
  ai_analysis JSONB,
  interview_id UUID REFERENCES public.interviews(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(vacancy_id, user_id)
);
GRANT SELECT, INSERT, UPDATE ON public.job_applications TO authenticated;
GRANT ALL ON public.job_applications TO service_role;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own apps select" ON public.job_applications FOR SELECT USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own apps insert" ON public.job_applications FOR INSERT WITH CHECK (auth.uid()=user_id);
CREATE POLICY "own apps update" ON public.job_applications FOR UPDATE USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin')) WITH CHECK (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER tg_app_upd BEFORE UPDATE ON public.job_applications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Interview Scorecards
CREATE TABLE public.interview_scorecards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  behavioral_score INT NOT NULL DEFAULT 0,
  technical_score INT NOT NULL DEFAULT 0,
  accounting_score INT NOT NULL DEFAULT 0,
  erp_score INT NOT NULL DEFAULT 0,
  ifrs_score INT NOT NULL DEFAULT 0,
  ipsas_score INT NOT NULL DEFAULT 0,
  language_score INT NOT NULL DEFAULT 0,
  communication_score INT NOT NULL DEFAULT 0,
  overall_score INT NOT NULL DEFAULT 0,
  strengths TEXT[],
  weaknesses TEXT[],
  recommended_path JSONB,
  recommendation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.interview_scorecards TO authenticated;
GRANT ALL ON public.interview_scorecards TO service_role;
ALTER TABLE public.interview_scorecards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own scorecard" ON public.interview_scorecards FOR SELECT USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));

-- Offer Letters
CREATE TABLE public.offer_letters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES public.job_applications(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  reference_no TEXT NOT NULL UNIQUE,
  salary NUMERIC(14,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'SAR',
  start_date DATE NOT NULL,
  terms JSONB,
  status TEXT NOT NULL DEFAULT 'pending',
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.offer_letters TO authenticated;
GRANT ALL ON public.offer_letters TO service_role;
ALTER TABLE public.offer_letters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own offers" ON public.offer_letters FOR SELECT USING (auth.uid()=user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own offers update" ON public.offer_letters FOR UPDATE USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);
CREATE TRIGGER tg_off_upd BEFORE UPDATE ON public.offer_letters FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
