# ECS-AI-20261201-atomic-usage — MP-03 / G3 (usage reservations)

Branch `ecs/mp-03/atomic-usage-20261201` (base main `7cef7ad`).

## Defects in main
| ID | Defect |
|---|---|
| AI-01 (P0, G3) | `checkDailyUsage` read the counter and wrote `current + 1` in two requests → concurrent calls overshoot the daily limit (lost updates). |
| AI-02 (P1) | `aiChat` skipped limits entirely when no `userId` was passed; no global/platform budget existed. |
| AI-03 (P1) | Speech-to-text and text-to-speech (`transcribe.functions.ts`, `tts.functions.ts`) called OpenAI directly with no usage reservation. |

## Fix
- `db/proposed/0017_ai_atomic_usage_reservation.sql`: `ai_usage_global_daily` + `ai_reserve_call(user, user_limit, global_limit)` — one conditional UPSERT per counter (row-lock serialised), user-limit failure releases the global slot in the same transaction; service_role only.
- `src/lib/ai-usage.ts`: store interface is a single atomic `reserve`; global budget (`AI_GLOBAL_DAILY_CALL_LIMIT`, default 5000/day); degraded in-memory cap unchanged (20/user/instance, never unlimited).
- `src/lib/ai-gateway.server.ts`: every `aiChat` reserves (system calls consume the global budget); exported `reserveAiCall` used by TTS and transcription.

## G3 concurrency acceptance (isolated PostgreSQL 16, `tests/db/run_ai_usage_concurrency.sh`)
```
A: 1000 concurrent requests (pgbench 100 clients × 10), user limit 200 -> allowed=200 counter=200 denied=800
B: 1000 concurrent requests over 10 users, global limit 700 (incl. 200 from A) -> allowed=500 global_counter=700
C: authenticated role calling ai_reserve_call -> denied
pgbench: 1000/1000 processed, 0 failed (both scenarios)
ai_usage_concurrency: PASS
```
Unit: `tests/unit/ai-usage.test.ts` 10/10; full suite 230 passed, 1 pre-existing environment failure (dev-studio-github, also fails on unmodified main here). `tsc` 0 errors.

## Deployment order (important)
Apply 0017 to the database **before** deploying this code. If the code runs first, `ai_reserve_call` is missing and the gateway falls back to the degraded cap (20 calls/user/instance) — safe but restrictive.

## Still open for G3
Live provider integration and failover tests, Arabic/English live quality checks, voice end-to-end, measured cost per call (no trusted price table yet), circuit breaker metrics.
