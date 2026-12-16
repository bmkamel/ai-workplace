# Country entitlement model

Owner decision (2026-12-16): the user chooses a country; a subscription
includes **one primary country pack**; **additional countries are paid
add-ons** later. Paid subscriptions are still **off**
(`PAID_SUBSCRIPTIONS_ENABLED=false`), so during launch every pack is free,
nothing is charged, and no pack is gated. `src/lib/country-entitlement.ts`
is the single gate to flip at paid launch.

## What a pack drives
Tax / zakat / VAT (e.g. Saudi zakat, no zakat in UAE, Egypt VAT 14%),
social insurance & pensions (GOSI, Egypt 18.75/11%, UAE GPSSA), labour &
end-of-service, chart-of-accounts notes, filing calendar, dialect/language
defaults for video & AI voice (Egyptian/Saudi/Emirati…), and simulator
defaults (currency, VAT rate/accounts, corporate tax) via
`getCountrySimulationProfile`.

## Pricing model (documented, not charged)
- Included: 1 primary country per subscription.
- Add-on: USD 4/month or USD 36/year per additional country.
- Institutions: primary country in contract; extra countries at a
  discounted per-seat rate agreed in contract.
Final prices are set at paid launch with the legal entity; these figures
are the working model, not a published offer.

## Rollout order
Egypt → Saudi → UAE → Kuwait/Qatar/Oman/Bahrain → remaining Arab
(Jordan, Lebanon, Syria, Iraq, Yemen, Palestine, Libya, Tunisia, Algeria,
Morocco, Sudan — deep packs merged 2026-12-16) → Europe → USA → Canada.
