DROP POLICY IF EXISTS "read docs" ON public.company_documents;
REVOKE SELECT ON public.company_documents FROM anon;