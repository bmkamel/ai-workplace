
CREATE TABLE public.employment_contracts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  offer_id uuid REFERENCES public.virtual_offers(id) ON DELETE SET NULL,
  virtual_company_id uuid REFERENCES public.virtual_companies(id) ON DELETE SET NULL,
  job_title text NOT NULL,
  job_title_ar text,
  salary numeric,
  currency text DEFAULT 'USD',
  start_date date,
  end_date date,
  working_hours_per_week integer DEFAULT 40,
  working_days text DEFAULT 'Sunday-Thursday',
  daily_start_time text DEFAULT '09:00',
  daily_end_time text DEFAULT '17:00',
  probation_months integer DEFAULT 3,
  notice_period_days integer DEFAULT 30,
  benefits jsonb DEFAULT '[]'::jsonb,
  special_terms jsonb DEFAULT '[]'::jsonb,
  training_path jsonb DEFAULT '[]'::jsonb,
  training_completion_required boolean DEFAULT true,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending_signature','signed','active','completed','terminated')),
  signature_name text,
  signed_at timestamptz,
  contract_html text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.employment_contracts TO authenticated;
GRANT ALL ON public.employment_contracts TO service_role;

ALTER TABLE public.employment_contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users manage own contracts" ON public.employment_contracts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "admins read all contracts" ON public.employment_contracts
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER employment_contracts_updated_at
  BEFORE UPDATE ON public.employment_contracts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_employment_contracts_user ON public.employment_contracts(user_id);
CREATE INDEX idx_employment_contracts_offer ON public.employment_contracts(offer_id);

ALTER TABLE public.virtual_offers
  ADD COLUMN IF NOT EXISTS contract_id uuid REFERENCES public.employment_contracts(id) ON DELETE SET NULL;
