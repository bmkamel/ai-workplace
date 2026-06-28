
DROP POLICY IF EXISTS "ai_logs_insert" ON public.ai_gateway_logs;
CREATE POLICY "ai_logs_insert_own" ON public.ai_gateway_logs FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);
