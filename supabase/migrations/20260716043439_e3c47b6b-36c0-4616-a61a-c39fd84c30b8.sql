
-- ============ subscription_plans ============
CREATE TABLE public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ar TEXT,
  description_en TEXT,
  price_month_cents INTEGER NOT NULL DEFAULT 0,
  price_year_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT ALL ON public.subscription_plans TO service_role;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "plans_public_read" ON public.subscription_plans FOR SELECT USING (is_active = TRUE OR public.am_i_admin());
CREATE POLICY "plans_admin_write" ON public.subscription_plans FOR ALL USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

-- ============ user_subscriptions ============
CREATE TABLE public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  status TEXT NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  gateway TEXT,
  gateway_customer_id TEXT,
  gateway_subscription_id TEXT,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.user_subscriptions(user_id);
GRANT SELECT ON public.user_subscriptions TO authenticated;
GRANT ALL ON public.user_subscriptions TO service_role;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "subs_own_read" ON public.user_subscriptions FOR SELECT USING (auth.uid() = user_id OR public.am_i_admin());
CREATE POLICY "subs_admin_write" ON public.user_subscriptions FOR ALL USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

-- ============ entitlements ============
CREATE TABLE public.entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  resource_code TEXT NOT NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, resource_code)
);
CREATE INDEX ON public.entitlements(user_id, resource_code);
GRANT SELECT ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ent_own_read" ON public.entitlements FOR SELECT USING (auth.uid() = user_id OR public.am_i_admin());
CREATE POLICY "ent_admin_write" ON public.entitlements FOR ALL USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

-- ============ payment_transactions ============
CREATE TABLE public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  gateway TEXT NOT NULL,
  gateway_txn_id TEXT,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.payment_transactions(user_id);
GRANT SELECT ON public.payment_transactions TO authenticated;
GRANT ALL ON public.payment_transactions TO service_role;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pt_own_read" ON public.payment_transactions FOR SELECT USING (auth.uid() = user_id OR public.am_i_admin());
CREATE POLICY "pt_admin_write" ON public.payment_transactions FOR ALL USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

-- ============ billing_invoices ============
CREATE TABLE public.billing_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  number TEXT NOT NULL UNIQUE,
  pdf_url TEXT,
  subtotal_cents INTEGER NOT NULL DEFAULT 0,
  tax_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'draft',
  issued_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.billing_invoices(user_id);
GRANT SELECT ON public.billing_invoices TO authenticated;
GRANT ALL ON public.billing_invoices TO service_role;
ALTER TABLE public.billing_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "bi_own_read" ON public.billing_invoices FOR SELECT USING (auth.uid() = user_id OR public.am_i_admin());
CREATE POLICY "bi_admin_write" ON public.billing_invoices FOR ALL USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

-- updated_at triggers
CREATE TRIGGER trg_plans_updated BEFORE UPDATE ON public.subscription_plans FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_subs_updated BEFORE UPDATE ON public.user_subscriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_pt_updated BEFORE UPDATE ON public.payment_transactions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_bi_updated BEFORE UPDATE ON public.billing_invoices FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Seed default plans
INSERT INTO public.subscription_plans (code, name_ar, name_en, description_ar, description_en, price_month_cents, price_year_cents, currency, features, sort_order) VALUES
('free', 'مجاني', 'Free', 'المستوى الأول من التدريب مع دخول محدود', 'Stage 1 training with limited access', 0, 0, 'USD',
  '["stage_1_training","basic_ai_assistant","community_access"]'::jsonb, 1),
('pro', 'احترافي', 'Pro', 'كامل المستويات + محاكيات ERP + شهادات', 'All stages + ERP simulators + certificates', 1900, 18000, 'USD',
  '["all_stages","all_erp_sims","unlimited_ai","nft_certificates","priority_support"]'::jsonb, 2),
('enterprise', 'مؤسسات', 'Enterprise', 'للشركات: مقاعد متعددة + تقارير + دعم مخصص', 'Companies: multi-seat, analytics, dedicated support', 9900, 99000, 'USD',
  '["everything_in_pro","admin_dashboard","team_analytics","sso","dedicated_csm"]'::jsonb, 3)
ON CONFLICT (code) DO NOTHING;
