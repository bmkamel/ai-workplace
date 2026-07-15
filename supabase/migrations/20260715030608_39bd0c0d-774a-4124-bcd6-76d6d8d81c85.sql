-- Restore full column grants on ai_skills so admin UI can select * and update all editable columns.
-- RLS policies still restrict access to admins.
GRANT SELECT, UPDATE ON public.ai_skills TO authenticated;
GRANT ALL ON public.ai_skills TO service_role;