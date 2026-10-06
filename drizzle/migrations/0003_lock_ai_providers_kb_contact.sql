DROP POLICY IF EXISTS "read providers" ON public.ai_providers;
DROP POLICY IF EXISTS kb_read_all ON public.kb_documents;
CREATE POLICY kb_read_signed_in ON public.kb_documents FOR SELECT TO authenticated USING (auth.uid() IS NOT NULL);
REVOKE SELECT ON public.kb_documents FROM anon;
DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contact_submissions;
REVOKE INSERT ON public.contact_submissions FROM anon, authenticated;