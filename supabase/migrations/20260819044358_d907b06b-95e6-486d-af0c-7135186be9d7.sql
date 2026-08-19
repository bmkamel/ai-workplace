CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  organization text,
  message text NOT NULL,
  plan_code text,
  locale text NOT NULL DEFAULT 'ar',
  status text NOT NULL DEFAULT 'new',
  source_path text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  handled_at timestamptz,
  handled_by uuid
);

GRANT INSERT ON public.contact_submissions TO anon;
GRANT INSERT, SELECT, UPDATE ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact form"
  ON public.contact_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can read submissions"
  ON public.contact_submissions FOR SELECT TO authenticated
  USING (public.am_i_admin());

CREATE POLICY "Admins can update submissions"
  ON public.contact_submissions FOR UPDATE TO authenticated
  USING (public.am_i_admin()) WITH CHECK (public.am_i_admin());

CREATE INDEX idx_contact_submissions_status_created ON public.contact_submissions (status, created_at DESC);
CREATE INDEX idx_contact_submissions_plan_code ON public.contact_submissions (plan_code);