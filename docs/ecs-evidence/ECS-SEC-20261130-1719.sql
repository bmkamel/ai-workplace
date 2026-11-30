-- ECS-SEC-20261130-1719; read-only metadata; no function invocation.
BEGIN READ ONLY;
SELECT n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) AS args,
 p.prorettype = 'trigger'::regtype AS trigger_only,
 has_function_privilege('anon',p.oid,'EXECUTE') AS anon_execute,
 has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_execute,
 has_function_privilege('service_role',p.oid,'EXECUTE') AS service_execute,
 EXISTS (SELECT 1 FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%') AS configured_path
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.prosecdef ORDER BY p.proname,args;
SELECT schemaname, count(*) AS policies FROM pg_policies WHERE schemaname IN ('public','storage') GROUP BY schemaname;
SELECT n.nspname, count(*) AS tables, count(*) FILTER (WHERE NOT c.relrowsecurity) AS rls_disabled
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('public','storage') AND c.relkind IN ('r','p') GROUP BY n.nspname;
ROLLBACK;
