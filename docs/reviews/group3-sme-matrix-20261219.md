# Group 3 — EG/SA/AE rule injection + SME matrix (2026-12-19)

Repo: bmkamel/ai-workplace. Injection: `src/lib/country-rules.ts` +
`tests/unit/country-rules-group3.test.ts`. Research ownership stays with
ChatGPT/Codex issue #217 WS1 (register) — this batch does not duplicate it;
Claude PR #240 (merged 4ec725d, docs only) is the D1-D3 evidence input.
**SME sign-off: PENDING for every row. Nothing below is SME-approved.**

## What is injected where
| Surface | Injection |
|---|---|
| Payroll | `resolvePayrollRule(cohort, period)` -> `payrollForRule` -> existing `computePayroll` journal (6010/6013/2070/2071/2060) |
| ERP | `erpInvoiceTax`: EG 14% / SA 15% / AE 5%, input 1150, output 2050 |
| Contracts | `contractPayrollClause` pins rule id/version in force at start date (AR+EN) |
| Returns | `filingDueDates`: VAT (EG/SA end of next month; AE +28d), annual (EG +4mo, SA +120d, AE +9mo), social remittance |
| Reconciliation | `reconcileSocial`: employer cash + government + employee vs statutory total, variance must be 0 |
| Close | `closeChecklist` (recon/remit/VAT block close) + period-close TB vector in tests |

## SME matrix (honest status)
| Rule | Version | Evidence | SME |
|---|---|---|---|
| EG NOSI 18.75/11, band 2,700-16,700 | EG-NOSI-2026 (2026 only; 2027 throws, not extrapolated) | Official NOSI announcement via register; official page re-fetch PENDING | PENDING |
| SA GOSI legacy 11.75/9.75, band 1,500-45,000 | SA-GOSI-LEGACY | Official GOSI FAQ (annuities 9/9, SANED .75/.75, hazards 2) | PENDING |
| SA GOSI new cohort Jul steps to 13.75/11.75 (2028) | SA-GOSI-NEW-* (5 versions) | Official GOSI release confirms cohort +0.5pt/yr to 11%; exact July table secondary-corroborated | PENDING |
| SA non-Saudi hazards 2/0 | SA-GOSI-NON-SAUDI | Official GOSI FAQ | PENDING |
| AE GPSSA 2023: 15/11, gov 2.5% below 20,000, band 3,000-70,000 | AE-GPSSA-2023 | Official GPSSA 2025-02-23 | PENDING |
| AE GPSSA 1999: 15/5 = 20% credited, gov 2.5%, employer cash 12.5%, cap 50,000 | AE-GPSSA-1999 | Official GPSSA 2025-02-23 | PENDING |
| AE expatriate: no GPSSA (EOS/WPS) | AE-EXPAT-NO-GPSSA | Official via register | PENDING |
| VAT EG14/SA15/AE5 + due dates | VAT_RULES | Pack/register; ETA/ZATCA/FTA page re-fetch PENDING | PENDING |

## D1-D3 disposition
- D1 (SA cohort unnamed): simulator example is legacy-labelled in EOS text;
  registry now forces cohort selection — legacy and new can no longer be
  silently mixed. ChatGPT WS1 research not redone.
- D2 (AE wording): separated statutory 15% / government 2.5% / cash 12.5%,
  threshold AED 20,000 only in the 2023 regime.
- D3 (AE prior joiners): PR #240 quoted GPSSA "private sector pays 12.5%";
  GPSSA 2025-02-23 states the full rule — 20% total, insured 5%, employer
  15%, government pays 2.5% on the private employer's behalf. So 12.5% is
  employer CASH, not the statutory rate; pack/task amounts were already
  correct, decomposition now reconciles to 20%. Register corrected.
- Oman SPF 6.5% (register D2 variant): out of Group 3 EG/SA/AE scope,
  remains owner/SME review; not injected.

## Open / blockers
- SME sign-off PENDING (all rows); ACCEPTED 0; subscriptions OFF.
- Official-page re-fetch still owed: NOSI 2026 page, GOSI July step table,
  ETA/ZATCA/FTA VAT pages.
- AI_STATE still says CURRENT GROUP 1 — Group 3 ran in parallel per owner
  order; Group 1 closure (panel re-run, staging) is not claimed here.
- Open PRs at start: #239 (Group 1, untouched), Dependabot #182-186.
