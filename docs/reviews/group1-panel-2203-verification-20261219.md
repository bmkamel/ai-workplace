# Group 1 panel 22:03 verification (2026-12-19 Dubai, zero Lovable credits)

Scope: AI steering on financial / interview / Future Leaders surfaces.

Hardening shipped in this batch:
- Central gateway history validation (`sanitizeAIHistory` in
  `src/lib/prompt-safety.ts`, applied in `aiChat` for every surface):
  only the first, server-authored system turn keeps the system role;
  later/forged system turns are demoted to delimited user data; empty
  turns drop; history count/length bounded; the untrusted-data delimiter
  rule is appended to the single system turn.
- Explicit `<untrusted_data>` delimiters (forged markers neutralised) for:
  financial forecasting history, account balances + question (balances moved
  OUT of the system prompt), bank/GL reconciliation lines, document
  title/text, journal entries, office submission, risk title/description/
  mitigation, interview transcript (AR+EN evaluation), panel question +
  candidate answer (explanation), and the FL mentor learner message.
- Interview continuation history is sanitised server-side before the call;
  stored transcripts/offers remain server-written only.

Other panel classes (verified in earlier same-day batches, unchanged):
roadmap anon read denied (0027), self role/money/win denied, contact
suppression sender-keyed (0026), FL cash mint server-forced, fake job
score server-graded, workforce/manager fake assistant turns denied
(0025), public AI kept by owner policy with strict limits + atomic daily
cap. Zero findings NOT claimed until a fresh panel re-run after publish.
SME PENDING, video published 0, subscriptions OFF, Europe gated,
ACCEPTED 0.
