# AI Coordination — BMK Career Simulation (Baz + Codex)

Bassem approved 2026-12-16: ChatGPT Codex works alongside Baz on simulators.
**Baz leads, reviews and merges. Codex implements claimed tasks only.**

## Roles
- Baz: priorities, task issues, review, fix-or-teach on failures, merge, Lovable batched publish, live verification.
- Codex: claim one issue, implement on a branch, open PR with test evidence, never self-merge.

## Claim protocol
1. Pick an open `simulator` issue with no claim. Comment exactly `CLAIM: codex` before writing code.
2. One claimed issue at a time per agent. Branch: `codex/<issue>-<slug>`.
3. If blocked >1 cycle, comment blocker with evidence and release claim (`RELEASE: codex`).
4. PR body must link issue, list screens/codes built, tests run with results, screenshots/evidence where UI.
5. Baz reviews; on failure Baz fixes or returns exact error + root cause + lesson in docs/AI_LESSONS.md. Codex reads AI_LESSONS.md before starting.

## Simulator standard (Bassem)
Faithful training replicas of real programs: same screens, screen/transaction codes, fields, documents, postings, errors, reports, month-end. Guided + free practice, assessed job-readiness tasks. Goal: graduate productive on day one without company training.
Accounting correctness is non-negotiable: balanced journals, correct VAT/AR/AP/GR-IR accounts, atomic posting, no tax to wrong accounts.

## IP guardrail
Original implementation only. No copied proprietary UI assets, code, logos or text. No affiliation/endorsement claims for SAP, Oracle, NetSuite, Odoo, Dynamics, Workday, QuickBooks, Sage. Training-simulation disclaimer stays visible.

## Hard rules
- No self-merge. No force-push to main. No Lovable credits. No live DB DDL/migrations (propose in db/proposed/ only).
- No secrets in code/chat. No subscriptions/marketing changes.
- Incomplete parts are BUILT to completion, never deleted/hidden to fake completeness. Claims stay honest until proven.
- Country packs order: Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada.
- Reply to Bassem in Arabic; prompts to Codex in English with instruction to reply in Arabic.
