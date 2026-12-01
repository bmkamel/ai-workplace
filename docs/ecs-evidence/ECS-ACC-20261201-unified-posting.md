# ECS-ACC-20261201-unified-posting — MP-04 / G4

Branch `ecs/mp-04/atomic-posting-20261201` (base main `7cef7ad`).

## Production change (2026-12-01)
`db/proposed/0012_journal_posted_immutability.sql` (sha256 `885b0bcd…f5ba80`) applied as migration `mp04_0012_journal_posted_immutability`.
Pre-checks: tests/db `run_journal_immutability.sh` 14/14 PASS, `run_journal_live_schema.sh` 40/40 PASS; production data 4 posted entries, 0 unbalanced, 0 without lines.
Live verification as an authenticated owner (single transaction, rolled back; entries before=4 after=4):
`update_header=blocked delete_header=blocked update_lines=blocked append_lines=blocked unbalanced=blocked balanced_post=ok reversal=ok`.
Rollback: `db/proposed/0012_journal_posted_immutability.rollback.sql` (non-destructive).

## Defects found and fixed in code (not yet deployed)
| ID | Defect | Fix |
|---|---|---|
| ACC-01 (P0) | 8 ERP simulator postings (SAP FB60/FB70/MIGO, Oracle, Dynamics, QuickBooks, Odoo, NetSuite, Workday/Sage/... via `postVendorBillJE`) inserted header and lines in two requests; failures left a posted header without lines, several ignored line-insert errors | All go through `src/lib/journal-posting.ts` → existing DB RPC `erp_post_journal_entry` (single transaction, ownership + cents balance in DB) |
| ACC-02 (P0) | Tax posted to **2100 "Short-term Bank Loans"** instead of VAT accounts | Input VAT → 1150, Output VAT → 2050 (`COA` constants) |
| ACC-03 (P0) | QuickBooks / Odoo / NetSuite customer invoices debited **1200 Inventory** as "AR" | Sales debit 1100 Accounts Receivable |
| ACC-04 (P1) | Float tax arithmetic (`amount * rate / 100`) produced sub-cent values; now rejected by DB guard | Integer-cent tax per line, balanced by construction |
| ACC-05 (P1) | Tax silently dropped when VAT account missing → unbalanced entry | Explicit error asking to seed COA |

Production data check: 0 lines posted to 2100 and 0 AR lines on 1200 → no historical correction needed. All 4 users with a COA have 1150 and 2050.

## Tests
- `tests/unit/journal-posting.test.ts` 9/9 PASS (purchase/sale lines, zero tax, missing VAT, multi-line fractional rates, float drift, invalid lines, RPC called once / never on invalid input, DB rejection surfaced).
- Full unit suite: 236 passed, 1 failed (`dev-studio-github.test.ts > sends gateway headers…`) — fails identically on unmodified main in this container; passed in CI run 46646843568, so environment-specific. Not related to this change.
- `tsc --noEmit`: 0 errors. ESLint on changed files: clean.

## Still open for G4
Independent accounting-cycle verification (trial balance and statements recomputed independently), periods/closing, multi-currency, AR/AP subledger reconciliation, idempotency key for retried postings, document-table inserts (invoice registers) still happen after the JE in a separate request.
