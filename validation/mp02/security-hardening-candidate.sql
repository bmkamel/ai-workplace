-- ECS MP-02 candidate only. Run against an isolated restored database.
-- It intentionally rolls back. Do not convert to a production migration until G1 isolation is proven.
BEGIN;

DO $guard$
BEGIN
  IF current_setting('ecs.isolated_test', true) IS DISTINCT FROM 'confirmed' THEN
    RAISE EXCEPTION 'ecs.isolated_test=confirmed is required';
  END IF;
END
$guard$;

-- Runtime API secrets are server-side only. Current production metadata audit found
-- zero non-empty plaintext keys in both tables; this removes future client access.
REVOKE ALL PRIVILEGES ON TABLE public.ai_provider_keys FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.ai_provider_keys TO service_role;
REVOKE ALL PRIVILEGES ON TABLE public.integration_keys FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.integration_keys TO service_role;

-- Formal assessment answers are server-only. The application now reads safe questions
-- through getQuizQuestions and grades through submitQuiz using trusted server code.
REVOKE ALL PRIVILEGES ON TABLE public.academy_quizzes FROM PUBLIC, anon, authenticated;
GRANT ALL PRIVILEGES ON TABLE public.academy_quizzes TO service_role;
DROP POLICY IF EXISTS "quizzes readable" ON public.academy_quizzes;

-- Trigger-only functions are not API endpoints.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_cohort_xp_client_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_fl_companies_financial_client_update() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.prevent_workflow_self_approval() FROM PUBLIC, anon, authenticated;

-- Payment mutation functions called by trusted server code only.
REVOKE EXECUTE ON FUNCTION public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text)
  TO service_role;

REVOKE EXECUTE ON FUNCTION public.paypal_reserve_consent(uuid,text,integer,text,text,text,text,uuid[],text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paypal_reserve_consent(uuid,text,integer,text,text,text,text,uuid[],text)
  TO service_role;

-- Authenticated RPCs: remove anonymous/public execution but preserve signed-in usage.
REVOKE EXECUTE ON FUNCTION public.fl_accept_invite_by_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.fl_accept_invite_by_code(text) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.gov_entity_role(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.gov_entity_role(uuid) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.is_gov_entity_member(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_gov_entity_member(uuid) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.can_manage_gov_entity(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_manage_gov_entity(uuid) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.purchase_shop_item_atomic(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purchase_shop_item_atomic(uuid) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.paypal_save_prices(integer,integer,text,text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.paypal_save_prices(integer,integer,text,text) TO authenticated, service_role;

-- paypal_public_status() is deliberately excluded: it returns a sanitized public readiness object.

DO $assert$
BEGIN
  IF has_table_privilege('anon','public.ai_provider_keys','SELECT')
     OR has_table_privilege('authenticated','public.ai_provider_keys','SELECT')
     OR has_table_privilege('anon','public.integration_keys','SELECT')
     OR has_table_privilege('authenticated','public.integration_keys','SELECT') THEN
    RAISE EXCEPTION 'secret table boundary failed';
  END IF;

  IF has_table_privilege('anon','public.academy_quizzes','SELECT')
     OR has_table_privilege('authenticated','public.academy_quizzes','SELECT')
     OR has_table_privilege('authenticated','public.academy_quizzes','UPDATE')
     OR has_table_privilege('authenticated','public.academy_quizzes','DELETE') THEN
    RAISE EXCEPTION 'academy_quizzes learner boundary failed';
  END IF;

  IF has_function_privilege('anon','public.fl_accept_invite_by_code(text)','EXECUTE')
     OR has_function_privilege('anon','public.purchase_shop_item_atomic(uuid)','EXECUTE')
     OR has_function_privilege('authenticated','public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text)','EXECUTE')
     OR has_function_privilege('authenticated','public.paypal_reserve_consent(uuid,text,integer,text,text,text,text,uuid[],text)','EXECUTE') THEN
    RAISE EXCEPTION 'function execute boundary failed';
  END IF;

  IF NOT has_function_privilege('authenticated','public.fl_accept_invite_by_code(text)','EXECUTE')
     OR NOT has_function_privilege('authenticated','public.purchase_shop_item_atomic(uuid)','EXECUTE')
     OR NOT has_function_privilege('service_role','public.paypal_apply_event(text,text,uuid,text,text,text,timestamptz,integer,text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'required legitimate execution missing';
  END IF;
END
$assert$;

ROLLBACK;
