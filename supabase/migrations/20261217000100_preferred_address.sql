-- Preferred form of address (first name / formal title). Apply via managed path only.
alter table public.profiles add column if not exists preferred_name text;
alter table public.profiles add column if not exists address_title text check (address_title in ('ustadh','ustadha','none'));
