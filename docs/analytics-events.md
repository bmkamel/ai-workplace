# Analytics event dictionary — BMK Career Simulation

Provider: PostHog (owner decision 2026-12-15). Instrumentation lives in
`src/lib/analytics.ts` and is OFF unless `VITE_ANALYTICS_ENABLED=true`, a
`VITE_POSTHOG_KEY` is set, and the visitor granted consent
(`bmk:analytics-consent = granted`). A consent banner must ship before the
flag is enabled in production, and the Privacy Policy must be published with
the analytics section first.

Rules: `snake_case` past-tense event names; common properties `lang`,
`country` (if known), `plan`, `device_type`; never send email, name, CV
content, assessment answers, free text, payment details, or raw referral
codes. Score bands, not raw answers.

| Event | Trigger | Key properties |
| --- | --- | --- |
| `$pageview` | Route view (wired in `__root.tsx`, path only) | `path` |
| `cta_click` | Hero/pricing/assessment CTAs | `cta_id`, `path` |
| `signup_start` / `signup_complete` | Auth flow | `method` |
| `onboarding_step_complete` / `onboarding_complete` | Onboarding steps | `step`, `industry`, `job_level`, `country` |
| `simulation_start` / `simulation_complete` | Workspace/ERP/practice | `simulation_type`, `sector_or_system`, `score_band` |
| `assessment_start` / `assessment_complete` | Assessments/interviews | `assessment_type`, `score_band` |
| `certificate_issued` | Server-side issuance | `certificate_type` |
| `pricing_view` | Pricing page | `payments_enabled` |
| `checkout_start` / `checkout_complete` | Checkout / verified webhook only | `provider`, `plan`, `billing_period`, `currency` |
| `subscription_cancelled` / `refund_issued` | Webhook/admin | `provider`, `plan` |
| `contact_submit` / `org_enquiry_submit` | Contact forms | `form_id` |

Only `$pageview` is wired so far; add the rest at their call sites using the
`track()` wrapper so the vendor stays swappable in one file.
