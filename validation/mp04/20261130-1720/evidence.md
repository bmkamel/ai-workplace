# ECS-ACC-20261130-1720
Base: 97ef9f53a278cb6776aa815c26cc32c88524ad7c
Approved reference: 94504ba98d7848b7add0bf5fc83597d327d54330
Claim: validation/mp04/20261130-1720/ only. Shared ledger read on ecs/mp-01/validation-20261130-1656; integration owner to reconcile this append-only record.
MP-04 / G4: independent synthetic accounting oracle committed at 9930ce47d8f64933b06c3b14613ed02cc8cbc28a. Covers purchase, sale, inventory cost, collection, payment, payroll, assets, depreciation reversal, closing and statements. Amounts integer minor units; VAT 5% synthetic assumption. Expected profit 12200, assets 113700, liabilities 1500, equity including profit 112200.
Command: node --test validation/mp04/20261130-1720/accounting-oracle.test.cjs
Execution status: NOT RUN in CI or isolated database. Not production engine evidence. Ownership, concurrency, idempotency, period enforcement, FX and four prior entries/triggers remain unverified. MP-07/G7 and ECS-S12-07/S12-13 remain open.
PR #6 homepage only; MP-01 ledger and MP-02 ACL branch observed. Historical runs and Batch 24+ bytes not retrieved; no claim of exhaustive conflict clearance. No PR opened because existing workflows may target production. No merge/deployment/database changes. Dependencies: G1/G2, isolated restore, engine adapter, verified CI. Rollback: revert these two commits on this branch only; no runtime changes.
