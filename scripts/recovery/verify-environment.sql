-- Environment fingerprint for the isolated restore target (no data read).
select 'server_version|' || current_setting('server_version');
select 'available|' || name || '|' || coalesce(default_version,'') from pg_available_extensions
 where name in ('pg_net','pg_cron','supabase_vault','vector','pgcrypto','uuid-ossp','pg_stat_statements','pgsodium','pg_graphql','pgjwt')
 order by name;
select 'role|' || rolname from pg_roles
 where rolname in ('anon','authenticated','service_role','supabase_admin','authenticator','supabase_auth_admin','supabase_storage_admin')
 order by rolname;
select 'setting|cron.launch_active_jobs|' || current_setting('cron.launch_active_jobs', true);
