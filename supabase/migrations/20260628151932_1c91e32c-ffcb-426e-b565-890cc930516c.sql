
-- Career levels (Graduate → CFO ladder)
CREATE TABLE IF NOT EXISTS public.career_levels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  rank int NOT NULL,
  min_competency_score numeric DEFAULT 0,
  min_work_hours numeric DEFAULT 0,
  min_transactions int DEFAULT 0,
  unlocks jsonb DEFAULT '{}'::jsonb,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.career_levels TO anon, authenticated;
GRANT ALL ON public.career_levels TO service_role;
ALTER TABLE public.career_levels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "career_levels_read_all" ON public.career_levels FOR SELECT USING (true);
CREATE POLICY "career_levels_admin_write" ON public.career_levels FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- User career progression (promotion history)
CREATE TABLE IF NOT EXISTS public.user_career_progression (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  level_code text NOT NULL,
  promoted_at timestamptz NOT NULL DEFAULT now(),
  promoted_by text DEFAULT 'ai_manager',
  reason text,
  competency_snapshot jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.user_career_progression TO authenticated;
GRANT ALL ON public.user_career_progression TO service_role;
ALTER TABLE public.user_career_progression ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ucp_own_read" ON public.user_career_progression FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "ucp_own_insert" ON public.user_career_progression FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Simulation scenarios (admin-configurable)
CREATE TABLE IF NOT EXISTS public.simulation_scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  title_en text NOT NULL,
  title_ar text NOT NULL,
  category text NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium',
  description text,
  trigger_conditions jsonb DEFAULT '{}'::jsonb,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb,
  expected_outcomes jsonb DEFAULT '{}'::jsonb,
  competencies_tested text[] DEFAULT '{}',
  duration_minutes int DEFAULT 30,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.simulation_scenarios TO authenticated;
GRANT ALL ON public.simulation_scenarios TO service_role;
ALTER TABLE public.simulation_scenarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "scenarios_read_active" ON public.simulation_scenarios FOR SELECT TO authenticated
  USING (is_active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "scenarios_admin_write" ON public.simulation_scenarios FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- User scenario runs (evidence of completed scenarios)
CREATE TABLE IF NOT EXISTS public.user_scenario_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scenario_id uuid NOT NULL REFERENCES public.simulation_scenarios(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'in_progress',
  score numeric,
  ai_feedback text,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  artifacts jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.user_scenario_runs TO authenticated;
GRANT ALL ON public.user_scenario_runs TO service_role;
ALTER TABLE public.user_scenario_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "usr_own" ON public.user_scenario_runs FOR ALL TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER trg_career_levels_upd BEFORE UPDATE ON public.career_levels
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_scenarios_upd BEFORE UPDATE ON public.simulation_scenarios
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed canonical career ladder
INSERT INTO public.career_levels (code, name_en, name_ar, rank, min_competency_score, min_work_hours, min_transactions) VALUES
  ('graduate','Graduate','خريج جديد',1,0,0,0),
  ('intern','Intern','متدرب',2,30,10,5),
  ('junior_accountant','Junior Accountant','محاسب مبتدئ',3,45,40,25),
  ('accountant','Accountant','محاسب',4,55,120,75),
  ('senior_accountant','Senior Accountant','محاسب أول',5,65,300,200),
  ('ap_supervisor','AP Supervisor','مشرف حسابات دائنة',6,70,500,350),
  ('ar_supervisor','AR Supervisor','مشرف حسابات مدينة',6,70,500,350),
  ('chief_accountant','Chief Accountant','رئيس حسابات',7,75,800,600),
  ('finance_manager','Finance Manager','مدير مالي',8,80,1200,900),
  ('finance_director','Finance Director','مدير عام مالي',9,85,1800,1300),
  ('cfo','CFO','المدير المالي التنفيذي',10,90,2500,2000)
ON CONFLICT (code) DO NOTHING;
