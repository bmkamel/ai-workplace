# Contact-form email delivery — diagnosis and free setup

Diagnosed 2026-12-17 after a real contact-form test did not arrive at
info@careersimulation.org.

## Root causes found

1. Code required BOTH `RESEND_API_KEY` and `LOVABLE_API_KEY`; with either
   missing, notification silently returned `skipped`. Fixed: a single
   `RESEND_API_KEY` now sends directly via `https://api.resend.com/emails`
   (free Resend plan); the Lovable gateway is used only when both keys exist.
2. DNS for careersimulation.org has Zoho MX/SPF (receiving works) but NO
   Resend records: no `resend._domainkey` DKIM TXT, no `send` MX/TXT, no
   DMARC. The domain is therefore not verified in Resend.
3. Without a verified domain, Resend only delivers from
   `onboarding@resend.dev` to the Resend account owner's own address.
   It can never deliver to info@careersimulation.org in that state, and a
   `RESEND_FROM_EMAIL` on the unverified domain is rejected.

Submissions are always saved and visible in /admin/contact-submissions;
only the email copy was failing.

## Free route to real delivery (owner steps, no secrets in chat)

1. Resend (free plan) → Domains → Add `careersimulation.org`.
2. In Cloudflare DNS for careersimulation.org, add exactly the records
   Resend shows (values are generated per account, copy them there):
   - DKIM TXT on `resend._domainkey`
   - MX on `send` (feedback-smtp.<region>.amazonses.com, priority 10)
   - SPF TXT on `send`
   - Optional DMARC TXT on `_dmarc`: `v=DMARC1; p=none;`
   Keep Zoho root MX/SPF untouched; Resend uses the `send` subdomain.
3. Wait for Resend to show the domain Verified.
4. In Lovable project environment/secrets set, one name at a time:
   - `RESEND_API_KEY` (from Resend → API Keys)
   - `RESEND_FROM_EMAIL` = `BMK Career Simulation <info@careersimulation.org>`
   `LOVABLE_API_KEY` is optional now; `CONTACT_NOTIFY_EMAIL` defaults to
   info@careersimulation.org.
5. Publish free (Publish button only, zero Lovable credits), submit one
   real contact-form test, and confirm arrival in the Zoho inbox for
   info@careersimulation.org. Delivery is not proven until that arrival.

Alternative free route if Resend is unwanted: Zoho Mail free organisations
document SMTP at smtp.zoho.com:465/587 with the mailbox password/app
password, but the Lovable server runtime is HTTP-oriented, so the Resend
HTTP API is the reliable free route here.
