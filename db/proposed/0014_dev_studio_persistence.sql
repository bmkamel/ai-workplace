-- PROPOSED ONLY. Do not apply to the shared database without owner approval.
-- Durable storage for AI Dev Studio sessions, audit events and IFRS/IPSAS watch log.
-- Today these live in browser localStorage; this migration moves them server-side.
-- Writes are service-role only (server functions after admin checks); admins read their own rows.
BEGIN;

CREATE TABLE public.studio_sessions (
  id uuid PRIMARY KEY,
  admin_id uuid NOT NULL,
  prompt text NOT NULL CHECK (char_length(prompt) BETWEEN 10 AND 4000),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','proposed','testing','needs_approval','approved','deployed','failed')),
  proposal jsonb,
  blocked_files text[] NOT NULL DEFAULT '{}',
  injection_flags text[] NOT NULL DEFAULT '{}',
  branch text CHECK (branch IS NULL OR branch ~ '^studio/[a-z0-9-]{3,60}$'),
  pr_number integer,
  pr_url text,
  head_sha text CHECK (head_sha IS NULL OR head_sha ~ '^[0-9a-f]{40}$'),
  merge_sha text CHECK (merge_sha IS NULL OR merge_sha ~ '^[0-9a-f]{40}$'),
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX studio_sessions_admin_created ON public.studio_sessions (admin_id, created_at DESC);
GRANT SELECT ON public.studio_sessions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.studio_sessions TO service_role;
ALTER TABLE public.studio_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_admin_reads_own_sessions ON public.studio_sessions
  FOR SELECT TO authenticated USING (admin_id = auth.uid() AND bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.studio_audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  session_id uuid NOT NULL REFERENCES public.studio_sessions(id) ON DELETE CASCADE,
  admin_id uuid NOT NULL,
  event text NOT NULL CHECK (char_length(event) BETWEEN 1 AND 500),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX studio_audit_events_session ON public.studio_audit_events (session_id, id);
GRANT SELECT ON public.studio_audit_events TO authenticated;
GRANT SELECT, INSERT ON public.studio_audit_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.studio_audit_events_id_seq TO service_role;
ALTER TABLE public.studio_audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_admin_reads_own_audit ON public.studio_audit_events
  FOR SELECT TO authenticated USING (admin_id = auth.uid() AND bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TABLE public.studio_standard_updates (
  id uuid PRIMARY KEY,
  admin_id uuid NOT NULL,
  body text NOT NULL CHECK (body IN ('IFRS','IPSAS')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  url text NOT NULL CHECK (url ~ '^https://(www\.)?(ifrs\.org|ipsasb\.org|ifac\.org)/'),
  published_on date,
  effective_on date,
  review text NOT NULL DEFAULT 'new' CHECK (review IN ('new','under_review','approved_for_content','not_applicable')),
  ai_summary jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.studio_standard_updates TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.studio_standard_updates TO service_role;
ALTER TABLE public.studio_standard_updates ENABLE ROW LEVEL SECURITY;
CREATE POLICY studio_admin_reads_own_standards ON public.studio_standard_updates
  FOR SELECT TO authenticated USING (admin_id = auth.uid() AND bmk_internal.has_role(auth.uid(), 'admin'::public.app_role));

COMMIT;
