# Smart interactive learning tools — research and implementation

Date: 2026-12-19. Owner direction: the platform relied on reading; research
modern smart interactive learning tools and add them. Principle approved
by the owner: **task first, reading inside the task**.

## What was added in this batch (`/interactive-lab`, linked from `/journey`)

A reusable interactive-learning engine (`src/lib/interactive-learning.ts`)
plus a server boundary (`src/lib/interactive-learning.functions.ts`) and a
bilingual formal-Arabic/English lab surface. All grading content stays
server-side; scores are recomputed deterministically; evidence persists in
the existing `mini_challenge_attempts` table under `interactive:*` keys —
no production DDL, practice-only, never credential-eligible.

1. **Adaptive practice + explainable mastery.** Bayesian Knowledge Tracing
   over a skill graph with prerequisites; assisted success is discounted
   as weaker evidence. Next-activity selection puts due spaced review
   first, then the weakest reachable skill near the learner's level, and
   interleaves formats. Builds on the task-first FSRS unit (PR #204).
2. **Branching scenario with lasting consequences.** Month-end pressure:
   missing invoice → provision pressure → internal audit. Choices move
   cash, trust, risk and deadline; quality is server-scored.
3. **Native interactive-video checkpoints.** Pause-and-retrieve questions
   at cue points (FB60 VAT account, three-way match, approval). Honest
   state: published educational video is still zero, so checkpoints are
   rehearsed with the transcript until Group 6 publishes real video.
4. **Voice or written professional explanation.** Optional Web Speech
   dictation (browser-provider processing disclosed; the platform does
   not record voice) with a full typed alternative; deterministic rubric
   over evidence, accrual, control and financial effect.
5. **Role collaboration (maker / checker / approver).** Segregation of
   duties as a state machine: one person cannot complete the chain.
   Live multi-account collaboration arrives with institutional cohorts.
6. **Mastery map + xAPI export.** Actor–verb–object statements stored with
   each attempt and exportable as JSON for institutional use. No LTI or
   cmi5 conformance is claimed yet.
7. **Offline attempt queue.** Attempts made offline are saved locally
   (deduped, capped) and labelled as not evidence until they reach the
   server. Full offline PWA remains limited by the current service-worker
   kill-switch and shared-database constraint.
8. **Accessibility.** Keyboard-operable tabs/buttons/radios, `aria-live`
   results, progressbar semantics, RTL formal Arabic with English parity.

## Tool evaluation (adopt / build / defer / avoid)

| Area | Evidence, cost, licence, privacy | Decision |
| --- | --- | --- |
| Google AI Studio / Gemini | Studio free for prototyping; Gemini Flash-Lite paid is cheap per hint (~$0.0013 for a typical hint at Dec-2026 list prices). Free tier may use content to improve Google products and allow human review; paid tier does not train on it. Arabic supported; Gulf/Egyptian dialect quality unproven. | Use paid Flash-Lite via the existing server gateway for constrained Socratic rephrasing only; never as grader; avoid free tier for learner data. Existing routing already lists `GEMINI_API_KEY`. |
| FSRS / ts-fsrs | MIT, mature TypeScript spaced repetition. | Adopted in substance: task-first unit implements published FSRS-4.5 weights; migrate to ts-fsrs when fitting parameters to learner data. |
| Ink / inkjs | MIT, zero dependencies, branching narrative with state. | Defer adoption; native scenario state machine covers current need and keeps consequences auditable. Revisit for large dialogue trees. |
| H5P interactive video | MIT software but built for Moodle/WordPress/Drupal; hosted from ~$1,560/yr. | Avoid platform; built native checkpoints instead. |
| Web Speech API | Free, no key, inconsistent browser support; audio may go to Google/Apple. | Adopted as optional dictation with disclosure and typed alternative; never for grading or offline claims. |
| LiveKit / Whisper | LiveKit Apache-2.0 but real WebRTC operations (cloud from $50/mo + model costs); Whisper MIT but GPU operations and dialect/hallucination risk. | Defer until voice demand and an Arabic accounting-speech test set exist. |
| Yjs collaboration | MIT CRDT, but needs sync server, auth, persistence. | Defer until real cohorts; role state machine now. |
| xAPI / cmi5 / LTI | xAPI is IEEE 9274.1.1-2023; LTI 1.3 needs OIDC/JWT and institutional testing. | xAPI-shaped statements now; cmi5/LTI in Group 9 when an institutional customer requires them. |
| axe-core / WCAG 2.2 | axe-core MPL-2.0, partial automated coverage. | Adopt in CI for core pages plus manual Arabic RTL/keyboard/screen-reader checks; not yet wired in this batch. |
| Offline PWA (Workbox/Dexie) | Open source; risks stale cache and shared-device data. | Limited queue now; full PWA after isolated-environment work (Group 1 remainder). |
| Univer spreadsheet | Core Apache-2.0; XLSX/Pivot/collaboration commercial (Business ~$99/mo). | Spike later, lazy-loaded, only if RTL/bundle/grading pass; embedded grid already exists. |
| pyBKT | MIT Python mastery estimation; needs labelled skills and real data volume. | Defer; in-platform BKT now, benchmark offline after learner data exists. |
| AR/VR, proctoring, AI-detection | High cost, accessibility and false-accusation risk; accounting/ERP/Excel are screen work. | Avoid. Integrity by design: unaided transfer, segregation, evidence. |

Prices are December-2026 list indications from secondary sources; verify on
the vendor's official page before any purchase. No purchase was made.

## Remaining roadmap (inside the nine groups, no tenth group)

- Group 2: run the lab inside the clean graduate journey; measure hint
  dependence and unaided transfer.
- Group 3: convert each SME-approved Egypt/Saudi/UAE rule into skills,
  items, common errors and source/effective-date metadata.
- Group 4: persistent virtual company where scenario consequences carry
  across weeks; live maker/checker/approver between real accounts.
- Group 5: paid Gemini Flash-Lite key, quotas, Arabic/English tutor
  evaluation, voice rubric reliability.
- Group 6: publish real short videos and bind checkpoints to playback.
- Group 7: competency evidence from lab + task-first into certificate/CV.
- Group 8: licence register, voice/privacy terms, AI cost in pricing.
- Group 9: LTI 1.3, xAPI LRS, cohort analytics, pre/post/delayed pilot
  measurement before any learning-speed marketing claim.

CI note: qa rerun requested after local tsc/unit/build all passed; smoke step is the only unreproduced step.
Smoke step reached in CI (screenshots artifact produced); public pages return 200 locally.
