create table if not exists public.page_visibility (
  id uuid primary key default gen_random_uuid(),
  path text not null unique,
  label_ar text not null,
  label_en text not null,
  category text not null default 'app',
  is_visible boolean not null default true,
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

grant select on public.page_visibility to anon;
grant select, insert, update, delete on public.page_visibility to authenticated;
grant all on public.page_visibility to service_role;

alter table public.page_visibility enable row level security;

drop policy if exists "pv read all" on public.page_visibility;
create policy "pv read all" on public.page_visibility for select using (true);

drop policy if exists "pv admin write" on public.page_visibility;
create policy "pv admin write" on public.page_visibility for all to authenticated
  using (public.am_i_admin())
  with check (public.am_i_admin());