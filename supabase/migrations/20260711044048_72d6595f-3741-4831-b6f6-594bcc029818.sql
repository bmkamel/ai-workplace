GRANT EXECUTE ON FUNCTION bmk_internal.has_role(uuid, app_role) TO anon;
GRANT EXECUTE ON FUNCTION bmk_internal.fl_is_member(uuid) TO anon;
GRANT EXECUTE ON FUNCTION bmk_internal.fl_is_owner(uuid) TO anon;

CREATE POLICY "Users can insert own performance reviews"
  ON public.performance_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

GRANT INSERT ON public.performance_reviews TO authenticated;