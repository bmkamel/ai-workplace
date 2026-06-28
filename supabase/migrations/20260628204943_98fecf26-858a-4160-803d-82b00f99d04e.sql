
CREATE TABLE public.employee_identities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL UNIQUE REFERENCES public.workspace_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  employee_no text NOT NULL,
  badge_no text NOT NULL,
  corp_email text NOT NULL,
  laptop_id text NOT NULL,
  department_name text NOT NULL,
  manager_name text NOT NULL,
  manager_email text NOT NULL,
  office_location text,
  hire_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.employee_identities TO authenticated;
GRANT ALL ON public.employee_identities TO service_role;
ALTER TABLE public.employee_identities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own identity" ON public.employee_identities
  FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_employee_identities_updated BEFORE UPDATE ON public.employee_identities
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_employee_identities_user ON public.employee_identities(user_id);
