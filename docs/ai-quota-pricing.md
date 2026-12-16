# BMK AI Quota & Subscription Economics

## Model
Every subscription includes a per-user monthly AI quota (credits). 1 credit = 1 standard tutor message. Premium reasoning 5, voice minute 3, image 2, document review 10.

| Tier | Price/mo | Credits/mo | Daily fair-use | Top-up /1000 | AI cost @50% use | @100% use |
|---|---:|---:|---:|---:|---:|---:|
| Free launch | $0 | 100 | 20 | — | $0.05 | $0.10 |
| Starter | $9 | 500 | 60 | $3 | $0.25 | $0.50 |
| Professional | $19 | 2,000 | 200 | $2.50 | $1.00 | $2.00 |
| Premium | $39 | 6,000 | 500 | $2 | $3.00 | $6.00 |
| Institutional/seat | $12 | 2,000 pooled | 200 | $1.50 | $1.00 | $2.00 |

Cost basis: contracted cheap tier blended ~$0.15–0.40 per 1M tokens (Gemini Flash-Lite $0.10/$0.40, Llama 4 Scout hosted $0.10/$0.30 per 1M in/out, checked Oct–Dec 2026 listings), ~2.5k tokens/message ⇒ ~$0.001/credit. Even at 100% utilisation AI cost is 5–15% of subscription price; margin stays healthy. Free-provider routing (Gemini/Groq/OpenRouter/Cerebras free tiers) covers launch and absorbs much of early usage, contracted paid keys are the overflow guarantee so quota never stalls learning.

## Routing & contracting
Free tiers → contracted cheap (Gemini Flash-Lite / hosted Llama) → premium only for premium-reasoning credits. Contract path: one paid API account per provider under BMK entity, prepaid caps + alerts, keys server-side only, per-user metering in DB, daily fair-use + monthly cap + top-up packs ($3/$2.50/$2 per 1,000). Institutional: pooled credits across seats, admin dashboard, per-user optional cap, unused pool rolls 1 month.

## "Powered by Meta AI" guardrail
Do NOT claim "Powered by Meta AI", partnership, or endorsement without a written Meta agreement / API terms explicitly permitting that branding. Meta does not sell Llama via a direct first-party API (hosted via third parties); using hosted Llama does not grant Meta branding rights. Needed for the claim: Meta partner/API agreement with trademark licence, or Muse/Meta Model API commercial terms naming permitted attribution. Safe wording meanwhile: "Powered by advanced AI models" / "مدعوم بنماذج ذكاء اصطناعي متقدمة". If a Meta agreement is signed, update branding only to the exact licensed wording.
