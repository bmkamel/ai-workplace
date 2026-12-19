-- STAGED, NOT APPLIED. Requires owner approval; test on isolated Postgres only (tests/db/living_workplace.sql).
create table if not exists public.workplace_decisions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  week int not null check (week >= 0),
  maker_id uuid not null,
  checker_id uuid,
  approver_id uuid,
  status text not null default 'pending' check (status in ('pending','checked','approved','rejected')),
  created_at timestamptz not null default now(),
  constraint checker_not_maker check (checker_id is null or checker_id <> maker_id),
  constraint approver_distinct check (approver_id is null or (approver_id <> maker_id and approver_id is distinct from checker_id))
);
