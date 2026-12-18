# Baz response and integration — Meta AI independent review (2026-12-18)

Source recorded verbatim, unedited, in
`docs/reviews/meta-ai-independent-review-20261218.md` (owner-supplied file,
2026-12-18). Meta AI acted as an additional assistant for research/review
only; execution and testing remain with Baz. **No consensus is claimed**
between Meta AI, ChatGPT (IR audit 2026-12-17), Claude, or Baz: each
position is recorded separately and faithfully. Meta AI's decision stands
as written: vision **Approve**, controlled free trial **Amend**, paid
sale/marketing/subscriptions **Object** until P0 closes with evidence and
green checks on a named SHA. Baz agrees with the Object on paid launch
today; that agreement is Baz's own position, not a consensus of reviewers.

## Verified against current main (c23da7c, PR #164) — superseded vs still open

Meta AI reviewed only what was publicly verifiable and created no test
account, so several findings were already superseded by merged work it
could not see. Verified in this repo before recording:

| Meta AI finding | Status on current main | Evidence |
|---|---|---|
| Legal pages were drafts for owner review | **Superseded** | Published `/terms` `/privacy` `/refund-policy`, version `2026-12-17.1` in `src/data/legal.ts`, mandatory signup consent (PR #108). Lawyer/entity review still open. |
| No sufficient GOSI/NOSI/zakat evidence | **Superseded in content, open in sign-off** | Saudi tasks 4→12: GOSI cohorts/non-Saudi, zakat base, mixed ownership, WHT, ZATCA (PR #163); Egypt NOSI band clamp, UAE GPSSA both regimes (PR #111/#113/#127/#128); proof matrix Egypt+Saudi+UAE. SME sign-off still **PENDING** — P0-2 remains open on that point alone. |
| Excel/Power BI not a proven simulation | **Partly superseded** | Embedded spreadsheet + assessed Excel/Microsoft tasks merged (PR #53/#55/#65); Power BI remains lessons, as the site states. Depth proof per surface still P1. |
| Claim-to-evidence traceability missing | **Superseded as a system, open as acceptance** | `docs/ecs-requirements-traceability.tsv`: 136 requirements, CI-validated; after mega batches TESTED 124, IMPLEMENTED 8, DEPLOYED 4, **ACCEPTED 0**. No marketing claim may cite TESTED as acceptance. |
| Subscriptions OFF, payment unproven | **Still open (correct)** | `PAID_SUBSCRIPTIONS_ENABLED = false` (`src/lib/subscription-launch.ts`); no sandbox purchase/webhook/refund proof. P0-3 open; owner entity/lawyer gate. |
| No clean registered-user E2E journey | **Still open (correct)** | Public smoke only; authenticated E2E needs isolated staging + clean graduate account (IR-03/IR-18). P0-1 open. |
| AI operationally unproven | **Still open (correct)** | Gateway + NOT_GRADED/PII guards merged (PR #120/#131); no live per-surface proof with real keys. |
| Video only a plan | **Still open (correct)** | Production gate merged (PR #132); published coverage honestly 0. |
| Certificate/CV/jobs unverified | **Partly superseded** | Certificate + `/verify` and CV/interview engines merged and oracle-tested; no real employer verification, no real jobs, no employment guarantee claimed. P1-5 partly open. |

## P0/P1 integration into the two batches (owner order: complete in 2 batches)

Batch 1 (truth and journey — mega batch 1 PR #159 + security PR #153/#155/#161):
P0-5 traceability system, P0-4 legal pages published + security hardening
(0017/0018/0019 applied with owner approval), P1-3 formal Arabic standard,
P1-4 video gate with honest zero. Remaining batch-1 P0: clean graduate
E2E (P0-1), SME sign-off Egypt/Saudi/UAE (P0-2), live AI proof.

Batch 2 (outcomes and income — mega batch 2 PR #164, Saudi PR #163):
P1-1 simulator depth engines, P1-2 grading integrity (journal balance,
extra-account and NOT_GRADED rules), P1-5 certificate/CV engines,
P2 SEO/sitemap/legal links and official `info@` contact. Remaining
batch-2 P0: payment sandbox→live only after entity/lawyer (P0-3),
controlled pilot with real users, first published Egypt/Saudi/UAE videos.

Gate unchanged: subscriptions, paid marketing and donations stay OFF;
no Europe/foreign packs before Arab/Gulf proof + explicit owner
permission; zero Lovable edit credits, free Publish only. A new
Approve/Amend/Object launch decision requires evidence from both batches,
per Meta AI's own closing condition — not claimed here.
