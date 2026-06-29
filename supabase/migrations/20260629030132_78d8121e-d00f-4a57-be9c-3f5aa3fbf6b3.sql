
-- Enable pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Workday Financials
CREATE TABLE public.erp_workday_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doc_number TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  company TEXT,
  invoice_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  tax NUMERIC(14,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_workday_invoices TO authenticated;
GRANT ALL ON public.erp_workday_invoices TO service_role;
ALTER TABLE public.erp_workday_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_workday" ON public.erp_workday_invoices FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- NetSuite
CREATE TABLE public.erp_netsuite_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doc_number TEXT NOT NULL,
  txn_type TEXT NOT NULL DEFAULT 'vendorbill',
  party_name TEXT NOT NULL,
  subsidiary TEXT,
  invoice_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  tax NUMERIC(14,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_netsuite_invoices TO authenticated;
GRANT ALL ON public.erp_netsuite_invoices TO service_role;
ALTER TABLE public.erp_netsuite_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_ns" ON public.erp_netsuite_invoices FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Sage X3
CREATE TABLE public.erp_sage_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  doc_number TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  site TEXT,
  invoice_date DATE NOT NULL,
  amount NUMERIC(14,2) NOT NULL,
  tax NUMERIC(14,2) NOT NULL DEFAULT 0,
  journal_entry_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_sage_invoices TO authenticated;
GRANT ALL ON public.erp_sage_invoices TO service_role;
ALTER TABLE public.erp_sage_invoices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_sage" ON public.erp_sage_invoices FOR ALL USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);

-- Knowledge base for RAG (IFRS/IPSAS/Tax docs)
CREATE TABLE public.kb_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  source TEXT NOT NULL,
  framework TEXT NOT NULL,
  chunk_index INT NOT NULL DEFAULT 0,
  content TEXT NOT NULL,
  embedding vector(3072),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.kb_documents TO authenticated, anon;
GRANT ALL ON public.kb_documents TO service_role;
ALTER TABLE public.kb_documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "kb_read_all" ON public.kb_documents FOR SELECT USING (true);

-- Similarity search function
CREATE OR REPLACE FUNCTION public.kb_match_documents(
  query_embedding vector(3072),
  match_count int DEFAULT 5,
  framework_filter text DEFAULT NULL
)
RETURNS TABLE (id uuid, title text, source text, framework text, content text, similarity float)
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT d.id, d.title, d.source, d.framework, d.content,
         1 - (d.embedding <=> query_embedding) AS similarity
  FROM public.kb_documents d
  WHERE d.embedding IS NOT NULL
    AND (framework_filter IS NULL OR d.framework = framework_filter)
  ORDER BY d.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- Analytics events
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  event_category TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX analytics_events_user_idx ON public.analytics_events(user_id, created_at DESC);
CREATE INDEX analytics_events_type_idx ON public.analytics_events(event_type);
GRANT SELECT, INSERT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_events_read" ON public.analytics_events FOR SELECT USING (auth.uid()=user_id);
CREATE POLICY "own_events_write" ON public.analytics_events FOR INSERT WITH CHECK (auth.uid()=user_id);
