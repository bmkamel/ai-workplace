DROP POLICY IF EXISTS "Authenticated can view company_documents" ON public.company_documents;
DROP POLICY IF EXISTS "read docs" ON public.company_documents;

CREATE POLICY "Members can view their company documents"
  ON public.company_documents FOR SELECT
  TO authenticated
  USING (
    bmk_internal.has_role(auth.uid(), 'admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.employment_contracts ec
      WHERE ec.virtual_company_id = company_documents.company_id
        AND ec.user_id = auth.uid()
        AND ec.status IN ('signed','active','completed')
    )
  );