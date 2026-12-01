# ECS MP-02 isolated RLS evidence — 2026-12-01

Scope: Career Simulation only. Test database: local PostgreSQL 18.7 restored from the verified Career backup through a Unix socket with no TCP listener. No production write.

## Executed evidence

Two restored non-admin users were selected without exposing their identifiers in this record. Synthetic rows were created inside one transaction and fully rolled back.

Verified for both users:
- `profiles`: each user can read their own profile and cannot read the other user profile.
- `work_tasks`: each user can read their own synthetic task, cannot read the other user's task, and an attempted UPDATE of the other user's task affects zero rows.
- `gov_entities`: each owner can read their own synthetic entity and cannot read the other user's entity.
- Earlier FL-company test also passed owner/member isolation in both directions.

Command result: `MP-02 expanded two-user RLS test passed: profiles/work_tasks/gov_entities`.

The MP-02 security hardening candidate was separately executed on the same isolated restored database and rolled back successfully, including secret-table, academy-answer and sensitive-RPC assertions.

## Limits

This is strong representative RLS evidence, not exhaustive proof for every one of ~190 public tables. Production DDL was not changed. Full G2 remains open pending remaining security checks, final migration review, CI/browser acceptance, and approval of the database hardening migration.
