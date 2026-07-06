
-- 1) Add panel_members to interviews (dynamic panel per interview)
ALTER TABLE public.interviews
  ADD COLUMN IF NOT EXISTS panel_members JSONB DEFAULT '[]'::jsonb;

-- 2) SECURITY DEFINER RPC to accept an invite by code (avoids service-role from server fn)
CREATE OR REPLACE FUNCTION public.fl_accept_invite_by_code(_code TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid  UUID := auth.uid();
  _inv  RECORD;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT id, company_id, role, used_by, expires_at
    INTO _inv
    FROM public.fl_invites
   WHERE code = upper(_code)
   LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invite not found';
  END IF;

  IF _inv.used_by IS NOT NULL THEN
    RAISE EXCEPTION 'Invite already used';
  END IF;

  IF _inv.expires_at IS NOT NULL AND _inv.expires_at < now() THEN
    RAISE EXCEPTION 'Invite expired';
  END IF;

  INSERT INTO public.fl_members (company_id, user_id, role)
  VALUES (_inv.company_id, _uid, _inv.role)
  ON CONFLICT (company_id, user_id) DO UPDATE SET role = EXCLUDED.role;

  UPDATE public.fl_invites
     SET used_by = _uid, used_at = now()
   WHERE id = _inv.id;

  RETURN _inv.company_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.fl_accept_invite_by_code(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.fl_accept_invite_by_code(TEXT) TO authenticated, service_role;
