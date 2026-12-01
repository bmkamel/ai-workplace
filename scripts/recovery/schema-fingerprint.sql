-- Schema fingerprint comparable with production (counts + column signature).
select 'public_tables|' || count(*) from pg_tables where schemaname='public';
select 'public_policies|' || count(*) from pg_policies where schemaname='public';
select 'public_functions|' || count(*) from pg_proc where pronamespace='public'::regnamespace;
select 'public_triggers|' || count(*) from pg_trigger t join pg_class c on c.oid=t.tgrelid where not t.tgisinternal and c.relnamespace='public'::regnamespace;
select 'public_indexes|' || count(*) from pg_indexes where schemaname='public';
select 'public_enums|' || count(*) from pg_type where typnamespace='public'::regnamespace and typtype='e';
select 'tables_with_user_id|' || count(*) from information_schema.columns where table_schema='public' and column_name='user_id';
select 'public_no_rls|' || count(*) from pg_tables where schemaname='public' and not rowsecurity;
select 'columns_md5|' || md5(string_agg(table_name||'.'||column_name||':'||data_type, ',' order by table_name, column_name)) from information_schema.columns where table_schema='public';
