# Independent technical, educational & accounting acceptance audit — Phase 1
# تقرير الفحص المهني المستقل — المرحلة الأولى

**Date:** 2026-12-18 (Dubai). **Baseline:** `3fc289be0fbe7705dc10cfadbfe7940f701a7772` on main. **Live:** https://careersimulation.org. **Plan:** `docs/ecs-master-development-plan.md`, `docs/ecs-approved-scope.md`, `docs/reviews/ir-01-traceability-20261218.md`, `docs/reviews/egypt-uae-proof-matrix.md`; follow-up to #162 and #116.

## Baseline drift during the audit — 18 December
While the browser/DB/pure-module audit was being executed, main advanced by 15 commits to `0255a005f58ba87e251f24fce9b6bf880bf3d35c`: compare [pinned to new main](https://github.com/bmkamel/ai-workplace/compare/3fc289be0fbe7705dc10cfadbfe7940f701a7772...0255a005f58ba87e251f24fce9b6bf880bf3d35c). PRs #161, #162, #159, #163 have merged. #161 removes xlsx dependency in source and proposes DB corrections; verify actual deployed bundle/schema before closing security gate. #159 adds mega-batch functional rules/tools; #163 deepens Saudi coverage. Changed files include country packs/tasks, tools, package and Excel-related code, traceability and tests. No reported live browser/DB result is automatically attributed to the new main. None of the observed accounting engine, diagnosis or certificate source files were listed as changed in this compare; still rerun after deployment. Exact new-head RTM recount: 22 UNVERIFIED, 7 IMPLEMENTED, 103 TESTED, 4 DEPLOYED, 0 ACCEPTED (136). Evidence coverage 114/136=83.8%; recorded TESTED+DEPLOYED 107/136=78.7%; illustrative same weight model 62.0%. This is an improvement in recorded evidence/maturity, not an independent live acceptance percentage. CI, mobile, authenticated, institutional and paid release gates remain unverified by this audit for the new head. The report below preserves temporal baseline results rather than retroactively assigning tests to later code.

## Decision / الحكم

APPROVE vision and direction; AMEND controlled free pilot; OBJECT commercial paid release or institutional/ERP-equivalence/credential readiness claims. No requirement may be declared ACCEPTED solely because a route, card, model, DB table, or unit test exists.

**Scope limitation:** Public pages and representative fields were actually exercised in a normal browser. No complete signed-in journey, per-field authenticated audit, two-account isolation check, mobile screen audit, paid transaction, administrative mutation, or live AI invocation was completed. The owner expressly authorised a separate synthetic learner account on production; signup form prepared, account creation and email verification are awaiting user-controlled authentication. Do not reuse owner admin credentials. No live DDL, real payments, or destructive tests were performed. Lovable project indicates published but needs attention; matching repository commit in editor is not independently verified deployment identity. The live DB was queried read-only; no user data exported. At the pinned inspection start PRs #159/#160 and #161 were open, not counted as shipped; see the baseline drift note for subsequent merges.

### Evidence codes and percentage
L = observed in live browser; D = aggregate read-only DB evidence; U = independently executed actual pinned pure TypeScript in Node 24 with synthetic inputs; S = source/CI review; B = blocked, not tested. A failed test is distinct from B. CI [50351204498](https://github.com/bmkamel/ai-workplace/actions/runs/50351204498) shows typecheck, unit tests, development-mode build and public smoke success at baseline; it is not a fresh authenticated end-to-end run. The repo tree contains 202 route TSX files (165 under authenticated route directory; layouts/dynamic route source files are not unique pages); 143 test-file entries including supporting files/artifacts. Inventory is Appendix A, not a claimed test result.

RTM: 136 requirements; 40 unverified, 13 implemented, 79 tested, 4 deployed, 0 accepted. Evidence coverage 96/136=70.6%; 83/136=61.0% tested/deployed by recorded status. Previously disclosed equal-row scoring 0/.5/.75/.9/1 gives ~51% full-scope maturity, a judgement model, **not** product acceptance or statistical confidence. Use ~50–60% as indicative only; no new authenticated evidence justifies raising it. Each family needs a defensible, evidence-backed acceptance denominator. Do not inflate using duplicate PRs or unmerged content.

## 1. What was actually used

| Activity | Inputs/action and observation | Result |
|---|---|---|
| Home short assessment | Five answers; 4 right, 1 wrong; explanatory IFRS 15 feedback; 80%; screen suggests advanced/manager-level role | L pass interaction; critical educational overclaim: 5 items cannot establish readiness |
| Full public assessment | 16 questions, 12 right; 75%, reload later retains local attempt record; readiness evidence expects additional attempts | L pass public flow only, server persistence not established |
| Bank reconciliation practice | Synthetic example close/check 49,500 | L pass sampled case |
| Straight-line depreciation | 120,000 cost, 20,000 residual, five years -> 20,000 annual; rejects residual above cost | L pass positive/one negative; U edge failures below |
| VAT | Gross 1,140 at 14% -> net 1,000, tax 140 | L pass arithmetic, not full tax return or country compliance |
| Payroll | Generic 15,000, employer 12.5%, employee 11% -> net 13,350, 3,525 payable, 16,875 cost | L pass generic arithmetic; no country/eligibility selector demonstrated |
| Feasibility | Price lower than variable cost rejected | L pass negative case |
| CV | Synthetic details entered, template and preview rendered; AI requires auth; exports not exercised | L partial |
| Language and theme | Arabic dir RTL, lang ar; dark and light toggling restored; sampled desktop widths no horizontal overflow | L partial; AA contrast, keyboard, mobile and full bilingual content unverified |
| Video | Public introductory clip played (~5.04 sec); no caption tracks on inspected element | L pass intro, not training |
| Public browse | Sampled pages for career paths, academy list, simulation, library, jobs, challenge, IFRS/IPSAS paths, tracks, article, institution, contact and policies/status | L reachable/visible, not all underlying actions; jobs mainly CTA; free offering/indicative pilot pricing |
| Security gate | Direct protected routes for dashboard, onboarding, journey, eight ERP hubs, country packs, office, assistant, certificates, interview, youth, admin users sent unauthenticated visitor to sign-in with continuation | L positive unauth check only; not role/tenant authorization |

## 2. Read-only database and integration evidence

190 public tables with RLS enabled; 302 policies. Two tables without policies are not automatically accessible (deny by default); owner/service-role bypass needs independent review, not a defect by itself. Least-privilege checks show anon/auth no TRUNCATE; selected direct sensitive reads/inserts denied; comprehensive role isolation and privilege/RPC behaviour remain untested. Repo migration journal has 20 entries and live history reports 20 recorded migrations; count agreement is not schema equivalence or content hash verification. Five posted journals balance (aggregate 31,150 each side). 97 standard-register records, including historical/superseded material, are not 97 independently validated courses. 24 enabled registered agents do not prove autonomous activity; 224 historical successful AI gateway entries, latest 7 Dec, are not evidence of current secondary provider failover or voice operation. Academy DB content: 5 lessons, 5 quizzes; zero module videos. No paid subscription/payment transaction or persisted mini-challenge attempt found. These are table-level observations at inspection, not traffic or market claims. No account-level records included.

## 3. Independent functional/accounting oracles

Actual pinned modules fetched from GitHub and executed with Node 24. All numbers below are synthetic, not financial advice, not real payroll.

| Subsystem and test | Observed | Acceptance |
|---|---|---|
| Seven non-SAP ERP rule engines (`src/lib/erp-simulators.ts`) | Vendor invoice 1,000 + 5% VAT; customer 2,000 + 5%; vendor paid 1,050; customer collected 1,575; all seven balanced; AR 525, AP 0, net VAT 50 | U passed same deterministic cycle; not seven independ­ently authenticated UIs |
| Oracle engine negative cases | Invalid calendar date 2026-02-30 accepted; duplicate reference accepted; invoice allowed tax account 1150 as operating account | U fail; P0 posting integrity; fix common validator and transaction identity |
| Payroll support | Gross 15,000, employer 15%, worker 11%, support 2.5%, employer cost 1,875; net 13,350; remittance 3,525; journal balanced | U pass conditional example only |
| Payroll capped | Gross 20,000; ceiling 16,700; employer 18.75%, employee 11%; employer cost 3,131.25; net 18,163 (no income tax in fixture); balanced | U pass conditional example |
| Period close | Revenue 50,000, expenses 20,000; profit 30,000, retained earnings 40,000; balanced; unbalanced trial balance rejected | U pass |
| Depreciation | 100 over 3 years: displayed charges sum 99.99 but accumulated 100; 2.5-year input stops at year 2, book 20 | U fail; cents reconciliation and partial-period policy |
| VAT calculator negative | Invalid rate -100 on extraction produces non-finite result | U fail; validate server/component-independent finite inputs |
| Diagnosis | Nonfinite correct count produces advanced and conclusive output | U fail; finite integer count and defensible mastery threshold |
| AI budget | 1,000 parallel simulated in-memory CAS claims, limit 200: 200 allowed, 800 refused, store count 200; outage denies | U pass contract, not true SQL/provider/concurrency test |
| Academy catalogue | Five academies, 20 units, 40 graded items, 20 critical items, 20 units with planned video, catalogue structural validator 100% | U pass structural checks, NOT course delivery, independent key verification, or teaching/media quality |
| Institution seat logic | Synthetic repeated member counted twice for seat utilization | U fail; unique membership and database uniqueness required |

### P0 — national VAT code collision (static evidence)
`src/lib/sap-posting.ts:64–98`: suffix mapping covers AE, SA, EG, OM, BH only, but it iterates all VAT-enabled country packs. Countries without mapping acquire colliding undefined identifiers and later packs overwrite earlier entries. `settings()` reuses that identifier. Example source profiles Jordan 16% and Ireland 23% conflict (rate examples from code, not current legal advice). Assign stable country+tax-treatment IDs and prohibit collisions; assert code, direction, rate, account and country for every existing pack; test standard/zero/exempt/reverse-charge separately. Do not expand foreign pack scope without owner approval. This finding is S, not a live protected SAP transaction. Regression-test AE/EG/SA unaffected as well.

## 4. Professional accounting and standards content

Egypt and UAE pack text is meaningfully developed and references authorities; compare `src/data/country-packs.ts` sections and `docs/reviews/egypt-uae-proof-matrix.md`. That matrix explicitly has PENDING SME/legal sign-off. Official source spot checks on this date:
- Egyptian NOSI [2026 limit announcement](https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx): floor 2,700 / ceiling 16,700 from 1 Jan 2026, matches pack and tested ceiling. Verify year rollover and new announcements before 2027. Separate insurable pay from taxable pay, payroll withholding bands, and benefits; don't imply one gross-rate formula is compliant.
- [GPSSA official contribution guidance](https://gpssa.gov.ae/pages/en/media-center/news/gpssa-insureds-contribution-payment-may-be-extended-15th-day-each-month): 2023 regime 11% employee, 15% employer, 2.5% government support for eligible private-sector contribution salary below AED 20,000; private wage floor/ceiling 3,000/70,000. [Older regime FAQ](https://gpssa.gov.ae/pages/en/help/faq/what-distribution-contributions-due-insured-individuals): 5% employee / 15% employer, government support for private sector; distinct applicability. Pack describes these regimes; generic calculator does not prove automated classification. Acceptance matrix: national/expat, jurisdiction including separate authorities, eligibility/previous insurance, employer sector, salary composition, 19,999.99/20,000/20,000.01, floor/ceiling, rounding, remittance and government share, join/leave and historic effective dates.
- [FTA corporate tax FAQ](https://www.tax.gov.ae/en/faq.aspx?keyword=What+are+the+UAE+CT+rates): general threshold 375,000 and rate 9% above, not universally every taxpayer; require separate taxpayer eligibility/exemptions and dates. Both EG and AE: VAT input/output, mixed taxable/exempt supplies, credit notes, advances, refunds, filing period, FX, invoice requirements and reconciliation to GL.
- [IFRS 15 official summary](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/): course should require contract identification, performance obligations, transaction price, allocation and recognition with scenarios (not merely memorising a label).
- [IAS 16 official standard](https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ias-16-property-plant-and-equipment.pdf): test depreciable amount, in-service dates, components, useful life/reassessment, impairment/disposal and ledger effects; calculator no substitute for fixed asset workflow.
- [IFRS 18 official summary](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-18-presentation-and-disclosure-in-financial-statements/): effective annual periods beginning 1 Jan 2027, early adoption permitted; replaces IAS 1. Require comparative transition, category/subtotals and disclosures; version scenario by reporting period. 
Do not use these spot checks as comprehensive legal or standards compliance. Add IAS 2 cost/NRV, IAS 7 cash flow, IAS 8 errors/estimates, IAS 12 deferred tax, IAS 21 FX, IAS 36 impairment, IAS 37 provision, IFRS 9 ECL, IFRS 16 lease, IFRS 10 consolidation; separate IPSAS public-sector recognition/budget and local EAS. Each task has source paragraph/reference, effective date, applicable entity, journal, trial balance, report, explanation, counterexample, bilingual reviewer sign-off. No copying protected standards or proprietary vendors' interfaces/assets; original training UI and licensed content.

## 5. Educational interaction and authentic graduate evidence

Five-question public classification must say preliminary indicative assessment and never imply job-role qualification; diagnostic engine itself uses ten answered questions as minimum for a firm indication. Even 10 is not validation of competency: design blueprint per competency, item difficulty, correct keys, rationale, distractors and critical errors; independent accounting SME moderation, accessibility, retest and reliability. Avoid all-credit for clicking a learning card. Gate credential only by server-verifiable assessed evidence and explicit rubric. Show why wrong with worked examples; safe hints, retry, adaptive remediation, spaced repetition, mastery, job task and explanation; provide learner progress history, portfolio and consent-based sharing.

Convert 157 publicly available tools/example cards into real scenario interactions only where aligned to approved scope, not 157 disconnected demos. A complete scenario: opening balances/company role -> inbox/event -> authentic documents -> input and accounting decision -> approval/posted ledger -> financial reporting -> explain variance -> feedback/retry -> assessed evidence -> certificate and career passport. Introduce Arabic-first source documents, realistic synthetic messy cases, partial credits, critical fail rules and instructor review. Videos: per-unit Arabic and English captions/transcript, playback/mobile, clear objectives, pause-and-practice, accessible alternative, just-in-time feedback; 20 planned does not mean 20 published. 

## 6. Additional controls, legal and commercial

| Priority / finding | Evidence and repair / acceptance |
|---|---|
| P0 assessment/credential integrity | Static review `src/lib/practice-evidence.functions.ts`, `src/lib/certificates.functions.ts` and DB indexes: check-before-insert dedupe not atomic for selected evidence/credential identities. Migration proposal not release proof. Enforce transactional unique submission/dedupe identity, replay-safe challenge/points/cert issuance, immutable attempt history, revocation and verification; test replay + parallel requests in isolated staging; retest after a fresh migration. |
| P0 authorization and dependency | Public redirect is not authorization proof. #161 merged after pinned audit; dependency and least-privilege deployment follow-up; validate direct API role and storage policies, signed media and least privilege, no cross-account/institution data leakage or write; test from two synthetic learners with permission; no exploit traffic in production. |
| P0 production test/release guard | Authenticated E2E workflow manual/offline while README describes push/PR; align docs and gate CI on isolated fixture/staging E2E. No real production DB sharing, restore rehearsal, signed build identity, rollback; prefer isolated staging with synthetic dataset, use test user only for normal benign flows. |
| P0 consent and young users | `src/routes/auth.tsx` signup consent exists; server-side consistent versioned consent across email and OAuth/new-user creation and continuation unverified. Youth choice 15–18 visible, no matching guardian/age flow independently observed. Scope/legal review, age-appropriate privacy, guardian where applicable, deletion/export, policy version/audit; no youth account during audit. |
| P0 truthful purchase claims | No paid rollout. Checkout, VAT receipt, payment webhook validation/replay, entitlements, failures/cancellations/refunds/chargebacks, accounting reconciliation and paid launch gate not independently accepted. Keep paid flag off; sandbox payment only; no purchase in this audit. Signup "final" wording and refund text should align and preserve mandatory rights; independent lawyer by selling jurisdiction to review refund, digital access, consumer/privacy and IP/license. Do not claim non-refund clause always enforceable. |
| P1 AI | Real signed-in low-cost call, source-grounded accounting response, prompt injection/safe refusal and no data leakage, redaction, quote/estimate vs real consumption, provider outage/fallback, persisted session, voice accessibility, latency/cost budget and observability. Agent registry alone not real autonomous staff. |
| P1 academies & career | Academic assessment passes/critical items, versioned attempts, retest; `src/lib/academy.functions.ts` lesson-count/score logic needs richer objective evidence; portfolio consent, authentic interview with rubric, CV exports Arabic, verification & revocation. |
| P1 office/company | Persist company event -> task/approval -> ledger -> impact; office mail/meetings/calendar/file uploads and downloads; file validation, access, Arabic filenames and PDF, statuses, failure recovery. Real practice not just metadata/rule cards. |
| P1 institution | Real seat uniqueness, role/invite/cohort/programme/dashboard/reporting, tenant-scoped aggregates, enrollment, consent, exports, isolation; demonstrate with test institutions only in staging. |
| P1 accessibility/UX | Responsive mobile/desktop 360–1440, keyboard focus/order, names, form error/required states, screen reader, contrast, RTL mixed numbers/English code, loaders, retry, offline/slow connection, localization, no dead navigation; test downloads and browser history. |

## 7. Completion roadmap and field-by-field acceptance protocol

**Wave 0 — release stop / QA owner, accounting engineer, security engineer:** repair P0 arithmetic/ledger/date/duplicate and VAT identity; verify #161 deployment; add boundary and property-based regression tests; independent review by human or authorised second reviewer. Establish staging isolation, immutable fixture seed, release SHA proof. Acceptance: errors reproduce before and disappear after, balanced trial balance and ledger/account dimension; all critical authorization and replay tests pass. No self-merge.

**Wave 1 — integrated learner E2E / UX+educational+QA owners:** synthetic professional learner sign-in (user-controlled signup), onboarding, diagnose, tailor, learning, practice, whole-company tasks and ledger, office, AI, resume/interview/portfolio/certificate, sign-out and resume. In production benign flows only (no payment, destructive action, admin access, or unnecessary provider spend). Stage isolation/replay/negative permission testing elsewhere. Gate: every stage has screenshot/observation, route, fixture, expected and actual, persistence after reload/sign-out, an independent verified trail; no bypass for certification.

**Wave 2 — domain curriculum/content / qualified accounting reviewer:** prioritize Egypt/UAE/GPSSA then Saudi/GCC/Arabic approved scope; professional reviewed tasks across standards, financial and public-sector accounting, audits, taxation and ERP cycles; training media/mobile/accessibility and bilingual terminology. No foreign scope expansion. Publish versioned evidence and named SME review.
**Wave 3 — institutional and revenue / product, legal, security, ops:** cohort/tenant testing, sandbox payment/entitlement/refund and reconciliation, legal/rights/privacy review, pricing transparency, backup/restore and incident handling, learner pilot feedback. Review acceptance gates and decision again before selling.

For EVERY route/role/state and every control, assign ID `QA-[route]-[control]-[case]`. Capture path, role, viewport, visible label, field type, required/default, valid/min/max/empty/wrong type, decimal/Unicode/date/locale, error/help/keyboard state, save/submit, double click/retry, cancel/back, refresh and persisted value (synthetic only), cross-field checks, permissions, linked task/ledger/evidence, source traceability, owner, expected/actual, PASS/FAIL/BLOCKED/NOT-RUN. Use one row per case; avoid conflating reachability and field verification. Prioritise high-risk cases before benign completeness. Record dynamic fixture identifiers and evidence without PII. For files/logs avoid personal data and credentials. Require two reviewers (engineering and domain) for accounting/credential gates; legal review is separate. At present exhaustive authenticated field inventory and execution remain BLOCKED. Appendix is the source inventory and starting denominator, not acceptance.

## Appendix A — exact pinned route source inventory
All paths below exist at the baseline; routes may be wrappers, nested/dynamic, and/or alias the same screen. No file is marked individually accepted. Use the explicit live interactions in §1; all other controls and route variants remain NOT-RUN or BLOCKED pending per-field audit. 
- `src/routes/__root.tsx`
- `src/routes/_authenticated/academy.$slug.tsx`
- `src/routes/_authenticated/achievements.tsx`
- `src/routes/_authenticated/admin.ai-agents.tsx`
- `src/routes/_authenticated/admin.ai-content.tsx`
- `src/routes/_authenticated/admin.ai-gateway-logs.tsx`
- `src/routes/_authenticated/admin.ai-providers.tsx`
- `src/routes/_authenticated/admin.ai-skills.tsx`
- `src/routes/_authenticated/admin.approval-matrix.tsx`
- `src/routes/_authenticated/admin.audit-logs.tsx`
- `src/routes/_authenticated/admin.branding.tsx`
- `src/routes/_authenticated/admin.companies.tsx`
- `src/routes/_authenticated/admin.competencies.tsx`
- `src/routes/_authenticated/admin.contact-submissions.tsx`
- `src/routes/_authenticated/admin.content-control.tsx`
- `src/routes/_authenticated/admin.content.tsx`
- `src/routes/_authenticated/admin.departments.tsx`
- `src/routes/_authenticated/admin.dev-studio.tsx`
- `src/routes/_authenticated/admin.growth.tsx`
- `src/routes/_authenticated/admin.industry-coa.tsx`
- `src/routes/_authenticated/admin.integrations.tsx`
- `src/routes/_authenticated/admin.job-grades.tsx`
- `src/routes/_authenticated/admin.modules.tsx`
- `src/routes/_authenticated/admin.page-visibility.tsx`
- `src/routes/_authenticated/admin.paypal.tsx`
- `src/routes/_authenticated/admin.permissions.tsx`
- `src/routes/_authenticated/admin.scenarios.tsx`
- `src/routes/_authenticated/admin.seed-sectors.tsx`
- `src/routes/_authenticated/admin.seo.tsx`
- `src/routes/_authenticated/admin.standard-videos.tsx`
- `src/routes/_authenticated/admin.standards.tsx`
- `src/routes/_authenticated/admin.users.tsx`
- `src/routes/_authenticated/admin.vacancies.tsx`
- `src/routes/_authenticated/aging-reports.tsx`
- `src/routes/_authenticated/analytics.tsx`
- `src/routes/_authenticated/applications.tsx`
- `src/routes/_authenticated/ask-finance.tsx`
- `src/routes/_authenticated/assistant.tsx`
- `src/routes/_authenticated/bank-reconciliation.tsx`
- `src/routes/_authenticated/branches.tsx`
- `src/routes/_authenticated/budget-execution-tracker.tsx`
- `src/routes/_authenticated/budgets.tsx`
- `src/routes/_authenticated/career-progression.tsx`
- `src/routes/_authenticated/case-study.tsx`
- `src/routes/_authenticated/cash-flow-forecast.tsx`
- `src/routes/_authenticated/certificates.tsx`
- `src/routes/_authenticated/challenges.$key.tsx`
- `src/routes/_authenticated/challenges.tsx`
- `src/routes/_authenticated/cohorts.tsx`
- `src/routes/_authenticated/commitments.tsx`
- `src/routes/_authenticated/competencies.tsx`
- `src/routes/_authenticated/contract.$id.tsx`
- `src/routes/_authenticated/contracts.tsx`
- `src/routes/_authenticated/country-packs.tsx`
- `src/routes/_authenticated/crm.tsx`
- `src/routes/_authenticated/currencies.tsx`
- `src/routes/_authenticated/dashboard.tsx`
- `src/routes/_authenticated/document-registry.tsx`
- `src/routes/_authenticated/documents.tsx`
- `src/routes/_authenticated/employment-terms.tsx`
- `src/routes/_authenticated/equity-statement.tsx`
- `src/routes/_authenticated/erp-dynamics.invoice.tsx`
- `src/routes/_authenticated/erp-dynamics.tsx`
- `src/routes/_authenticated/erp-netsuite.bill.tsx`
- `src/routes/_authenticated/erp-netsuite.tsx`
- `src/routes/_authenticated/erp-odoo.bill.tsx`
- `src/routes/_authenticated/erp-odoo.tsx`
- `src/routes/_authenticated/erp-oracle.ap-invoice.tsx`
- `src/routes/_authenticated/erp-oracle.tsx`
- `src/routes/_authenticated/erp-qb.bill.tsx`
- `src/routes/_authenticated/erp-qb.tsx`
- `src/routes/_authenticated/erp-sage.invoice.tsx`
- `src/routes/_authenticated/erp-sage.tsx`
- `src/routes/_authenticated/erp-sap.customers.tsx`
- `src/routes/_authenticated/erp-sap.f-28.tsx`
- `src/routes/_authenticated/erp-sap.f-53.tsx`
- `src/routes/_authenticated/erp-sap.f01.tsx`
- `src/routes/_authenticated/erp-sap.f110.tsx`
- `src/routes/_authenticated/erp-sap.fb03.tsx`
- `src/routes/_authenticated/erp-sap.fb50.tsx`
- `src/routes/_authenticated/erp-sap.fb60.tsx`
- `src/routes/_authenticated/erp-sap.fb70.tsx`
- `src/routes/_authenticated/erp-sap.fbl1n.tsx`
- `src/routes/_authenticated/erp-sap.fbl5n.tsx`
- `src/routes/_authenticated/erp-sap.fs10n.tsx`
- `src/routes/_authenticated/erp-sap.me21n.tsx`
- `src/routes/_authenticated/erp-sap.migo.tsx`
- `src/routes/_authenticated/erp-sap.miro.tsx`
- `src/routes/_authenticated/erp-sap.tsx`
- `src/routes/_authenticated/erp-sap.va01.tsx`
- `src/routes/_authenticated/erp-sap.vendors.tsx`
- `src/routes/_authenticated/erp-sap.vf01.tsx`
- `src/routes/_authenticated/erp-sap.vl01n.tsx`
- `src/routes/_authenticated/erp-workday.invoice.tsx`
- `src/routes/_authenticated/erp-workday.tsx`
- `src/routes/_authenticated/erp.tsx`
- `src/routes/_authenticated/esg.tsx`
- `src/routes/_authenticated/events.tsx`
- `src/routes/_authenticated/financial-ratios.tsx`
- `src/routes/_authenticated/financial-reports.tsx`
- `src/routes/_authenticated/fiscal-years.tsx`
- `src/routes/_authenticated/fixed-assets.tsx`
- `src/routes/_authenticated/fraud-detection.tsx`
- `src/routes/_authenticated/future-leaders.$companyId.tsx`
- `src/routes/_authenticated/future-leaders.index.tsx`
- `src/routes/_authenticated/future-leaders.new.tsx`
- `src/routes/_authenticated/future-leaders.tsx`
- `src/routes/_authenticated/gfs-coa-browser.tsx`
- `src/routes/_authenticated/gov-entities.tsx`
- `src/routes/_authenticated/insights.tsx`
- `src/routes/_authenticated/interview.$id.scorecard.tsx`
- `src/routes/_authenticated/interview.$id.tsx`
- `src/routes/_authenticated/inventory-valuation.tsx`
- `src/routes/_authenticated/inventory.tsx`
- `src/routes/_authenticated/investments.tsx`
- `src/routes/_authenticated/ipsas-government.tsx`
- `src/routes/_authenticated/ipsas-reports.tsx`
- `src/routes/_authenticated/journey.$stage.tsx`
- `src/routes/_authenticated/journey.tsx`
- `src/routes/_authenticated/knowledge-base.tsx`
- `src/routes/_authenticated/knowledge.tsx`
- `src/routes/_authenticated/loans.tsx`
- `src/routes/_authenticated/manager-call.$sessionId.tsx`
- `src/routes/_authenticated/manufacturing.tsx`
- `src/routes/_authenticated/marketplace.new.tsx`
- `src/routes/_authenticated/marketplace.tsx`
- `src/routes/_authenticated/meetings.tsx`
- `src/routes/_authenticated/mentors.tsx`
- `src/routes/_authenticated/mobile-sso.tsx`
- `src/routes/_authenticated/my-progress.tsx`
- `src/routes/_authenticated/nft-certificates.tsx`
- `src/routes/_authenticated/notifications.tsx`
- `src/routes/_authenticated/office-skills.tsx`
- `src/routes/_authenticated/office.tsx`
- `src/routes/_authenticated/onboarding.tsx`
- `src/routes/_authenticated/payroll.tsx`
- `src/routes/_authenticated/performance-reviews.tsx`
- `src/routes/_authenticated/points-shop.tsx`
- `src/routes/_authenticated/policies.$slug.tsx`
- `src/routes/_authenticated/policies.tsx`
- `src/routes/_authenticated/pos.tsx`
- `src/routes/_authenticated/procurement.tsx`
- `src/routes/_authenticated/profile.tsx`
- `src/routes/_authenticated/profit-centers.tsx`
- `src/routes/_authenticated/projects.tsx`
- `src/routes/_authenticated/quick-interview.tsx`
- `src/routes/_authenticated/readiness.tsx`
- `src/routes/_authenticated/risk.tsx`
- `src/routes/_authenticated/route.tsx`
- `src/routes/_authenticated/sales.tsx`
- `src/routes/_authenticated/security.tsx`
- `src/routes/_authenticated/tax.tsx`
- `src/routes/_authenticated/training-plan.$offerId.tsx`
- `src/routes/_authenticated/transcript.tsx`
- `src/routes/_authenticated/treasury.tsx`
- `src/routes/_authenticated/vacancies.tsx`
- `src/routes/_authenticated/virtual-jobs.tsx`
- `src/routes/_authenticated/virtual-offers.tsx`
- `src/routes/_authenticated/voice-clone.tsx`
- `src/routes/_authenticated/voice-realtime.tsx`
- `src/routes/_authenticated/welcome.$sessionId.tsx`
- `src/routes/_authenticated/workflows.tsx`
- `src/routes/_authenticated/workforce.$role.tsx`
- `src/routes/_authenticated/workforce.tsx`
- `src/routes/_authenticated/workspace.$id.tsx`
- `src/routes/_authenticated/workspace.index.tsx`
- `src/routes/about.tsx`
- `src/routes/academies.$slug.tsx`
- `src/routes/academies.index.tsx`
- `src/routes/academies.tsx`
- `src/routes/assessment.tsx`
- `src/routes/auth.tsx`
- `src/routes/career-paths.$slug.tsx`
- `src/routes/career-paths.index.tsx`
- `src/routes/career-paths.tsx`
- `src/routes/challenge.tsx`
- `src/routes/coa-templates.tsx`
- `src/routes/contact.tsx`
- `src/routes/cv-builder.manage.tsx`
- `src/routes/cv-builder.tsx`
- `src/routes/diagnostics.tsx`
- `src/routes/for-organizations.tsx`
- `src/routes/index.tsx`
- `src/routes/intellectual-property.tsx`
- `src/routes/jobs.$jobId.tsx`
- `src/routes/jobs.index.tsx`
- `src/routes/library.$slug.tsx`
- `src/routes/library.index.tsx`
- `src/routes/practice.$slug.tsx`
- `src/routes/pricing.tsx`
- `src/routes/privacy.tsx`
- `src/routes/refund-policy.tsx`
- `src/routes/reset-password.tsx`
- `src/routes/simulation.tsx`
- `src/routes/status.tsx`
- `src/routes/terms.tsx`
- `src/routes/tools.tsx`
- `src/routes/tracks.$trackId.tsx`
- `src/routes/tracks.index.tsx`
- `src/routes/tracks.tsx`
- `src/routes/u.$id.tsx`
- `src/routes/verify.$ref.tsx`

## Closure
This is an initial professional audit with reproducible observations, not a final full-site signoff. Attach signed-in per-field evidence as Phase 2 to this review after authentication, against the same pinned baseline or expressly record changes. The goal is an actual end-to-end learning/work simulation, not a marketing catalogue of features. Keep #116 open until its acceptance gates are independently demonstrated.

