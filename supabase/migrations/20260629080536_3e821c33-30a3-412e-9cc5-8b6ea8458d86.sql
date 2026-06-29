
-- Marketplace
CREATE TABLE public.marketplace_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('curriculum','virtual_company','template','mentor_pack')),
  title text NOT NULL,
  description text,
  price_credits integer NOT NULL DEFAULT 0,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  cover_url text,
  is_published boolean NOT NULL DEFAULT false,
  rating numeric(3,2) DEFAULT 0,
  downloads integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.marketplace_listings TO authenticated;
GRANT SELECT ON public.marketplace_listings TO anon;
GRANT ALL ON public.marketplace_listings TO service_role;
ALTER TABLE public.marketplace_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published listings visible to all" ON public.marketplace_listings FOR SELECT USING (is_published OR owner_id = auth.uid());
CREATE POLICY "Owners manage listings" ON public.marketplace_listings FOR ALL USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE TABLE public.marketplace_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.marketplace_listings(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  price_credits integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(listing_id, buyer_id)
);
GRANT SELECT, INSERT ON public.marketplace_purchases TO authenticated;
GRANT ALL ON public.marketplace_purchases TO service_role;
ALTER TABLE public.marketplace_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Buyers see own purchases" ON public.marketplace_purchases FOR SELECT USING (buyer_id = auth.uid());
CREATE POLICY "Buyers create purchases" ON public.marketplace_purchases FOR INSERT WITH CHECK (buyer_id = auth.uid());

-- Mentor Marketplace
CREATE TABLE public.mentor_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentee_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  topic text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL DEFAULT 30,
  price_credits integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','booked','completed','cancelled')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.mentor_sessions TO authenticated;
GRANT ALL ON public.mentor_sessions TO service_role;
ALTER TABLE public.mentor_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Open sessions are visible" ON public.mentor_sessions FOR SELECT USING (status = 'open' OR mentor_id = auth.uid() OR mentee_id = auth.uid());
CREATE POLICY "Mentors manage own sessions" ON public.mentor_sessions FOR ALL USING (mentor_id = auth.uid()) WITH CHECK (mentor_id = auth.uid());
CREATE POLICY "Mentees can book/update" ON public.mentor_sessions FOR UPDATE USING (mentee_id = auth.uid() OR (status = 'open' AND mentee_id IS NULL)) WITH CHECK (true);

-- Live Cohorts
CREATE TABLE public.live_cohorts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  capacity integer DEFAULT 50,
  curriculum_slug text,
  instructor_id uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.live_cohorts TO authenticated, anon;
GRANT ALL ON public.live_cohorts TO service_role;
ALTER TABLE public.live_cohorts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cohorts public read" ON public.live_cohorts FOR SELECT USING (true);
CREATE POLICY "Admins manage cohorts" ON public.live_cohorts FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.cohort_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id uuid NOT NULL REFERENCES public.live_cohorts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now(),
  weekly_xp integer DEFAULT 0,
  UNIQUE(cohort_id, user_id)
);
GRANT SELECT, INSERT, UPDATE ON public.cohort_enrollments TO authenticated;
GRANT ALL ON public.cohort_enrollments TO service_role;
ALTER TABLE public.cohort_enrollments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members see cohort enrollments" ON public.cohort_enrollments FOR SELECT USING (true);
CREATE POLICY "Users enroll themselves" ON public.cohort_enrollments FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own enrollment" ON public.cohort_enrollments FOR UPDATE USING (user_id = auth.uid());

-- Daily AI Case Studies
CREATE TABLE public.daily_case_studies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_date date NOT NULL UNIQUE,
  title text NOT NULL,
  industry text,
  scenario text NOT NULL,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  ifrs_topics text[],
  difficulty text DEFAULT 'intermediate',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.daily_case_studies TO authenticated, anon;
GRANT ALL ON public.daily_case_studies TO service_role;
ALTER TABLE public.daily_case_studies ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Case studies public read" ON public.daily_case_studies FOR SELECT USING (true);

-- White-Label Branding
CREATE TABLE public.tenant_branding (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_slug text UNIQUE NOT NULL,
  display_name text NOT NULL,
  primary_color text DEFAULT '#D4AF37',
  logo_url text,
  custom_domain text,
  hero_tagline text,
  hero_tagline_ar text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tenant_branding TO authenticated, anon;
GRANT ALL ON public.tenant_branding TO service_role;
ALTER TABLE public.tenant_branding ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Branding public read" ON public.tenant_branding FOR SELECT USING (true);
CREATE POLICY "Admins manage branding" ON public.tenant_branding FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Web Push Subscriptions
CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  keys jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own push subs" ON public.push_subscriptions FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Cron: monthly performance review trigger + daily case study
SELECT cron.schedule(
  'bmk-monthly-performance-reviews',
  '0 3 1 * *',
  $$ SELECT net.http_post(
    url := 'https://project--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app/api/public/cron/performance-reviews',
    headers := jsonb_build_object('Content-Type','application/json','apikey','sb_publishable_PJVD-r4K50_rFC7kakLqtQ_fU06s4ZI'),
    body := '{}'::jsonb
  ); $$
);

SELECT cron.schedule(
  'bmk-daily-case-study',
  '0 6 * * *',
  $$ SELECT net.http_post(
    url := 'https://project--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app/api/public/cron/daily-case-study',
    headers := jsonb_build_object('Content-Type','application/json','apikey','sb_publishable_PJVD-r4K50_rFC7kakLqtQ_fU06s4ZI'),
    body := '{}'::jsonb
  ); $$
);
