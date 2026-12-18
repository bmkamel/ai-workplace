# Baz response to ChatGPT independent audit (2026-12-17)

Audit: docs/reviews/independent-release-audit-20261217.md (IR-01..IR-19).
Baz opinion: the audit is strong and honest in most findings; Baz agrees with
OBJECT to paid commercial launch / unrestricted marketing now. Strongest hits:
aging/VAT defects (IR-04/05), missing server-side evidence (IR-07/08), no
clean graduate journey proof (IR-18), unverified live AI/video (IR-12/13).
Caveat: some items are unconfirmed risks, not proven defects; execution must
separate observed defects from risks before spending effort.

## Closure batches (Egypt/UAE first, no Europe/foreign packs without owner permission)
- Batch 1 (this PR): IR-04 aging FIFO allocation + as-of cutoff; IR-05
  period-specific VAT return clearing both 2050/1150 to 2051, repeat refused;
  IR-14 monetization doc synced to published legal pages + non-refundable
  decision; IR-19 foreign issues #87/#93/#94 marked blocked/deferred.
- Batch 2: IR-08 journal scoring (unbalanced capped at 49 and cannot pass;
  material extra accounts reduce score and block passing) + AI grading
  failure returns NOT_GRADED, is not persisted as an attempt, awards no XP.
- Batch 3: IR-02 public-route smoke — H1 and per-page expected-content
  assertions (incl. /pricing, /terms, /privacy, /refund-policy), mobile
  viewport pass on critical pages, accessibility warnings surfaced,
  negative unknown-route 404 check. Docs-only CI labelling was attempted
  but GitHub App lacks workflow-file permission (403 creating tree with
  .github/workflows/qa-smoke.yml); that labelling remains open. Authenticated E2E remains NOT RUN until
  isolated staging exists (IR-03/IR-18); IR-02 is not claimed fully closed.
- Batch 4: IR-01 traceability — all 136 requirements carry owner,
  dependencies, acceptance test, gate and release scope; CI validator
  rejects claimed statuses without evidence and TESTED/DEPLOYED/ACCEPTED
  without a PR/commit reference. Honest counts: UNVERIFIED 107,
  IMPLEMENTED 11, TESTED 14, DEPLOYED 4, ACCEPTED 0; pre-launch 72/101
  still UNVERIFIED. The ~62% estimate is not derived from the matrix and
  is not a release metric. Owner confirmation of scopes/NOT_APPLICABLE
  remains open. See docs/reviews/ir-01-traceability-20261218.md.
- Batch 5: IR-07 partial — assessed country tasks graded server-side
  (practice:country:* evidence rows + envelope, idempotent submissionId,
  no expected-answer leak on wrong attempts, cross-device solved state;
  browser no longer decides correctness). Still open within IR-07: ERP
  simulator ledger events, career-track mocks, proposed migration 0016
  columns/unique index (owner approval; shared preview/prod database).
- Next:
  IR-10/11 Egypt+UAE workflow matrix;
  IR-12/13 live AI/video proof; IR-03/15/16/17/18 owner/legal/infra gates.
