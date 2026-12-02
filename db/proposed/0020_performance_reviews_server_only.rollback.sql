-- Rollback for 0020
GRANT INSERT ON public.performance_reviews TO authenticated;
CREATE POLICY "Users can insert own performance reviews" ON public.performance_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
