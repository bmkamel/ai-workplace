-- 0030: panel 2026-12-19 18:59 Dubai. Live negative tests (rolled back):
-- anon career_levels/work_tasks DENIED 42501 (already closed by 0027);
-- authenticated self-purchase of own 999-credit listing at price 0 ALLOWED
-- (real gap: client inserted marketplace_purchases with chosen price, no
-- debit). Fix: purchases are server/RPC-only; price comes from the listing;
-- owner cannot buy own listing; paid listings refused while points/payment
-- are disabled (free listings only); listing payload no longer client-readable.
-- Apply via Lovable database tool after publish, zero credits. NOT Drizzle.
begin;
revoke all on public.marketplace_purchases from anon, authenticated;
grant select on public.marketplace_purchases to authenticated;
drop policy if exists "Buyers create purchases" on public.marketplace_purchases;
drop policy if exists "Buyers see own purchases" on public.marketplace_purchases;
create policy "Buyers see own purchases" on public.marketplace_purchases
  for select to authenticated using (buyer_id = auth.uid());

revoke select, insert, update, delete on public.marketplace_listings from anon, authenticated;
grant insert (owner_id, kind, title, description, price_credits, cover_url, is_published),
      update (kind, title, description, price_credits, cover_url, is_published)
  on public.marketplace_listings to authenticated;
grant select (id, owner_id, kind, title, description, price_credits, cover_url,
              is_published, rating, downloads, created_at, updated_at)
  on public.marketplace_listings to authenticated;
drop policy if exists "Published listings visible to all" on public.marketplace_listings;
create policy "Published listings visible to authenticated" on public.marketplace_listings
  for select to authenticated using (is_published or owner_id = auth.uid());

create or replace function public.acquire_marketplace_listing(_listing_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare l record; uid uuid := auth.uid(); pid uuid;
begin
  if uid is null then raise exception 'Authentication required'; end if;
  select * into l from public.marketplace_listings where id = _listing_id for update;
  if not found or not l.is_published then raise exception 'Listing not available'; end if;
  if l.owner_id = uid then raise exception 'You cannot purchase your own listing'; end if;
  if coalesce(l.price_credits,0) > 0 then
    raise exception 'Paid marketplace purchases are not enabled yet';
  end if;
  insert into public.marketplace_purchases(listing_id, buyer_id, price_credits)
  values (_listing_id, uid, 0)
  on conflict (listing_id, buyer_id) do nothing returning id into pid;
  if pid is not null then
    update public.marketplace_listings set downloads = coalesce(downloads,0)+1 where id = _listing_id;
  end if;
  return jsonb_build_object('ok', true, 'already_owned', pid is null, 'price_credits', 0);
end $$;
revoke execute on function public.acquire_marketplace_listing(uuid) from public, anon;
grant execute on function public.acquire_marketplace_listing(uuid) to authenticated;
commit;
