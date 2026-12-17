# Free AI providers — verified 2026-12-17

Only difference-makers are wired into the learner chain. Free tiers change
often: re-verify before relying on a number. Routing: `src/lib/ai-routing.ts`
(free first, trial excluded unless `AI_ALLOW_TRIAL_PROVIDERS=1`, paid last).
Keys go in hosting/Lovable env settings or `/admin/ai-providers` — never in
the repo, never in chat. "Powered by AI" only; no provider partnership claim.

## Wired, recurring $0 (learner chain, in order)

### 1. Google Gemini (AI Studio) — strongest free quality + Arabic
- Free: Flash-Lite models ~500 requests/day, 15/min (per project, not per
  key; Google does not publish fixed numbers — check AI Studio). Flash
  ~20/day. No card. Free-tier content may be used to improve Google products:
  never send learner personal data in prompts.
- Signup: https://aistudio.google.com/apikey → sign in with Google →
  Create API key → copy it into hosting env as:
```
GEMINI_API_KEY
```

### 2. Cloudflare Workers AI — already have the account, no new signup
- Free: 10,000 Neurons/day on every account (resets 00:00 UTC), OpenAI-
  compatible, models incl. `@cf/openai/gpt-oss-120b`. Requests stop at the
  cap on the Free plan — no surprise bill.
- Setup: https://dash.cloudflare.com/profile/api-tokens → Create Token →
  Workers AI template (read+edit) → copy token and your Account ID (shown
  in the dashboard sidebar) into hosting env as:
```
CLOUDFLARE_API_TOKEN
```
```
CLOUDFLARE_ACCOUNT_ID
```

### 3. Groq — fastest, small quota
- Free: 100 requests/day, 10/min, 200k tokens/day per model
  (`openai/gpt-oss-120b`, Qwen) since the 2026-12-14 cut. No card.
  Whisper free audio is useful for interview practice transcription.
- Signup: https://console.groq.com/keys → sign up → Create API Key → env:
```
GROQ_API_KEY
```

### 4. OpenRouter — free-model safety net
- Free: models ending `:free` (and `openrouter/free` router), 50
  requests/day, 20/min, no purchase. The $10 purchase that lifts it to
  1,000/day is NOT approved — stay at 50.
- Signup: https://openrouter.ai/keys → sign up → Create key → env:
```
OPENROUTER_API_KEY
```

Combined realistic free capacity: roughly 650–900 learner AI calls/day
before any paid fallback. One exhausted quota falls through to the next
provider; it never kills the surface.

## Trial-only (internal development/testing, NOT learners)

Excluded from the chain unless `AI_ALLOW_TRIAL_PROVIDERS=1` is set in a
non-production environment. Their terms restrict use to
prototyping/evaluation/non-commercial:

- NVIDIA NIM (build.nvidia.com): free prototyping, ~40 req/min reported,
  production needs AI Enterprise licence. Useful to offload development
  experiments from paid tokens. Key env: `NVIDIA_API_KEY`
- Cohere trial key: 1,000 calls/month, 20/min, non-commercial only.
  Embed/Rerank are the interesting parts for a future knowledge base.
  Key env: `COHERE_API_KEY`
- SambaNova Cloud: 20 requests/day per model, all models Preview /
  evaluation only. Key env: `SAMBANOVA_API_KEY`
- Cerebras: no permanent free tier; $5 trial credit for 30 days after
  adding a payment method. Do not add a card for this. Key env:
  `CEREBRAS_API_KEY`

## Checked and rejected as "free" (2026-12-17)

- GitHub Models: fully retired 2026-07-30. Any code calling it fails.
- Mistral: Free mode has no API access (HTTP 402); paid only.
- Together AI: $15 minimum first credit purchase; no free tier.
- Hugging Face: free accounts get no inference credits; old
  `api-inference.huggingface.co` endpoint is dead.
- Grok/xAI: chat free with tight limits, API is paid per token.

## Development token saving

Codex (balanced model) carries implementation; Baz reviews/merges.
Trial providers above can absorb internal experiments. NotebookLM/Gemini
free tiers cover research drafting from official sources. None of this
replaces verification: free-model output is untrusted until checked.
