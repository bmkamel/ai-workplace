
REVOKE SELECT ON public.ai_agents FROM authenticated;
GRANT SELECT (id, slug, name_en, name_ar, avatar_url, enabled, description, created_at, updated_at)
  ON public.ai_agents TO authenticated;

REVOKE SELECT ON public.ai_skills FROM authenticated;
GRANT SELECT (id, category_id, slug, name_en, name_ar, description, version, enabled, allowed_roles, created_at, updated_at)
  ON public.ai_skills TO authenticated;

GRANT ALL ON public.ai_agents TO service_role;
GRANT ALL ON public.ai_skills TO service_role;
