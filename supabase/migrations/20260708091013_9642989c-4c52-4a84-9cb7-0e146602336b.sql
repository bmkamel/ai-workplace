
-- 1) Certificates: limit anon exposure to verification-only columns
DROP POLICY IF EXISTS "public verify" ON public.certificates;
REVOKE SELECT ON public.certificates FROM anon;
GRANT SELECT (id, reference_no, kind, title_en, title_ar, recipient_name, issued_at)
  ON public.certificates TO anon;
CREATE POLICY "public verify limited" ON public.certificates
  FOR SELECT TO anon USING (true);

-- 2) Revoke public/anon EXECUTE on SECURITY DEFINER helpers (keep for authenticated & service_role)
REVOKE EXECUTE ON FUNCTION public.gov_entity_role(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.can_manage_gov_entity(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_gov_entity_member(uuid) FROM PUBLIC, anon;
