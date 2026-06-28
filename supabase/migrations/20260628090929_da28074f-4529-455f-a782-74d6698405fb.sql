-- INTERVIEWS
CREATE TABLE public.interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  virtual_company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  job_level_id uuid REFERENCES public.job_levels(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed','abandoned')),
  decision text CHECK (decision IN ('accepted','needs_training','rejected')),
  overall_score integer,
  technical_score integer,
  communication_score integer,
  strengths jsonb DEFAULT '[]'::jsonb,
  weaknesses jsonb DEFAULT '[]'::jsonb,
  training_plan jsonb DEFAULT '[]'::jsonb,
  summary text,
  language text NOT NULL DEFAULT 'ar',
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interviews TO authenticated;
GRANT ALL ON public.interviews TO service_role;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own interviews" ON public.interviews FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins read all interviews" ON public.interviews FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER interviews_updated_at BEFORE UPDATE ON public.interviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_interviews_user ON public.interviews(user_id);

-- INTERVIEW MESSAGES
CREATE TABLE public.interview_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('system','assistant','user')),
  persona text,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interview_messages TO authenticated;
GRANT ALL ON public.interview_messages TO service_role;
ALTER TABLE public.interview_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own interview messages" ON public.interview_messages FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins read all interview messages" ON public.interview_messages FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX idx_interview_messages_interview ON public.interview_messages(interview_id, created_at);

-- VIRTUAL OFFERS
CREATE TABLE public.virtual_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  interview_id uuid REFERENCES public.interviews(id) ON DELETE SET NULL,
  virtual_company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  job_level_id uuid REFERENCES public.job_levels(id) ON DELETE SET NULL,
  job_title text NOT NULL,
  virtual_salary numeric,
  currency text DEFAULT 'USD',
  start_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','declined','expired')),
  contract_text text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.virtual_offers TO authenticated;
GRANT ALL ON public.virtual_offers TO service_role;
ALTER TABLE public.virtual_offers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own offers" ON public.virtual_offers FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admins read all offers" ON public.virtual_offers FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER virtual_offers_updated_at BEFORE UPDATE ON public.virtual_offers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_virtual_offers_user ON public.virtual_offers(user_id);