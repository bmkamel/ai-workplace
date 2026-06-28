
-- ============ Future Leaders schema ============

-- Companies
CREATE TABLE IF NOT EXISTS public.fl_companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id UUID NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  logo_url TEXT,
  brand_color TEXT DEFAULT '#D4AF37',
  mission TEXT,
  goal TEXT,
  cash NUMERIC(14,2) NOT NULL DEFAULT 10000,
  reputation INT NOT NULL DEFAULT 50,
  level INT NOT NULL DEFAULT 1,
  xp INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fl_companies_owner ON public.fl_companies(owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_companies TO authenticated;
GRANT SELECT ON public.fl_companies TO anon;
GRANT ALL ON public.fl_companies TO service_role;
ALTER TABLE public.fl_companies ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER trg_flc_updated BEFORE UPDATE ON public.fl_companies FOR EACH ROW EXECUTE FUNCTION public.bmk_touch_updated_at();

-- Members (junction)
CREATE TABLE IF NOT EXISTS public.fl_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_fl_members_user ON public.fl_members(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_members TO authenticated;
GRANT ALL ON public.fl_members TO service_role;
ALTER TABLE public.fl_members ENABLE ROW LEVEL SECURITY;

-- Helper: is the current user a member of this company?
CREATE OR REPLACE FUNCTION public.fl_is_member(_company_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.fl_members
    WHERE company_id = _company_id AND user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.fl_is_owner(_company_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.fl_companies
    WHERE id = _company_id AND owner_id = auth.uid()
  );
$$;
REVOKE EXECUTE ON FUNCTION public.fl_is_member(UUID) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.fl_is_owner(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fl_is_member(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fl_is_owner(UUID) TO authenticated, service_role;

-- Policies on companies + members
CREATE POLICY "flc_select_public_lite" ON public.fl_companies FOR SELECT USING (true);
CREATE POLICY "flc_insert_self_owner" ON public.fl_companies FOR INSERT WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "flc_update_member" ON public.fl_companies FOR UPDATE USING (public.fl_is_member(id)) WITH CHECK (public.fl_is_member(id));
CREATE POLICY "flc_delete_owner" ON public.fl_companies FOR DELETE USING (auth.uid() = owner_id);

CREATE POLICY "flm_select_member" ON public.fl_members FOR SELECT USING (public.fl_is_member(company_id));
CREATE POLICY "flm_insert_self_or_owner" ON public.fl_members FOR INSERT WITH CHECK (auth.uid() = user_id OR public.fl_is_owner(company_id));
CREATE POLICY "flm_update_owner" ON public.fl_members FOR UPDATE USING (public.fl_is_owner(company_id)) WITH CHECK (public.fl_is_owner(company_id));
CREATE POLICY "flm_delete_owner_or_self" ON public.fl_members FOR DELETE USING (public.fl_is_owner(company_id) OR auth.uid() = user_id);

-- Invites
CREATE TABLE IF NOT EXISTS public.fl_invites (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'member',
  created_by UUID NOT NULL,
  used_by UUID,
  used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '14 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_invites TO authenticated;
GRANT ALL ON public.fl_invites TO service_role;
ALTER TABLE public.fl_invites ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fli_select_member_or_lookup" ON public.fl_invites FOR SELECT USING (public.fl_is_member(company_id) OR true);
CREATE POLICY "fli_insert_owner" ON public.fl_invites FOR INSERT WITH CHECK (public.fl_is_owner(company_id) AND auth.uid() = created_by);
CREATE POLICY "fli_update_member" ON public.fl_invites FOR UPDATE USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "fli_delete_owner" ON public.fl_invites FOR DELETE USING (public.fl_is_owner(company_id));

-- Products
CREATE TABLE IF NOT EXISTS public.fl_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fl_products_company ON public.fl_products(company_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_products TO authenticated;
GRANT ALL ON public.fl_products TO service_role;
ALTER TABLE public.fl_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "flp_all_member" ON public.fl_products FOR ALL USING (public.fl_is_member(company_id)) WITH CHECK (public.fl_is_member(company_id));

-- Transactions ledger
CREATE TABLE IF NOT EXISTS public.fl_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  txn_type TEXT NOT NULL, -- 'sale' | 'purchase' | 'marketing' | 'expense' | 'event'
  product_id UUID,
  quantity INT DEFAULT 0,
  cash_delta NUMERIC(14,2) NOT NULL DEFAULT 0,
  reputation_delta INT NOT NULL DEFAULT 0,
  note TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fl_txn_company ON public.fl_transactions(company_id, occurred_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_transactions TO authenticated;
GRANT ALL ON public.fl_transactions TO service_role;
ALTER TABLE public.fl_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "flt_all_member" ON public.fl_transactions FOR ALL USING (public.fl_is_member(company_id)) WITH CHECK (public.fl_is_member(company_id));

-- Missions
CREATE TABLE IF NOT EXISTS public.fl_missions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  mission_key TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_en TEXT,
  description_ar TEXT,
  xp_reward INT NOT NULL DEFAULT 50,
  cash_reward NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open', -- open | completed
  completed_at TIMESTAMPTZ,
  completed_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fl_missions_company ON public.fl_missions(company_id, status);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_missions TO authenticated;
GRANT ALL ON public.fl_missions TO service_role;
ALTER TABLE public.fl_missions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "flmi_all_member" ON public.fl_missions FOR ALL USING (public.fl_is_member(company_id)) WITH CHECK (public.fl_is_member(company_id));

-- Chat messages
CREATE TABLE IF NOT EXISTS public.fl_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_fl_msg_company ON public.fl_messages(company_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.fl_messages TO authenticated;
GRANT ALL ON public.fl_messages TO service_role;
ALTER TABLE public.fl_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "flmsg_select_member" ON public.fl_messages FOR SELECT USING (public.fl_is_member(company_id));
CREATE POLICY "flmsg_insert_member" ON public.fl_messages FOR INSERT WITH CHECK (public.fl_is_member(company_id) AND auth.uid() = user_id);
CREATE POLICY "flmsg_delete_self" ON public.fl_messages FOR DELETE USING (auth.uid() = user_id);

-- Announcements
CREATE TABLE IF NOT EXISTS public.fl_announcements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES public.fl_companies(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fl_announcements TO authenticated;
GRANT ALL ON public.fl_announcements TO service_role;
ALTER TABLE public.fl_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fla_select_member" ON public.fl_announcements FOR SELECT USING (public.fl_is_member(company_id));
CREATE POLICY "fla_write_owner" ON public.fl_announcements FOR INSERT WITH CHECK (public.fl_is_owner(company_id));
CREATE POLICY "fla_update_owner" ON public.fl_announcements FOR UPDATE USING (public.fl_is_owner(company_id)) WITH CHECK (public.fl_is_owner(company_id));
CREATE POLICY "fla_delete_owner" ON public.fl_announcements FOR DELETE USING (public.fl_is_owner(company_id));

-- Enable realtime for chat
ALTER PUBLICATION supabase_realtime ADD TABLE public.fl_messages;
