
CREATE OR REPLACE FUNCTION public.kb_match_documents(
  query_embedding vector(3072),
  match_count int DEFAULT 5,
  framework_filter text DEFAULT NULL
)
RETURNS TABLE (id uuid, title text, source text, framework text, content text, similarity float)
LANGUAGE sql STABLE
SECURITY INVOKER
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
