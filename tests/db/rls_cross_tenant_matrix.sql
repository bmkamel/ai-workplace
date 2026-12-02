-- G2 cross-tenant isolation matrix (enhanced: FK-aware multi-pass seeding).
-- Runs ONLY on an isolated database rebuilt from migrations
-- (scripts/recovery/replay-migrations.sh) with synthetic users; never on production.
--
-- For every public table with a uuid user_id column:
--   1. pre-seed lookup/reference rows needed as FK targets
--   2. multi-pass topological seed: each pass inserts rows whose FK parents exist
--   3. as A (authenticated): count own rows        -> positive control (a_read)
--   4. as B (authenticated): read / update / delete A's rows -> must be 0 for writes
--   5. as anon: read A's rows
-- Write leaks (b_update/b_delete > 0) are P0 and fail the run.
\set ON_ERROR_STOP on
create temp table rls_matrix (tbl text primary key, seeded boolean, note text,
  a_read int, b_read int, b_update int, b_delete int, anon_read int);
grant all on rls_matrix to public;

-- =========================================================================
-- PHASE 0: Pre-seed lookup / reference rows that FK-constrained user_id
--          tables need. These tables typically have NO user_id column.
-- =========================================================================
do $lookup$
declare
  ecs_id uuid := 'eeeeeeee-0000-4000-8000-000000000ecs';
begin
  -- countries
  insert into public.countries (id, name, code)
  values (ecs_id, 'ECS-Test', 'XT')
  on conflict (id) do nothing;

  -- industries
  insert into public.industries (id, name)
  values (ecs_id, 'ECS-Test-Industry')
  on conflict (id) do nothing;

  -- job_levels
  insert into public.job_levels (id, title_en, title_ar, level_order)
  values (ecs_id, 'ECS-Level', 'مستوى-اختبار', 1)
  on conflict (id) do nothing;

  -- job_grades
  insert into public.job_grades (id, grade_name, min_salary, max_salary)
  values (ecs_id, 'ECS-Grade', 1000, 9000)
  on conflict (id) do nothing;

  -- achievement_types
  begin
    insert into public.achievement_types (id, name, description, xp_reward)
    values (ecs_id, 'ECS-Achievement', 'test', 10)
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- competencies
  begin
    insert into public.competencies (id, name, category)
    values (ecs_id, 'ECS-Competency', 'test')
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- subscription_plans
  begin
    insert into public.subscription_plans (id, name, price, billing_cycle, features, is_active)
    values (ecs_id, 'ECS-Plan', 0, 'monthly', '[]'::jsonb, false)
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- simulation_scenarios
  begin
    insert into public.simulation_scenarios (id, title, description, difficulty_level, category)
    values (ecs_id, 'ECS-Scenario', 'test', 'beginner', 'test')
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- office_exercises
  begin
    insert into public.office_exercises (id, title, description, type, difficulty)
    values (ecs_id, 'ECS-Exercise', 'test', 'task', 'beginner')
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- gfs_coa_accounts
  begin
    insert into public.gfs_coa_accounts (id, code, name, account_type)
    values (ecs_id, 'ECS-01', 'ECS-GFS', 'revenue')
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- career_levels
  begin
    insert into public.career_levels (id, name, level_order)
    values (ecs_id, 'ECS-Career', 1)
    on conflict (id) do nothing;
  exception when undefined_column or undefined_table then null;
  end;

  -- academy_lessons (may have user_id — seed a row anyway for quiz FK)
  -- academy_quizzes likewise
  -- These are handled in the main loop.

exception when others then
  raise notice 'lookup pre-seed warning: %', sqlerrm;
end $lookup$;

-- =========================================================================
-- PHASE 1-N: Multi-pass topological seeding + cross-tenant tests
-- =========================================================================
do $m$
declare
  a uuid := 'aaaaaaaa-0000-4000-8000-00000000000a';
  b uuid := 'bbbbbbbb-0000-4000-8000-00000000000b';
  ecs_ref uuid := 'eeeeeeee-0000-4000-8000-000000000ecs';
  t record; c record; fk record;
  cols text; vals text; v text; ok boolean; why text;
  ar int; br int; bu int; bd int; nr int;
  pass int; progress int; prev int; max_passes int := 5;
  all_tables text[];
  seeded_tables text[] := '{}';
  pending_tables text[];
