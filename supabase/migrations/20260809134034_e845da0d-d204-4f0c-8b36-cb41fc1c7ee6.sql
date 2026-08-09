GRANT EXECUTE ON FUNCTION public.gov_entity_role(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_gov_entity(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_gov_entity_member(uuid) TO authenticated;