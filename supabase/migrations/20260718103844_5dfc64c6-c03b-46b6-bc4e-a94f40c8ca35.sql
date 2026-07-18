
CREATE OR REPLACE FUNCTION public.purchase_shop_item_atomic(_item_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _item RECORD;
  _balance int;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  SELECT id, name_en, cost_points, item_type, active
    INTO _item FROM public.points_shop_items WHERE id = _item_id FOR SHARE;
  IF NOT FOUND OR NOT _item.active THEN RAISE EXCEPTION 'Item unavailable'; END IF;

  PERFORM 1 FROM public.points_ledger WHERE user_id = _uid FOR UPDATE;
  SELECT COALESCE(SUM(delta),0) INTO _balance FROM public.points_ledger WHERE user_id = _uid;

  IF _balance < _item.cost_points THEN RAISE EXCEPTION 'Insufficient points'; END IF;

  INSERT INTO public.points_ledger (user_id, delta, reason, metadata)
  VALUES (_uid, -_item.cost_points, 'shop_purchase',
    jsonb_build_object('item_id', _item.id, 'item_type', _item.item_type, 'name', _item.name_en));

  IF _item.item_type = 'paid_leave_day' THEN
    INSERT INTO public.points_ledger (user_id, delta, reason, metadata)
    VALUES (_uid, 0, 'paid_leave_granted',
      jsonb_build_object('item_id', _item.id, 'granted_at', now()));
  END IF;

  RETURN jsonb_build_object('ok', true, 'newBalance', _balance - _item.cost_points);
END;
$$;

REVOKE ALL ON FUNCTION public.purchase_shop_item_atomic(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purchase_shop_item_atomic(uuid) TO authenticated;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_cohort_xp_client_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_fl_companies_financial_client_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_self_approval() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.gov_entity_role(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_manage_gov_entity(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_gov_entity_member(uuid) FROM PUBLIC, anon, authenticated;
