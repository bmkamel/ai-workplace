# Egypt + UAE proof matrix (IR-10 / IR-11 start, 2026-12-18)

Status: **evidence map, not professional sign-off.** No SME/lawyer signature
exists yet; the "sign-off" column stays `PENDING` until a named reviewer
signs. Nothing here authorises paid subscriptions
(`PAID_SUBSCRIPTIONS_ENABLED=false`) or foreign/Europe pack work (owner gate).

Pack versions are the packs' `reviewedAt` values in
`src/data/country-packs.ts` (EG 2026-12-16, AE 2026-12-17), which are also
stamped on ERP ledger evidence as `country_pack_version`. Sources are the
official sources recorded on each pack; a row is only as strong as its test.

## Egypt (EG, pack reviewed 2026-12-16)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-eg-payroll-social` NOSI employer share, wage clamped EGP 2,700–16,700 (2026) | NOSI announcement 2025-11-30 (pack source) | Egyptian insured employee, Law 148/2019 | Graded task + explanation; ERP payroll posting practice | `tests/unit/egypt-pack.test.ts` (16,700 × 18.75% = 3,131.25) | PENDING |
| `country-eg-nosi-floor` NOSI floor EGP 506.25 | NOSI announcement 2025-11-30 | Insured employee below floor | Graded task | `egypt-pack.test.ts`, `country-tasks.test.ts` | PENDING |
| `country-eg-invoice-tax` VAT 14% to input 1150 | ETA (Law 67/2016 standard rate, pack §vat) | Registered supplier invoice, ETA e-invoice | Graded task; ERP vendor-invoice ledger evidence re-graded server-side at 14% | `egypt-pack.test.ts`; `ledger-evidence.test.ts` (EG 14%) | PENDING |
| `country-eg-machinery-vat` 5% service-production equipment | ETA / pack §vat | Registered service business with required documents | Graded task (14% trap) | `egypt-pack.test.ts`, `country-tasks.test.ts` | PENDING |
| `country-eg-corporate-tax` 22.5% general rate | ETA / pack §income-corporate-tax | Company under general rate, no simplified regime | Graded task | `egypt-pack.test.ts` | PENDING |
| `country-eg-filing-deadline` Form 10 calendar rule | ETA monthly Form 10, end of following month (pack §vat) | Monthly VAT registrant; Jan 2026 period → 28 Feb 2026 | Graded task with concrete period; `egyptVatFilingDeadline` pure function | `ledger-evidence.test.ts` IR-10 block (28/29 leap/30/31) | PENDING |
| `country-eg-end-of-service` EOS inside NOSI rates (1%+1%), no Gulf gratuity | Pack §payroll/labour | Insured employee | Graded task, expected 0 separate gratuity | `egypt-pack.test.ts` | PENDING |
| ERP simulator vendor/customer invoice, payment, VAT return, period close (EG VAT injection 14%) | Model chart 1150/2050/1100/2010/1020; pack simulation profile | Training entity (simulation, not a real filing) | Server ledger-event evidence (`practice:erp:<system>`), practice-only, re-graded by `reproduceGrade` | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |

## UAE (AE, pack reviewed 2026-12-17)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-ae-payroll-social` GPSSA employer 15%, contribution salary clamped AED 3,000–70,000 | GPSSA Decree-Law 57/2023 (pack source) | **Emirati, first employed ≥31 Oct 2023, private sector in Dubai** (not Abu Dhabi/Sharjah government schemes); contribution salary = contract salary before clamp; no 2.5% support ≥AED 20,000 | Graded task with full case identification in scenario text (IR-10) | `uae-pack.test.ts` (70,000 × 15% = 10,500); `ledger-evidence.test.ts` identification block | PENDING |
| `country-ae-gpssa-gov-support` employer effectively 12.5% below AED 20,000 | GPSSA Decree-Law 57/2023 | Same identification; contribution salary AED 15,000 | Graded task (full-15% trap) | `uae-pack.test.ts` via country tasks; identification block | PENDING |
| `country-ae-invoice-tax` VAT 5% to input 1150 | FTA VAT (pack §vat) | Tax invoice with TRN | Graded task; ERP ledger evidence re-graded server-side at 5% | `uae-pack.test.ts`; `ledger-evidence.test.ts` (AE 5%, EG-rate trap fails) | PENDING |
| `country-ae-corporate-tax` 9% above AED 375,000 | FTA / pack §corporate-tax | Mainland company, no SBR/free-zone regime | Graded task | `country-tasks.test.ts` | PENDING |
| `country-ae-excise-sweetened` 2026 volumetric tiers | FTA Cabinet Decision 197/2025 (pack source) | Excise-registered producer, 6g/100ml → AED 0.79/L | Graded task | `country-tasks.test.ts` | PENDING |
| `country-ae-end-of-service` + `country-ae-eos-over-five` gratuity | UAE Labour Law 33/2021 / MOHRE (pack source) | Expatriate (no GPSSA), basic-pay basis | Graded tasks | `uae-pack.test.ts`, `country-tasks.test.ts` | PENDING |
| `country-ae-filing-deadline` VAT 28 days after period end | FTA (pack §vat) | Quarterly VAT registrant | Graded task | `uae-pack.test.ts` | PENDING |
| ERP simulator workflows (AE VAT injection 5%) | Model chart; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |

## Open (honest)

- Professional SME sign-off for every row above; legacy GPSSA Law 7/1999
  graded case, GCC-extension and alternative-savings cases, Egypt
  withholding/e-invoice lifecycle/credit-note end-to-end workflow (IR-11),
  and pack effective-date rollover process for 2027 figures.
- Ledger evidence is practice evidence only. Credential-track attempts,
  cross-device continuity proof and migration 0016 application remain open
  (proposed only, no production DDL).
