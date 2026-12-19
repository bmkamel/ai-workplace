# Isolated staging — runbook and evidence gate (Group 1 / IR-03)

State at 2026-12-19: **no isolated staging exists.** Lovable preview and
production share one Lovable Cloud database, so authenticated E2E and the
clean-graduate journey cannot run against preview without writing to
production. Local PostgreSQL rehearsals (migrations 0016/0021/0022) prove
SQL behaviour only; they are not a staging environment.

## Evidence gate (implemented)

`scripts/verify-staging-isolation.mjs` + pure guard
`src/lib/staging-isolation.ts` (unit-tested) refuse, with exit 1:

- staging URL absent or unrecognisable (today's state),
- staging Supabase project ref equal to production's (`.env`
  `VITE_SUPABASE_URL`),
- staging origin equal to the production origin.

Run before every staging E2E / clean-account journey:

```bash
BMK_STAGING_SUPABASE_URL=https://<staging-ref>.supabase.co \
BMK_STAGING_ORIGIN=https://<staging-origin> \
node scripts/verify-staging-isolation.mjs
```

Only an `isolated: true` JSON output counts as staging evidence. Keys are
never printed; only project refs.

## Free provisioning route (owner action, no Lovable credits)

1. Create a separate free Supabase project (owner account) — distinct ref.
2. Apply `supabase/migrations/*` in order, then the live-applied proposed
   set `db/proposed/0016, 0021–0027` (they are live in production but not
   in Drizzle history; staging must match production guards).
3. Seed synthetic data only; create the named test graduate there.
4. Point a preview deployment's `VITE_SUPABASE_URL` /
   `VITE_SUPABASE_PUBLISHABLE_KEY` at staging; keep production untouched.
5. Run the evidence gate above, then the graduate-journey harness
   (`tests/e2e/graduate_journey.py`) against the staging origin.
6. Restore rehearsal: `pg_dump` staging, restore into a disposable
   database, verify guard triggers/policies counts match production.

Until step 1 exists, ACCEPTED stays 0 and IR-03/IR-18 stay open; the
owner-approved named production test account remains the only live-journey
route, with cleanup afterwards.
