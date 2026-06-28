-- Restrict ai_agents SELECT to authenticated users only
DROP POLICY IF EXISTS "ai_agents_select" ON public.ai_agents;
DROP POLICY IF EXISTS "Public read ai_agents" ON public.ai_agents;
DROP POLICY IF EXISTS "Anyone can view enabled agents" ON public.ai_agents;
CREATE POLICY "Authenticated can view enabled ai_agents"
  ON public.ai_agents FOR SELECT
  TO authenticated
  USING (enabled OR public.has_role(auth.uid(), 'admin'));
REVOKE SELECT ON public.ai_agents FROM anon;

-- Restrict company_documents to authenticated users only
DROP POLICY IF EXISTS "company_documents_select" ON public.company_documents;
DROP POLICY IF EXISTS "Public read company_documents" ON public.company_documents;
DROP POLICY IF EXISTS "Anyone can view company documents" ON public.company_documents;
CREATE POLICY "Authenticated can view company_documents"
  ON public.company_documents FOR SELECT
  TO authenticated
  USING (true);
REVOKE SELECT ON public.company_documents FROM anon;