# BMK — Final Production Audit & Delivery Plan

This is a very large mandate covering audit, redesign, content expansion, AI architecture, docs, videos, and deployment. Attempting all of it in a single pass would produce shallow, unverifiable changes across ~150+ files. I'm proposing a **phased delivery** so each phase is shippable and verifiable before moving on.

Please confirm the phase order (or reprioritize), and I'll execute phase by phase without further approval within each phase.

---

## Phase 1 — Stabilization & Defect Sweep (ship first)
Goal: zero errors, clean build, all existing routes functional.
- Full TypeScript + ESLint sweep; fix all errors/warnings.
- Runtime error scan (console + network + Playwright smoke on 20 key routes).
- Broken asset / video / image / route audit (incl. homepage `hero-marketing.mp4`).
- Security scan pass: RLS, GRANTs, secret exposure, route protection.
- Performance quick wins: lazy-load heavy routes, image formats, bundle check.

## Phase 2 — AI Multi-Provider Architecture
- Unify all AI calls behind a single `aiRouter` with provider priority, fallback, health check.
- Providers: Lovable AI Gateway (default, free-tier), Groq, OpenAI, Gemini direct.
- Admin UI (`/admin/ai`): enable/disable, priority ordering, key status, usage stats, live availability probe.
- Migrate existing AI callers (interview, CV, tutor, assistant) to the router.

## Phase 3 — Educational Content Completion (IFRS + IPSAS)
- Coverage matrix: list every active IFRS (1–19), IAS (1–41 active), IPSAS (1–42), Conceptual Framework.
- Gap fill: any missing standard gets full structure (Objective, Scope, Recognition, Measurement, Presentation, Disclosure, Examples, JEs, Common Mistakes, Best Practices, Summary).
- Structured schema so PracticeLab auto-generates quizzes/flashcards from every standard.

## Phase 4 — Interactive Learning Expansion
- Per-standard: quiz, flashcards, matching, fill-blank, journal-entry drill, end-of-module exam, instant AI feedback.
- Progress tracking in `academy_progress`; certificates on module completion.
- AI explainer wired to each quiz answer.

## Phase 5 — Resume Builder Hardening (auth-gated)
- Enforce auth gate; move to `_authenticated/cv-builder`.
- Add: cover letter generator, ATS score, keyword optimization, AI rewrite/grammar, DOCX export polish, Arabic RTL templates.
- Save drafts to `cv_drafts`, integrate with profile.

## Phase 6 — Homepage & About Refinement
- Concise enterprise copy; verify hero video across breakpoints (mobile 384px is current viewport).
- Trim redundant sections; strengthen CTAs; a11y & Lighthouse pass.
- About page: executive tone, remove duplication.

## Phase 7 — ERP Simulator Realism Pass
- Cross-check SAP/Oracle/Dynamics/QuickBooks/NetSuite/Odoo/Workday/Sage simulators against real UX (screens, T-codes, navigation).
- Seed sector-specific master data (customers, vendors, items, banks, fixed assets, invoices) linked to virtual company industry.
- CoA linked to industry template.

## Phase 8 — UI/UX + Accessibility + Performance
- Design token audit; spacing/typography/color consistency.
- ARIA, keyboard nav, focus rings, `h-dvh` fixes.
- Route-level code-split; image format conversion; query cache tuning.

## Phase 9 — Documentation & Delivery Assets
- `/mnt/documents/`: Technical docs (architecture, schema, AI, security, deployment, admin, maintenance, backup, extension).
- User manuals: student, professional, administrator.
- Executive presentation (PPTX).
- Screenshots + flowcharts (Playwright-captured).
- **Not included**: promotional videos (require video production tools/actors outside sandbox scope) — I'll deliver storyboards + scripts instead unless you want AI-generated video via `videogen`.

## Phase 10 — Final Acceptance
- Full Playwright regression across all major flows.
- Security scan clean.
- Build clean.
- Publish.

---

## Notes / Trade-offs
- **Time**: realistically 8–15 turns per phase depending on defect volume. I'll ship each phase and report before starting the next.
- **Scope guardrails**: I will not remove existing features. I will replace shallow content but keep routes/URLs stable.
- **Videos**: real promo/walkthrough videos are outside what I can produce reliably; I'll deliver scripts + AI-generated clips via `videogen` if you want.
- **Certifications/legal review** of IFRS/IPSAS content: I'll produce high-quality educational content, but final CPA/expert sign-off is out of scope.

---

## Decision needed
1. Approve phased approach and start with **Phase 1 (Stabilization)** now?
2. Any phase to reprioritize or drop?
3. For Phase 9 videos: storyboards+scripts, AI-generated clips, or skip?
