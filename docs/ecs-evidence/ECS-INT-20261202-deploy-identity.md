# ECS-INT-20261202-deploy-identity — build target mismatch (MP-01 / G1, P0)

## Finding
The committed `.env` (added 2026-10-06 by `gpt-engineer-app[bot]`, commit 87643eb), `supabase/config.toml` and `tests/e2e/test_access_denial.py`
referenced Supabase project **`rzobfxuqxnqwlkbejtum`**. That project is **not** in the owner's Supabase organisation (list_projects shows only
`qanvrvgdqmobtegmwzfd` "IPSAS Project" and `sikkyanfesooqbapvrrv` BMK-ERP-Development) — consistent with a Lovable-managed backend.
The published careersimulation.org bundle uses `qanvrvgdqmobtegmwzfd` (injected by the publishing environment, not by the repo).
A local `npm run build` of the integration branch embedded `https://rzobfxuqxnqwlkbejtum.supabase.co` (verified in `.output`).
**Impact:** deploying main from source would have connected the production site to a database outside the owner's control.
The `.env` values are publishable (non-secret) keys only; no secret was exposed.

## Fix (branch `ecs/mp-01/deploy-identity-20261202`)
- `.env`, `supabase/config.toml`, `tests/e2e/test_access_denial.py` → `qanvrvgdqmobtegmwzfd` and its publishable key (the same public key already served by the live bundle).
- `scripts/release/verify-supabase-target.mjs` as `prebuild`: a build fails unless it targets the approved project or a localhost test stack (explicit `ECS_ALLOW_SUPABASE_TARGET` override only). Tests: `tests/unit/verify-supabase-target.test.ts` 3/3.
- Lovable note: if the Lovable editor preview depended on `rzobfxuqxnqwlkbejtum`, it will now point at the approved project. That is the intended MP-01 independence outcome; Lovable resources were not deleted.
