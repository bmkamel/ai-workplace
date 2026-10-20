# PayPal webhook routing check — 2026-10-20

## Scope and verified observations

- Starting HEAD: `aeeba827936b2a04a86eefd0f212bb0f0464b2d6`; initial status/diff were clean. No existing changes were replaced.
- Endpoint: `/api/public/webhooks/paypal`, registered directly under the root, outside the authenticated layout.
- Before modification, a local GET returned **200, text/html**. The route defined only POST; GET fell through to HTML rendering. This was not evidence that POST was missing or broken.
- Before modification, an unsigned local POST returned **401, text/plain, Invalid signature**. It reached the intended handler and was rejected before configuration reads or external verification.
- Development code now explicitly rejects GET and HEAD with **405, Allow: POST, Cache-Control: no-store**; HEAD has no body. No POST fulfillment logic or payment settings changed.

## Local validation

- `bunx vitest run`: **162/162 passed**, including 12 webhook ingress tests. All PayPal calls and database operations in signature/fulfillment tests are mocks using fictional values.
- `python3 tests/e2e/paypal_webhook_routing.py`: **8/8 passed** against `http://localhost:8080`: GET/HEAD reject without HTML; unsigned POST and each individually missing transmission header return 401. These probes cannot reach external verification or billing persistence.
- Signature coverage includes missing headers, provider FAILURE, provider SUCCESS in existing mocked flow tests, verification outage (retryable 503), malformed JSON (400), selected environment/webhook ID, and mocked duplicate/retry results.
- First HTTP check ran before development hot reload completed and saw the old GET 200; after reload the unchanged check passed. No server restart was needed.
- `git diff --check` passed; automatic preview build reported **build OK**. No manual build or typecheck was run.

## Limits

- Local HTTP routing is verified, but no signed real webhook was sent. Mock SUCCESS is not cryptographic or real PayPal delivery evidence.
- This does not verify the currently published endpoint, delivery from PayPal, remote signature verification, a real subscription, or payment readiness.
- No secrets were read or displayed; no PayPal settings, plans, prices, shared database, deployment or transactions were changed.

## Files

- `src/routes/api/public/webhooks/paypal.ts`
- `tests/unit/paypal-webhook-route.test.ts`
- `tests/e2e/paypal_webhook_routing.py`