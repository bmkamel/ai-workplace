# Task-first MVP unit — «المهمة أولاً، والقراءة داخل المهمة»

Owner-approved 2026-12-19 following
`interactive-learning-tools-review-2026-12-19.md`. First complete learning
loop, built as one deep unit instead of more reading pages.

## Unit and country choice

Supplier invoice + VAT + approval, **UAE**. The review recommended exactly
this slice (invoice, VAT, reconciliation/approval, one of Egypt/Saudi/UAE).
UAE chosen because it is an equal-focus Arab pack and its single standard
VAT rate (5%, Federal Tax Authority) makes deterministic grading exact
while the skill — recoverable input VAT (1150), inventory at net (1200),
payable at gross (2010), three-way match, separation of duties — transfers
to Egypt/Saudi variants. SME sign-off remains PENDING platform-wide and is
stated in the UI; no rule is marketed as SME-approved.

## The loop (`/task-first`, authenticated)

1. **Inbox task** from the manager with invoice, PO/GRN match facts.
2. **ERP execution**: three-line journal with seeded-chart accounts.
3. **Excel execution**: embedded grid, VAT by auditable formula in B3.
4. **Approval decision**: route to manager vs self-approve vs reject.
5. **Deterministic server correction** (`gradeTaskSubmission`) with
   weighted checks and named error diagnoses (VAT expensed/omitted,
   output-VAT misuse, net payable, gross inventory, imbalance, formula
   missing/wrong, SoD breach, rejecting a matched invoice). Client score
   is never accepted.
6. **Socratic hint ladder** (guided stage only, 4 levels, strictly
   sequential, counted as assistance evidence). The AI gateway may
   rephrase the approved hint as a guiding question under a constrained
   prompt; it never receives case amounts, output containing them is
   rejected, and any provider failure falls back to the deterministic
   hint labelled `aiUsed: false` in UI and evidence.
7. **Unaided transfer case**: different supplier/amounts, hints refused
   server-side, gated on passing the guided task.
8. **Explanation**: deterministic bilingual concept rubric (recoverable
   VAT, gross payable, match/SoD), gated on passing transfer.
9. **FSRS review**: DSR-model scheduling (published FSRS-4.5 default
   weights, retention 0.90) from score + hints; review case unlocks only
   when due, enforced server-side. Assisted success schedules sooner than
   unaided success.
10. **Competency evidence**: every stage/hint/explanation persists in the
    existing `mini_challenge_attempts` table under `task-first:*` keys
    with skills, checks, diagnoses, hints, FSRS card and
    `credential_eligible: false`. **No new schema, no production DDL.**
    Documented training evidence, not external accreditation.

Bilingual formal Arabic/English, RTL/LTR via the language provider,
labelled controls, fieldset/radio approval, `aria-live` results, 44px
touch targets, responsive table scroll on mobile.

## Honest limits

- FSRS parameters are published defaults, not fitted to BMK learners;
  fitting needs learner data (Group 9 pilot measurement).
- Live AI hint rephrase depends on provider keys (Group 5); without them
  the deterministic ladder serves and says so.
- One unit proves the loop; scaling to Egypt/Saudi and further skills is
  the next slice, not claimed here.
- No live clean-account run is claimed by this change alone; Group 2
  acceptance remains the proof path.
