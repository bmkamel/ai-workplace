-- Post-restore integrity fingerprint (counts only, no row contents).
select 'tables_public|' || count(*) from pg_tables where schemaname = 'public';
select 'tables_all|' || count(*) from pg_tables where schemaname not in ('pg_catalog','information_schema');
select 'public_no_rls|' || count(*) from pg_tables where schemaname = 'public' and not rowsecurity;
select 'policies_public|' || count(*) from pg_policies where schemaname = 'public';
select 'invalid_constraints|' || count(*) from pg_constraint where not convalidated;
select 'invalid_indexes|' || count(*) from pg_index where not indisvalid;
select 'functions_public|' || count(*) from pg_proc where pronamespace = 'public'::regnamespace;
select 'triggers|' || count(*) from pg_trigger where not tgisinternal;
select 'auth_users|' || count(*) from auth.users;
select 'storage_objects|' || count(*) from storage.objects;
select 'cron_active_jobs|' || coalesce((select count(*) from cron.job where active), 0)
 where to_regclass('cron.job') is not null;
select 'extensions|' || string_agg(extname || ' ' || extversion, ', ' order by extname) from pg_extension;
