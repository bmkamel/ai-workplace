
ALTER TABLE public.virtual_offers ADD COLUMN IF NOT EXISTS negotiation_outcome jsonb;
ALTER TABLE public.interview_messages ADD COLUMN IF NOT EXISTS explanation_ar text;
ALTER TABLE public.interview_messages ADD COLUMN IF NOT EXISTS explanation_en text;
ALTER TABLE public.corporate_events ADD COLUMN IF NOT EXISTS session_id uuid REFERENCES public.workspace_sessions(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_corporate_events_session ON public.corporate_events(session_id);

CREATE TABLE IF NOT EXISTS public.points_shop_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  description_ar text,
  description_en text,
  cost_points integer NOT NULL CHECK (cost_points > 0),
  item_type text NOT NULL CHECK (item_type IN ('extra_course','paid_leave_day','platform_feature')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.points_shop_items TO anon, authenticated;
GRANT ALL ON public.points_shop_items TO service_role;

ALTER TABLE public.points_shop_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "shop items public read" ON public.points_shop_items
  FOR SELECT USING (active = true);
CREATE POLICY "admins manage shop items" ON public.points_shop_items
  FOR ALL TO authenticated
  USING (public.am_i_admin())
  WITH CHECK (public.am_i_admin());

INSERT INTO public.points_shop_items (name_ar, name_en, description_ar, description_en, cost_points, item_type)
VALUES
  ('يوم إجازة معتمد', 'Paid Leave Day', 'يمنح يوماً لا يُحتسب غياباً ولا يخصم من نقاطك.', 'Grants one day off that will not count as absence.', 300, 'paid_leave_day'),
  ('دورة تدريبية إضافية', 'Extra Training Course', 'يفتح مسار تعلم متقدم إضافي داخل الأكاديمية.', 'Unlocks an additional advanced learning track in the academy.', 500, 'extra_course'),
  ('قالب فاخر للسيرة الذاتية', 'Premium CV Template', 'يفعّل قالب PDF فاخر لسيرتك الذاتية.', 'Activates a premium PDF template for your CV.', 200, 'platform_feature');
