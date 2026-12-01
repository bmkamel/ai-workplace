-- Object inventory for drift comparison with production (names/signatures only, no data).
select 'table|' || tablename from pg_tables where schemaname = 'public'
union all select 'function|' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
  from pg_proc p where p.pronamespace in ('public'::regnamespace) and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
union all select 'function|bmk_internal.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')'
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'bmk_internal'
union all select 'trigger|' || c.relname || '.' || t.tgname from pg_trigger t join pg_class c on c.oid = t.tgrelid where not t.tgisinternal and c.relnamespace = 'public'::regnamespace
union all select 'index|' || indexname from pg_indexes where schemaname = 'public'
union all select 'policy|' || tablename || '.' || policyname from pg_policies where schemaname = 'public'
order by 1;
