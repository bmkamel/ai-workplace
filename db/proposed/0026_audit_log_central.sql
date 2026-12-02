-- ECS-S02-08: centralized security audit log.
-- Records security-relevant events: login, permission changes, data access, admin actions.
BEGIN;

CREATE TABLE IF NOT EXISTS public.security_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  event_type text NOT NULL CHECK (event_type IN (
    'login', 'logout', 'failed_login', 'password_change',
    'role_change', 'permission_grant', 'permission_revoke',
    'data_export', 'data_delete', 'admin_action',
    'api_key_create', 'api_key_revoke',
    'subscription_change', 'payment_event',
    'grade_attempt_blocked', 'rls_violation'
  )),
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
  resource_type text,
  resource_id text,
  details jsonb DEFAULT '{}',
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_audit_log_user ON public.security_audit_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_type ON public.security_audit_log(event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_security_audit_log_severity ON public.security_audit_log(severity, created_at DESC)
  WHERE severity IN ('warning', 'critical');

ALTER TABLE public.security_audit_log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.security_audit_log FROM PUBLIC, anon, authenticated;
GRANT INSERT ON public.security_audit_log TO service_role;
GRANT SELECT ON public.security_audit_log TO service_role;

CREATE OR REPLACE FUNCTION public.log_security_event(
  p_event_type text,
  p_severity text DEFAULT 'info',
  p_resource_type text DEFAULT NULL,
  p_resource_id text DEFAULT NULL,
  p_details jsonb DEFAULT '{}'
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_id uuid;
BEGIN
  INSERT INTO public.security_audit_log (user_id, event_type, severity, resource_type, resource_id, details)
  VALUES (auth.uid(), p_event_type, p_severity, p_resource_type, p_resource_id, p_details)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.log_security_event(text, text, text, text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_security_event(text, text, text, text, jsonb) TO authenticated, service_role;

COMMIT;
