
CREATE TABLE public.contracts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  counterparty TEXT NOT NULL,
  contract_type TEXT NOT NULL DEFAULT 'vendor',
  value NUMERIC(18,2),
  currency TEXT NOT NULL DEFAULT 'USD',
  start_date DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'draft',
  source_text TEXT,
  ai_summary TEXT,
  ai_clauses JSONB,
  ai_risk_flags JSONB,
  auto_renew BOOLEAN NOT NULL DEFAULT false,
  notice_days INT NOT NULL DEFAULT 30,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contracts TO authenticated;
GRANT ALL ON public.contracts TO service_role;
ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_contracts" ON public.contracts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_contracts_updated BEFORE UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE TABLE public.contract_obligations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contract_id UUID NOT NULL REFERENCES public.contracts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  party TEXT NOT NULL DEFAULT 'us',
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contract_obligations TO authenticated;
GRANT ALL ON public.contract_obligations TO service_role;
ALTER TABLE public.contract_obligations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_obligations" ON public.contract_obligations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_obligations_updated BEFORE UPDATE ON public.contract_obligations FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

CREATE INDEX idx_contracts_user_end ON public.contracts(user_id, end_date);
CREATE INDEX idx_obligations_contract ON public.contract_obligations(contract_id);
