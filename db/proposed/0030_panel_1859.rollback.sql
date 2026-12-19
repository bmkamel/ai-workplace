begin;
drop function if exists public.acquire_marketplace_listing(uuid);
grant select, insert on public.marketplace_purchases to authenticated;
create policy "Buyers create purchases" on public.marketplace_purchases
  for insert with check (buyer_id = auth.uid());
grant select on public.marketplace_listings to anon, authenticated;
commit;
