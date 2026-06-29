
DROP POLICY IF EXISTS "Mentees can book/update" ON public.mentor_sessions;
CREATE POLICY "Mentees can book/update" ON public.mentor_sessions
  FOR UPDATE
  USING (mentee_id = auth.uid() OR (status = 'open' AND mentee_id IS NULL))
  WITH CHECK (mentee_id = auth.uid());
