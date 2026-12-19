# Group 1 close-out batch — 2026-12-19 (zero Lovable credits)

- Live catalog: 190 public tables, 292 policies, 101 triggers; all public tables RLS-enabled.
- Real residual fixed live: certificates_public (security_invoker view) had anon/authenticated INSERT/UPDATE/DELETE grants; revoked (0034), verified SELECT-only for anon/authenticated.
- Schema backup/restore rehearsal: live public schema exported from catalog (191 relations incl. view; custom enum/vector types mapped to text for rehearsal only), loaded into isolated local PostgreSQL 16, pg_dump taken, restored into a fresh database, restored public table count 191. Backup sha256 20a81cd12f1aca4351cb42a9704fc2ee9fe7e320f0cce9febf7e7b96908152eb. This proves schema restore mechanics, not a full production data restore.
- Isolated staging: NOT created. No Supabase connector/account access is available to the agent; creating the free staging project requires the owner Supabase account (exact steps in docs/staging-isolation-runbook.md). Preview/production still share one Lovable Cloud database.
- Panel: last rerun 22:32, 15 findings classified, real residuals fixed in PR #237/#239 and 0034; fresh panel rerun after publish required, zero NOT claimed.
- SME PENDING, video 0, subscriptions OFF, ACCEPTED 0.