begin
  -- Create synthetic users
  insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
  values (a, 'authenticated', 'authenticated', 'ecs-a@example.invalid', '{}'::jsonb, now(), now()),
         (b, 'authenticated', 'authenticated', 'ecs-b@example.invalid', '{}'::jsonb, now(), now())
  on conflict (id) do nothing;

  -- Collect all public tables with uuid user_id
  select array_agg(c2.table_name order by c2.table_name) into all_tables
  from information_schema.columns c2
  join pg_tables pt on pt.schemaname = 'public' and pt.tablename = c2.table_name
  where c2.table_schema = 'public' and c2.column_name = 'user_id' and c2.udt_name = 'uuid';

  pending_tables := all_tables;

  -- Multi-pass: each pass tries to seed tables whose FK parents are already seeded
  for pass in 1..max_passes loop
    prev := array_length(seeded_tables, 1);
    if prev is null then prev := 0; end if;
    progress := 0;

    for t in
      select unnest(pending_tables) as table_name
    loop
      -- Skip already seeded
      if t.table_name = any(seeded_tables) then continue; end if;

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
        v := null;

        -- Check if this column is an FK to another public table
        if c.udt_name = 'uuid' and c.column_name <> 'user_id' then
          for fk in
            select ccu.table_name as ref_table
            from information_schema.table_constraints tc
            join information_schema.key_column_usage kcu
              on kcu.constraint_name = tc.constraint_name and kcu.constraint_schema = tc.constraint_schema
            join information_schema.constraint_column_usage ccu
              on ccu.constraint_name = tc.constraint_name and ccu.constraint_schema = tc.constraint_schema
            where tc.constraint_type = 'FOREIGN KEY'
              and tc.table_schema = 'public'
              and tc.table_name = t.table_name
              and kcu.column_name = c.column_name
            limit 1
          loop
            -- FK to a user_id table: use user A's row if parent is seeded
            if fk.ref_table = any(seeded_tables) then
              v := '(select id from public.' || quote_ident(fk.ref_table)
                   || ' where user_id = ' || quote_literal(a) || '::uuid limit 1)';
            -- FK to a lookup table (no user_id): use the pre-seeded ECS ref row
            elsif not (fk.ref_table = any(all_tables)) then
              v := '(select id from public.' || quote_ident(fk.ref_table)
                   || ' limit 1)';
            -- FK to an unseeded user_id table: defer to next pass
            else
              ok := false;
              why := 'FK ' || c.column_name || ' -> ' || fk.ref_table || ' (not yet seeded, pass ' || pass || ')';
              exit;
            end if;
          end loop;
        end if;

        -- Standard value generators (when not an FK)
        if v is null then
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
        end if;

        if v is null then ok := false; why := 'unsupported type ' || c.udt_name || ' for ' || c.column_name; exit; end if;
        cols := cols || case when cols = '' then '' else ', ' end || quote_ident(c.column_name);
        vals := vals || case when vals = '' then '' else ', ' end || v;
      end loop;

      if not ok then
        -- Only record failure on the last pass
        if pass = max_passes then
          insert into rls_matrix values (t.table_name, false, why, null, null, null, null, null)
          on conflict (tbl) do nothing;
        end if;
        continue;
      end if;

      -- Attempt insert
      begin
        execute format('insert into public.%I (%s) values (%s)', t.table_name, cols, vals);
        seeded_tables := seeded_tables || t.table_name;
        progress := progress + 1;
      exception when others then
        if pass = max_passes then
          insert into rls_matrix values (t.table_name, false, left(sqlerrm, 160), null, null, null, null, null)
          on conflict (tbl) do nothing;
        end if;
      end;
    end loop;

    raise notice 'pass %: seeded % new tables (total %)', pass, progress,
      coalesce(array_length(seeded_tables, 1), 0);

    -- Early exit if no progress
    if progress = 0 and pass > 1 then exit; end if;
  end loop;

  -- =========================================================================
  -- PHASE 2: Cross-tenant attack tests for all seeded tables
  -- =========================================================================
  for t in
    select unnest(seeded_tables) as table_name
  loop
    ar := null; br := null; bu := null; bd := null; nr := null;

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

    insert into rls_matrix values (t.table_name, true, null, ar, br, bu, bd, nr)
    on conflict (tbl) do update set seeded = true, a_read = ar, b_read = br,
      b_update = bu, b_delete = bd, anon_read = nr, note = null;
  end loop;
end $m$;

\echo '--- seeded tables: cross-tenant results (-1 = denied by privilege/guard) ---'
select tbl, a_read, b_read, b_update, b_delete, anon_read from rls_matrix where seeded order by tbl;
\echo '--- not seeded (FK/check/type constraint) ---'
select tbl, note from rls_matrix where not seeded order by tbl;
\echo '--- SUMMARY ---'
select 'tables_with_user_id|' || count(*) from rls_matrix;
select 'seeded|' || count(*) filter (where seeded) from rls_matrix;
select 'not_seeded|' || count(*) filter (where not seeded) from rls_matrix;
select 'write_leaks|' || count(*) filter (where b_update > 0 or b_delete > 0) from rls_matrix;
select 'cross_user_read|' || count(*) filter (where b_read > 0) from rls_matrix;
select 'anon_read|' || count(*) filter (where anon_read > 0) from rls_matrix;
select 'write_leak_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where b_update > 0 or b_delete > 0;
select 'cross_user_read_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where b_read > 0;
select 'anon_read_tables|' || coalesce(string_agg(tbl, ',' order by tbl), '') from rls_matrix where anon_read > 0;
