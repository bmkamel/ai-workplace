
-- 1. fl_invites: restrict SELECT to members only (lookup-by-code moves server-side)
DROP POLICY IF EXISTS "fli_select_member_or_lookup" ON public.fl_invites;
CREATE POLICY "fli_select_member" ON public.fl_invites
  FOR SELECT USING (public.fl_is_member(company_id) OR public.fl_is_owner(company_id));

-- 2. fl_invites: restrict UPDATE to company owners
DROP POLICY IF EXISTS "fli_update_member" ON public.fl_invites;
CREATE POLICY "fli_update_owner" ON public.fl_invites
  FOR UPDATE USING (public.fl_is_owner(company_id))
  WITH CHECK (public.fl_is_owner(company_id));

-- 3. ai_provider_keys: revoke direct client grants (access only via supabaseAdmin)
REVOKE ALL ON public.ai_provider_keys FROM anon, authenticated;

-- 4. Lock down SECURITY DEFINER functions: revoke EXECUTE from PUBLIC and anon
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.bmk_touch_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.fl_is_member(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.fl_is_owner(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.kb_match_documents(vector, integer, text) FROM PUBLIC, anon;
