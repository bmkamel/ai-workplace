# PayPal Sandbox storage — development continuation

## Verified locally
- Starting HEAD: `11dfc10`; working tree was clean before this task.
- Proposed SQL: `db/proposed/0013_paypal_sandbox_storage.sql`.
- Separate per-admin price table and append-only browser-protected audit history; Sandbox-only environment constraint.
- Service-only save function checks the existing `bmk_internal.has_role(uuid, app_role)` helper and atomically saves prices with audit history.
- Disposable local PostgreSQL test: 16 assertions passed, including owner-admin reads, learner/anonymous denial, browser-write denial, invalid-price rejection, rejected Live environment and unchanged mock Live settings.
- Platform unit suite: 152/152 passed. No application code changed; no manual build/typecheck performed.

## Not activated
This is a staged proposal, not durable storage available to the running app. No hosted database was read or modified. Existing temporary Sandbox drafts and sync/checkout blocks remain unchanged.

## Blockers
1. An approved isolated development database is required before applying and connecting the proposed storage. Preview and published app currently share a database; do not apply this proposal there by default.
2. Sandbox plan creation, subscription and cancellation testing remain blocked pending that isolation, approved test prices and a reachable endpoint running matching code.
3. No secrets, actual prices, PayPal remote plans or settings were changed. No payment, publish or remote PayPal request was performed.

Run the local test as a non-root user with PostgreSQL tools available:
`bash tests/db/run_paypal_sandbox_storage.sh`

The test uses a temporary Unix-socket-only database and unsets hosted connection variables.