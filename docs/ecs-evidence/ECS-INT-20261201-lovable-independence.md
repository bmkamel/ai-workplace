# ECS MP-01/02 auth/build independence candidate — 2026-12-01
Base: d6c39f281ac1b2e3ad70ab57093b5523f895b83d. PR: #7 (draft).
Scope: Career Simulation only.

Implemented candidate changes:
- Auth route now calls Supabase auth.signInWithOAuth directly.
- Browser Supabase client uses its native persisted session storage and URL session detection; Lovable preview broker removed.
- Lovable Cloud Auth and Lovable Vite packages removed from package.json and the workspace dependency section of bun.lock.
- Bun tarball URLs formerly pinned to the Lovable package cache were rewritten to registry.npmjs.org while preserving locked versions and integrity strings.
- Native Vite config uses TanStack Start, Vite React, Tailwind, tsconfig paths and Nitro; Nitro production preset is cloudflare_module.
- Existing paid-launch fail-closed changes are included from the parent branch.
- A static independence gate and GitHub validation workflow were added.

Acceptance status:
IMPLEMENTED candidate only. No production deployment or DB write. OAuth provider configuration, frozen install, typecheck, unit test and production build still require CI/runtime verification. G1/G2 OPEN. PR remains draft and must not merge on documentation alone.
Rollback: close PR / leave branch unmerged.
