# Isolated staging — runbook and evidence gate (Group 1 / IR-03)

State at 2026-12-19 23:04 Dubai: **no isolated staging exists** (gate re-run this
batch: `isolated: false`, stagingRef null, exit 1; productionRef present). Lovable preview and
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

1. Owner creates a separate free Supabase project (owner account, distinct
   ref). Free tier (checked 2026-12-19): 2 active projects, 500 MB database
   each, pauses after ~1 week of low activity, **no automatic backups** —
   staging must therefore keep its own pg_dump copies (step 6). This is the
   exact blocker: no separate Supabase project/credentials exist for the
   agent, and Lovable Cloud preview+production share one database; creating
   the project is an owner-account action, zero Lovable credits.
2. Apply `supabase/migrations/*` (84 files) in order, then the live-applied
   proposed set `db/proposed/0016, 0021, 0022, 0023, 0025–0032` in numeric
   order (no 0024 exists; 0028 before 0029 — 0029 supersedes its
   `guard_payroll_item` body, never re-apply 0028 after 0029). They are live
   in production but not in Drizzle history; staging must match production
   guards. Verify with the same catalog + rolled-back negative tests
   recorded in `docs/AI_STATE.md` (anon denied, authenticated SELECT-only
   on server-written tables).
3. Seed synthetic data only; create the named test graduate there.
4. Point a preview deployment's `VITE_SUPABASE_URL` /
   `VITE_SUPABASE_PUBLISHABLE_KEY` at staging; keep production untouched.
5. Run the evidence gate above, then the graduate-journey harness
   (`tests/e2e/graduate_journey.py`) against the staging origin.
6. Backup/restore rehearsal (evidence, not a claim): on staging only,
   `pg_dump --format=custom --no-owner "$STAGING_DB_URL" -f staging.dump`,
   restore into a disposable database
   (`createdb restore_check && pg_restore --no-owner -d restore_check staging.dump`),
   then compare counts of tables, RLS policies, guard triggers and grants
   against production catalog queries, run the rolled-back negative tests,
   and record dump size, restore duration and counts in AI_STATE. Until a
   staging project exists this cannot run; the earlier local PostgreSQL 16
   stub rehearsal (0016/0021/0022, pg_dump+restore verified) is SQL proof
   only, not production backup/restore proof. Production backup itself is
   Lovable Cloud-managed; no agent-accessible production dump route exists
   at zero credits — do not claim one.

Until step 1 exists, ACCEPTED stays 0 and IR-03/IR-18 stay open; the
owner-approved named production test account remains the only live-journey
route, with cleanup afterwards.
