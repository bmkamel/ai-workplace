-- G2 cross-tenant isolation matrix. Runs ONLY on an isolated database rebuilt from migrations
-- (scripts/recovery/replay-migrations.sh) with synthetic users; never on production.
--
-- For every public table with a uuid user_id column:
--   1. seed one row owned by synthetic user A (generic values for required columns);
--   2. as A (authenticated): count own rows        -> positive control (a_read)
--   3. as B (authenticated): read / update / delete A's rows -> must be 0 for writes
--   4. as anon: read A's rows
-- Write leaks (b_update/b_delete > 0) are P0 and fail the run. Read leaks are listed for review,
-- because some tables are public by design (catalogues, verification pages).
\set ON_ERROR_STOP on
create temp table rls_matrix (tbl text primary key, seeded boolean, note text,
  a_read int, b_read int, b_update int, b_delete int, anon_read int);
grant all on rls_matrix to public;

do $m$
declare
  a uuid := 'aaaaaaaa-0000-4000-8000-00000000000a';
  b uuid := 'bbbbbbbb-0000-4000-8000-00000000000b';
  t record; c record; cols text; vals text; v text; ok boolean; why text;
  ar int; br int; bu int; bd int; nr int;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (a, 'authenticated', 'authenticated', 'ecs-a@example.invalid', '{}'::jsonb, now(), now()),
         (b, 'authenticated', 'authenticated', 'ecs-b@example.invalid', '{}'::jsonb, now(), now())
  on conflict (id) do nothing;

  for t in
    select c2.table_name from information_schema.columns c2
    join pg_tables pt on pt.schemaname = 'public' and pt.tablename = c2.table_name
    where c2.table_schema = 'public' and c2.column_name = 'user_id' and c2.udt_name = 'uuid'
    order by 1
  loop
    cols := ''; vals := ''; ok := true; why := null;
    for c in
      select col.column_name, col.udt_name, col.data_type,
             (select e.enumlabel from pg_type ty join pg_enum e on e.enumtypid = ty.oid
               where ty.typname = col.udt_name order by e.enumsortorder limit 1) as first_label
      from information_schema.columns col
      where col.table_schema = 'public' and col.table_name = t.table_name
        and (col.column_name = 'user_id' or (col.is_nullable = 'NO' and col.column_default is null
             and col.is_identity = 'NO' and col.is_generated = 'NEVER'))
      order by col.ordinal_position
    loop
      v := case
        when c.column_name = 'user_id' then quote_literal(a) || '::uuid'
        when c.first_label is not null then quote_literal(c.first_label) || '::' || quote_ident(c.udt_name)
        when c.udt_name = 'uuid' then 'gen_random_uuid()'
        when c.udt_name in ('text','varchar','bpchar','citext') then quote_literal('ecs-test')
        when c.udt_name in ('int2','int4','int8','numeric','float4','float8') then '1'
        when c.udt_name = 'bool' then 'false'
        when c.udt_name = 'date' then 'current_date'
        when c.udt_name in ('timestamptz','timestamp') then 'now()'
        when c.udt_name in ('jsonb','json') then quote_literal('{}') || '::' || c.udt_name
        when c.data_type = 'ARRAY' then quote_literal('{}')
        else null end;
      if v is null then ok := false; why := 'unsupported type ' || c.udt_name || ' for ' || c.column_name; exit; end if;
      cols := cols || case when cols = '' then '' else ', ' end || quote_ident(c.column_name);
      vals := vals || case when vals = '' then '' else ', ' end || v;
    end loop;

    if ok then
      begin
        execute format('insert into public.%I (%s) values (%s)', t.table_name, cols, vals);
      exception when others then ok := false; why := left(sqlerrm, 160);
      end;
    end if;

    ar := null; br := null; bu := null; bd := null; nr := null;
    if ok then
      -- A positive control
      perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', a::text, true);
      execute 'set local role authenticated';
      begin execute format('select count(*) from public.%I where user_id = $1', t.table_name) into ar using a;
      exception when insufficient_privilege then ar := -1; end;
      execute 'reset role';
      -- B attacks A's rows
      perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', b::text, true);
      execute 'set local role authenticated';
      begin execute format('select count(*) from public.%I where user_id = $1', t.table_name) into br using a;
      exception when insufficient_privilege then br := -1; end;
      begin
        execute format('update public.%I set user_id = user_id where user_id = $1', t.table_name) using a;
        get diagnostics bu = row_count;
      exception when insufficient_privilege or check_violation or raise_exception then bu := -1; end;
      begin
        execute format('delete from public.%I where user_id = $1', t.table_name) using a;
        get diagnostics bd = row_count;
        if bd > 0 then raise exception 'ecs_undo_delete'; end if;
      exception
        when raise_exception then if sqlerrm <> 'ecs_undo_delete' then bd := -1; end if;
        when insufficient_privilege or check_violation or foreign_key_violation then bd := -1;
      end;
      execute 'reset role';
      -- anon
      perform set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
      perform set_config('request.jwt.claim.sub', '', true);
      execute 'set local role anon';
      begin execute format('select count(*) from public.%I where user_id = $1', t.table_name) into nr using a;
      exception when insufficient_privilege then nr := -1; end;
      execute 'reset role';
    end if;
    insert into rls_matrix values (t.table_name, ok, why, ar, br, bu, bd, nr);
  end loop;
end $m$;

\echo '--- seeded tables: cross-tenant results (-1 = denied by privilege/guard) ---'
select tbl, a_read, b_read, b_update, b_delete, anon_read from rls_matrix where seeded order by tbl;
\echo '--- not seeded (generic seed impossible: FK/check/type) ---'
select tbl, note from rls_matrix where not seeded order by tbl;
\echo '--- SUMMARY ---'
select 'tables_with_user_id|' || count(*) from rls_matrix;
select 'seeded|' || count(*) filter (where seeded) from rls_matrix;
select 'write_leaks|' || count(*) filter (where b_update > 0 or b_delete > 0) from rls_matrix;
select 'cross_user_read|' || count(*) filter (where b_read > 0) from rls_matrix;
select 'anon_read|' || count(*) filter (where anon_read > 0) from rls_matrix;
select 'write_leak_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where b_update > 0 or b_delete > 0;
select 'cross_user_read_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where b_read > 0;
select 'anon_read_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where anon_read > 0;
