# BMK AI access policy (owner direction, 2026-12-19)

The platform goal is education through AI simulation. AI must therefore be
available and support every subscriber; even public visitors get AI within
usage limits for general inquiries, and AI is present inside the free
registered journey for trust and trial. Paid tiers raise quota and depth —
they never remove AI entirely.

## Levels

| Level | AI scope | Limit | Purchase today |
|---|---|---|---|
| Public visitor | General inquiries only («مساعدك الذكي» widget) | 10 questions/day per IP, 5/day per session, burst 3/10 min, 300/day per server instance, 1,000 chars/question | No |
| Free registered | Full learning journey surfaces | free_launch plan: 100 credits/month planned, 20/day fair use; gateway enforces `AI_DAILY_CALL_LIMIT` today | No |
| Starter / Professional / Premium | Learning journey, deeper | 500 / 2,000 / 6,000 credits/month, 60 / 200 / 500 per day (planned mapping) | Subscriptions OFF |
| Institutional | Learning journey, pooled seats | 2,000 credits/seat/month planned | Written pilot only |

## Guardrails

- Public assistant: single question, nothing persisted, no account, no
  learner counter or evidence created; PII is redacted by the gateway
  before any provider call; the system prompt forbids grading, revealing
  training/quiz/interview/exam answers, issuing or promising certificates,
  handling personal data, and inventing prices, accreditation or job
  guarantees.
- Limits are in-memory fixed windows per server instance. They blunt abuse
  and bound cost but are not a distributed quota; a shared public counter
  needs a table (owner-approved DDL) and is not claimed until then.
- No provider key configured → honest bilingual unavailable message, never
  a fabricated answer. Live AI proof still requires configured free-tier
  keys and isolated tests per surface.
- Paid mapping is ready in `src/lib/ai-access-policy.ts` + `ai-quota.ts`;
  `PAID_SUBSCRIPTIONS_ENABLED` stays false and no paid allowance may be
  displayed as enforced before launch.
- Wording is "Powered by AI", never "Powered by Meta AI" without a written
  Meta agreement. Formal Arabic, assistant name «مساعدك الذكي».

## Page classification effect

AI assistant moves from "registered only" to: public general-inquiry widget
(limited) → free registered full assistant inside the journey → paid wider
quota/depth. See the page-organization audit for the full classification.
