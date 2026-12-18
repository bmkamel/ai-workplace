# Egypt + Saudi Arabia + UAE + Kuwait + Qatar + Oman proof matrix (IR-10 / IR-11, updated 2026-12-19)

Owner decision 2026-12-18: Saudi Arabia joins Egypt and the UAE at equal
deep focus in the two completion batches and the audit plan. Saudi graded
tasks rise from 4 to 12 (Egypt 11, UAE 12; 123 country tasks in total).
Kuwait follows in the Arab/Gulf order (2026-12-18): 4 to 12 tasks, 131 in total.
Qatar follows Kuwait (2026-12-18): 4 to 12 tasks, 139 in total.
Oman follows Qatar (2026-12-19): 4 to 12 tasks, 147 in total.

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
| `country-eg-withholding-nonresident` 20% WHT on non-resident services, EGP 500,000 → 100,000 withheld, 400,000 net | ETA / pack §income-corporate-tax (20% unless treaty reduces) | Egyptian payer, non-resident service provider, no treaty relief | Graded task; journal in explanation (remittance obligation, not VAT/corporate tax) | `country-tasks.test.ts` IR-10/11 block (14% trap fails) | PENDING |
| `country-eg-credit-note-vat` ETA credit note reverses output VAT 50,000 × 14% = 7,000 in 2050 | ETA e-invoicing (pack §e-invoicing-eta) + Law 67/2016 14% | Registered seller, return in same period, credit note linked to original e-invoice | Graded task; full reversal journal (returns 50,000 + 2050 7,000 / receivables 1100 57,000), Form 10 effect | `country-tasks.test.ts` IR-10/11 block (full-invoice trap fails) | PENDING |
| `country-eg-eta-rejected-input-vat` rejected ETA invoice reverses input VAT 100,000 × 14% = 14,000 out of 1150 | ETA e-invoicing lifecycle (pack §e-invoicing-eta): rejection/cancellation only within the window ETA sets per document type; after it, linked credit/debit note | Registered buyer rejecting a wrong supplier e-invoice in-window | Graded task; no Form 10 deduction while rejected | `country-tasks.test.ts` IR-10/11 completion block (0 trap fails) | PENDING |
| `country-eg-form10-reconciliation` output 140,000 − credit note 7,000 − input 56,000 = 77,000 net payable | ETA Form 10 + Law 67/2016 14% (pack §vat) | Monthly VAT registrant, accepted ETA invoices, no carried balances | Graded end-to-end reconciliation task tied to 2050/1150 | `country-tasks.test.ts` IR-10/11 completion block (84,000 trap fails) | PENDING |
| `country-eg-salary-tax-bands` salary tax on EGP 320,000 net after employee NOSI: exemption 20,000, base 300,000, bands 0/10/15/20/22.5% = 52,250/year | Law 91/2005 arts. 8/13 as replaced by Law 7/2024 (ETA); pack §income-corporate-tax now states the exact bands | Egyptian employee, annual net income after exemption up to EGP 600,000, monthly withholding + annual settlement | Graded task (top-rate-on-whole 67,500 trap named) | `egypt-pack.test.ts` (52,250) | PENDING |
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
| `country-ae-gpssa-legacy-1999` employer effectively 12.5% at 50,000 cap = 6,250; employee 5% = 2,500; government 2.5% with no 20,000 threshold | GPSSA Law 7/1999 rates/caps (pack source, re-verified 2026-12-18) | **Emirati insured before 31 Oct 2023, private sector in Dubai**, contract salary AED 60,000 clamped to 1,000–50,000 | Graded task with full case identification; 2023-regime traps named | `country-tasks.test.ts` IR-10/11 block (7,500 and 9,000 traps fail) | PENDING |
| `country-ae-gpssa-late-registration` AED 200/day/insured × 3 × 12 days = 7,200 | GPSSA registration within 30 days (pack §payroll) | Dubai private employer registering Emiratis late | Graded task; contributions still due from joining date | `country-tasks.test.ts` IR-10/11 block | PENDING |
| `country-ae-gpssa-gcc-extension` Bahraini government employee in Dubai: employer capped at UAE 15% = 3,000, employee 7% + 2% difference = 1,800, total 4,800 | GPSSA GCC Insurance Protection Extension (gpssa.gov.ae GCC overview, re-verified 2026-12-18): home-country law, employer share not above Emirati share, employee bears variance; Bahrain government 17%/7% on basic + social allowance | GCC national working in UAE outside home country | Graded task with full case identification | `country-tasks.test.ts` IR-10/11 completion block (1,400 trap fails) | PENDING |
| `country-ae-eos-alternative-savings` employer basic contribution 8.33% × 10,000 = 833 after 5 years (5.83% before), transfer within 15 days, voluntary employee top-up ≤25% | Cabinet Resolution 96/2023 Art. 6-7 (pack §payroll; re-verified 2026-12-18) | Private-sector employer voluntarily enrolled, employee >5 years service | Graded task; not deducted from salary, pre-enrolment gratuity preserved | `country-tasks.test.ts` IR-10/11 completion block (583 trap fails) | PENDING |
| ERP simulator workflows (AE VAT injection 5%) | Model chart; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |

## Saudi Arabia (SA, pack reviewed 2026-12-17, deepened 2026-12-18)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-sa-payroll-social` legacy GOSI employer 11.75%, wage clamped SAR 1,500-45,000 | GOSI contributory-wage limits (pack source) | Saudi insured before 3 Jul 2024, basic + housing | Graded task, cap SAR 5,287.50 | `tests/unit/saudi-pack.test.ts` | PENDING |
| `country-sa-gosi-new-entrant` employer 12.75% / employee 10.75% from Jul 2026 | GOSI new Social Insurance Law (Royal Decree M/273), annuities 10% per side Jul 2026-Jun 2027 rising to 11% in 2028 | Saudi first insured on/after 3 Jul 2024, no earlier period | Graded task, legacy-rate trap named | `saudi-pack.test.ts` (1,275) | PENDING |
| `country-sa-gosi-non-saudi` hazards only 2% employer, nil employee | GOSI branches (pack §payroll-gosi) | Non-Saudi employee | Graded task | `saudi-pack.test.ts` (200) | PENDING |
| `country-sa-invoice-tax` VAT 15% to input 1150 | ZATCA VAT (pack §vat) | Registered supplier, ZATCA e-invoice | Graded task; ERP VAT injection 15% | `saudi-pack.test.ts` (75,000) | PENDING |
| `country-sa-zakat-base` 2.5% of zakat base, adjusted-profit floor, Hijri prorating | ZATCA Implementing Regulations for Zakat Collection | Wholly Saudi/GCC-owned, Hijri year | Graded task, profit-basis trap named | `saudi-pack.test.ts` (100,000) | PENDING |
| `country-sa-mixed-ownership` 20% foreign profit share + 2.5% Saudi base share | ZATCA income tax + zakat regulations | 60% non-GCC / 40% Saudi resident company | Graded task, single-regime trap named | `saudi-pack.test.ts` (160,000) | PENDING |
| `country-sa-withholding-management` management fees 20%, royalties 15%, technical 5%, remit by day 10 | ZATCA withholding-tax guideline (pack §zakat-income-tax) | Saudi payer, non-resident no PE | Graded task, classification traps named | `saudi-pack.test.ts` (100,000) | PENDING |
| `country-sa-zatca-credit-note` linked credit note reverses output VAT, issue by 15th of next month | ZATCA e-invoicing Fatoora (pack §e-invoicing-zatca) | B2B standard invoice cleared, goods return | Graded task, full reversal journal | `saudi-pack.test.ts` (30,000) | PENDING |
| `country-sa-vat-return-reconciliation` output 300,000 - credit note 30,000 - input 120,000 = 150,000; monthly above SAR 40m supplies | ZATCA VAT return rules (pack §vat) | Registered company, valid e-invoices | Graded end-to-end reconciliation tied to 2050/1150 | `saudi-pack.test.ts` (150,000) | PENDING |
| `country-sa-end-of-service` + `country-sa-eos-resignation` half month first 5 years, month after; resignation 5-10 years two-thirds | Saudi Labour Law (HRSD, pack source) | Employee resigning ordinarily after 7 years | Graded tasks | `saudi-pack.test.ts` (100,000; 36,000) | PENDING |
| `country-sa-filing-deadline` zakat/income-tax return within 120 days of year-end | ZATCA (pack §zakat-income-tax) | Annual zakat/income-tax filer | Graded task | `country-tasks.test.ts` | PENDING |
| ERP simulator workflows (SA VAT injection 15%, GOSI/zakat accounts separate) | Model chart 1150/2050; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |

## Kuwait (KW, pack reviewed 2026-12-17, deepened 2026-12-18)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-kw-payroll-social` PIFSS employer 11.5% on KWD 1,000 example | PIFSS (pack source pifss.gov.kw) | Kuwaiti employee; expatriates outside scheme | Graded task | `tests/unit/kuwait-pack.test.ts` via country tasks | PENDING |
| `country-kw-pifss-ceiling` salary KWD 3,500 clamps to 2,750, employer 316.250, employee max 257.500 | PIFSS contribution ceiling (pack §payroll-pifss, re-verified 2026-12-18) | Kuwaiti private-sector employee | Graded task, uncapped trap named, 3-decimal KWD | `kuwait-pack.test.ts` (402.500 trap fails) | PENDING |
| `country-kw-pifss-employee-tier` 1,500 x 10.5% + 500 x 8% = 197.500 | PIFSS two-tier employee share (pack §payroll-pifss) | Kuwaiti employee above KWD 1,500 | Graded task | `kuwait-pack.test.ts` (210 trap fails) | PENDING |
| `country-kw-invoice-tax` + `country-kw-no-vat-invoice` no VAT in force, zero tax, nothing to 1150/2050 | Ministry of Finance (pack §vat): GCC framework signed, local implementation not started | Kuwaiti seller, domestic sale | Graded tasks; ERP simulation profile vatInForce=false | `kuwait-pack.test.ts` (GCC 5% = 500 trap fails) | PENDING |
| `country-kw-foreign-entity-tax` 15% x 400,000 = 60,000, return by 15th day of 4th month | Decree 3/1955 as amended by Law 2/2008 (pack §corporate-tax) | Foreign entity carrying on business in Kuwait, outside DMTT; wholly Kuwaiti/GCC-owned outside this tax | Graded task | `kuwait-pack.test.ts` | PENDING |
| `country-kw-zakat-nlst-kfas` zakat 1% + NLST 2.5% + KFAS 1% = 90,000 on adjusted bases of 2,000,000 | Law 46/2006 zakat, Law 19/2000 NLST (listed only), KFAS (pack §corporate-tax) | Kuwaiti shareholding company listed on Boursa Kuwait | Graded task; base-adjustment caveat in explanation | `kuwait-pack.test.ts` (40,000 NLST-omitted trap fails) | PENDING |
| `country-kw-contractor-retention` 5% x 800,000 = 40,000 retained until tax clearance, 760,000 paid | Ministry of Finance retention rule (pack §corporate-tax) | Kuwaiti payer, foreign contractor without clearance certificate | Graded task; retention is not final WHT or VAT | `kuwait-pack.test.ts` | PENDING |
| `country-kw-end-of-service` base indemnity half month/year first 5 years | Labour Law 6/2010 Art. 51 (pack §payroll-pifss) | Monthly-paid private-sector worker | Graded task | `country-tasks.test.ts` | PENDING |
| `country-kw-eos-resignation` 7 years, last wage 1,300, daily /26, full 6,750 x 2/3 = 4,500 | Labour Law 6/2010 Arts. 51-53 resignation shares 0/half/two-thirds/full | Indefinite contract, ordinary resignation | Graded task | `kuwait-pack.test.ts` (6,750 full-award trap fails) | PENDING |
| `country-kw-eos-cap` 25 years capped at 18 x 1,300 = 23,400 | Labour Law 6/2010 Art. 51 cap | Employer-ended contract | Graded task | `kuwait-pack.test.ts` (29,250 uncapped trap fails) | PENDING |
| `country-kw-filing-deadline` foreign-entity return about 3.5 months / 15th day of 4th month | Ministry of Finance (pack §corporate-tax) | Foreign-entity annual filer | Graded task | `country-tasks.test.ts` | PENDING |
| ERP simulator workflows (KW VAT injection 0%, no VAT accounts) | Model chart; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |


## Qatar (QA, pack reviewed 2026-12-18, deepened 2026-12-18)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-qa-payroll-social` GRSIA employer 14% on QAR 10,000 example | GRSIA (pack source grsia.gov.qa) | Qatari employee; expatriates outside scheme | Graded task | `tests/unit/qatar-pack.test.ts` via country tasks | PENDING |
| `country-qa-grsia-ceiling` wage QAR 120,000 clamps to 100,000, employer 14,000, employee max 7,000, paid by 5th | Social Insurance Law 1/2022 (pack §payroll-grsia, re-verified 2026-12-18) | Qatari private-sector employee | Graded task, uncapped trap named | `qatar-pack.test.ts` (16,800 trap fails) | PENDING |
| `country-qa-grsia-housing-cap` basic 15,000 + social 1,000 + housing capped 6,000 = 22,000, employee 7% = 1,540 | Law 1/2022 contributory-wage definition (pack §payroll-grsia) | Qatari employee with housing above QAR 6,000 | Graded task | `qatar-pack.test.ts` (1,750 trap fails) | PENDING |
| `country-qa-invoice-tax` + `country-qa-no-vat-invoice` no VAT in force, zero tax, nothing to 1150/2050 | GTA (pack §vat): GCC framework signed, VAT not implemented | Qatari professional-services seller, domestic invoice | Graded tasks; ERP simulation profile vatInForce=false | `qatar-pack.test.ts` (GCC 5% = 500 trap fails) | PENDING |
| `country-qa-mixed-ownership-tax` 49% foreign share of 2,000,000 x 10% = 98,000, return via Dhareeba within 4 months | Income Tax Law 24/2018 (pack §corporate-tax) | Mixed Qatari/non-GCC-foreign company, non-petroleum; wholly Qatari/GCC-owned exempt | Graded task | `qatar-pack.test.ts` (200,000 whole-profit trap fails) | PENDING |
| `country-qa-withholding-services` 5% x 400,000 = 20,000 final withholding, remitted by 16th of following month | Law 24/2018 withholding (pack §corporate-tax) | Qatari payer, non-resident technical-service provider without PE, no treaty relief | Graded task; gross-basis caveat in explanation | `qatar-pack.test.ts` | PENDING |
| `country-qa-excise-energy` energy drinks 100% x 50,000 = 50,000, charged once at import/production | Excise Law 25/2018 (pack §vat) | Excise-registered importer/producer | Graded task | `qatar-pack.test.ts` (25,000 trap fails) | PENDING |
| `country-qa-excise-sweetened` 10,000 litres at 9g/100ml x QAR 1.06 = 10,600 from 6 Jul 2026; 50% carbonated category abolished | Law 2/2026 amending Law 25/2018 (pack §vat) | Excise-registered sweetened-drink producer | Graded task | `qatar-pack.test.ts` | PENDING |
| `country-qa-end-of-service` base gratuity at least 3 weeks' basic wage per year | Labour Law 14/2004 Art. 54 (pack §payroll-grsia) | Worker after 1 year of service | Graded task | `country-tasks.test.ts` | PENDING |
| `country-qa-eos-basic` basic 13,000, weekly 3,000, 6 years = 54,000 on basic alone | Labour Law 14/2004 Art. 54 minimum, pro-rated | Expatriate worker, allowances excluded from base | Graded task | `qatar-pack.test.ts` (total-pay trap fails) | PENDING |
| `country-qa-filing-deadline` income-tax return within 4 months of year-end via Dhareeba | GTA (pack §corporate-tax) | Annual income-tax filer | Graded task | `country-tasks.test.ts` | PENDING |
| ERP simulator workflows (QA VAT injection 0%, no VAT accounts) | Model chart; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |


## Oman (OM, pack reviewed 2026-12-19, deepened 2026-12-19)

| Task / workflow | Source (official) | Applicable entity | Evidence in product | Deterministic test | Sign-off |
|---|---|---|---|---|---|
| `country-om-payroll-social` SPF employer 14.5% on OMR 1,000 example, employee 8% | Social Protection Fund (pack source spf.gov.om) | Omani employee below the OMR 3,000 branch ceiling | Graded task | `tests/unit/oman-pack.test.ts` via country tasks | PENDING |
| `country-om-spf-ceiling` wage OMR 4,000: capped branches 360 + uncapped 100 = employer 460, employee 245 | Social Protection Law Decree 52/2023 Art. 52 ceiling (pack §payroll-spf, re-verified 2026-12-19) | Omani employee above OMR 3,000 | Graded task, flat-14.5% trap named | `oman-pack.test.ts` (580 trap fails) | PENDING |
| `country-om-spf-non-omani` maternity 1% + sick leave 1% on OMR 2,000 = 40; 9% savings not yet started | Decree 52/2023 branches as amended by Decree 60/2025 (pack §payroll-spf) | Non-Omani employee, December 2026 | Graded task | `oman-pack.test.ts` (220 trap fails) | PENDING |
| `country-om-invoice-tax` VAT 5% on OMR 10,000 supplier invoice posts to 1150 | VAT Law Decree 121/2020 (pack §vat) | VAT-registered Omani buyer, domestic supply | Graded task; ERP simulation profile vatRatePercent=5 | `oman-pack.test.ts` | PENDING |
| `country-om-vat-reverse-charge` imported services OMR 20,000 self-accounted 5% = 1,000 output and input | Tax Authority reverse-charge guidance (pack §vat) | VAT-registered buyer of foreign services for taxable supplies | Graded task | `oman-pack.test.ts` (zero trap fails) | PENDING |
| `country-om-small-establishment-tax` qualifying small establishment 3% x 40,000 = 1,200 | Income Tax Law small-establishment regime (pack §corporate-tax) | Omani small establishment meeting every condition | Graded task | `oman-pack.test.ts` (6,000 trap fails) | PENDING |
| `country-om-withholding-services` 10% x 80,000 management fees = 8,000, remitted within 14 days after month-end | Income Tax Law withholding (pack §corporate-tax) | Omani payer, non-resident provider without PE, no treaty relief | Graded task | `oman-pack.test.ts` | PENDING |
| `country-om-excise-carbonated` carbonated drinks 50% of OMR 10,000 retail price = 5,000 | Excise regime (pack §vat): 100% tobacco/alcohol/pork/energy, 50% carbonated/sweetened | Excise-registered importer | Graded task | `oman-pack.test.ts` (3,000 wholesale trap fails) | PENDING |
| `country-om-pit-not-yet` 2027 income OMR 60,000, personal income tax 0 until 2028 | Royal Decree 56/2025, 5% above OMR 42,000 from 2028 (pack §corporate-tax) | Individual taxpayer, 2027 | Graded task | `oman-pack.test.ts` (900 trap fails) | PENDING |
| `country-om-end-of-service` one month's basic wage per year, 4 years on OMR 1,000 = 4,000 (corrected from old half-month scale) | Labour Law 53/2023 Art. 61 (pack §payroll-spf) | Non-Omani, service wholly after 31 Jul 2023 | Graded task | `oman-pack.test.ts` (2,000 old-scale trap fails) | PENDING |
| `country-om-eos-split` 2 pre-law years at half month + 3 post-law years at one month on OMR 600 = 2,400 | Labour Law 53/2023 Art. 61 with old-scale earlier service (pack §payroll-spf) | Non-Omani spanning 31 Jul 2023 | Graded task | `oman-pack.test.ts` (3,000 trap fails) | PENDING |
| `country-om-filing-deadline` quarterly VAT return and payment within 30 days of period end | Tax Authority (pack §vat) | VAT-registered filer | Graded task | `country-tasks.test.ts` | PENDING |
| ERP simulator workflows (OM VAT injection 5%, 1150/2050, 3-decimal OMR) | Model chart; pack simulation profile | Training entity (simulation) | Server ledger-event evidence, practice-only | `erp-simulators.test.ts`, `ledger-evidence.test.ts` | PENDING |


## Open (honest)

- Professional SME sign-off for every row above; Egypt/Saudi/UAE workflows
  end-to-end inside the ERP simulator screens (not only graded tasks),
  and pack effective-date rollover process for 2027 figures. GCC-extension,
  alternative-savings, ETA rejection lifecycle and Form 10 reconciliation
  graded cases closed 2026-12-18; Saudi equal-focus batch 2026-12-18 (123 country tasks: EG 11, SA 12, AE 12); Kuwait batch 2026-12-18 (131 country tasks: EG 11, SA 12, AE 12, KW 12); Qatar batch 2026-12-18 (139 country tasks: EG 11, SA 12, AE 12, KW 12, QA 12); Oman batch 2026-12-19 (147 country tasks: EG 11, SA 12, AE 12, KW 12, QA 12, OM 12). Every Egypt/Saudi/UAE/Kuwait/Qatar/Oman task id is now required to appear in
  this matrix by `country-tasks.test.ts` (IR-11 linkage test).
- Ledger evidence is practice evidence only. Credential-track attempts,
  cross-device continuity proof and migration 0016 application remain open
  (proposed only, no production DDL).


## Remaining Arab packs — Bahrain, Jordan, Lebanon, Syria, Iraq, Yemen, Palestine, Libya, Tunisia, Algeria, Morocco, Sudan (2026-12-19)

Owner order: complete the remaining Arab countries in one mega batch at equal depth (Oman landed separately in PR #171). Each rises from 4 to 12 graded tasks (96 new; 243 total; Egypt 11, other Arab 12, Europe 4 gated). Rates stated in scenarios; conflict caveats in SY/YE/PS/SD; Algeria CNAS 25%+0.5%; Morocco VAT 20%/10%. Sign-off PENDING; subscriptions OFF.

| Task | Country | Expected answer | Test | Sign-off |
|---|---|---|---|---|
| `country-bh-payroll-sio-bahraini-2026` | BH | 312 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-vat-invoice-discount-input` | BH | 2650 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-end-service-non-bahraini` | BH | 2800 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-vat-filing-month-end` | BH | 18 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-dmtt-top-up` | BH | 120000 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-excise-carbonated-vat` | BH | 3900 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-withholding-no-general-wht` | BH | 0 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-bh-credit-note-vat` | BH | 250 BHD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-payroll-ssc-branches` | JO | 391.5 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-gst-invoice-discount-input` | JO | 1980 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-end-service-not-ssc` | JO | 3150 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-sales-tax-filing-bimonthly` | JO | 19 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-corporate-tax-national-contribution` | JO | 45000 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-special-sales-tax-telecom` | JO | 3240 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-withholding-nonresident-gross-up` | JO | 5000 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-jo-credit-note-gst` | JO | 240 JOD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-payroll-nssf-ceilings` | LB | 16530000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-vat-invoice-discount-input` | LB | 25400000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-end-service-top-up` | LB | 220000000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-vat-filing-20-days` | LB | 15 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-corporate-tax-adjustments` | LB | 56400000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-excise-scheduled-rate-vat` | LB | 22120000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-withholding-nonresident-services` | LB | 17000000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-lb-credit-note-vat` | LB | 2200000 LBP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-payroll-social-total` | SY | 482000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-invoice-expenditure-levy` | SY | 5500000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-end-of-service-uninsured` | SY | 11700000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-filing-late-days` | SY | 30 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-corporate-tax-advance` | SY | 15000000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-excise-levy-category` | SY | 1000000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-withholding-nonresident-services` | SY | 1200000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sy-credit-note-levy` | SY | 1100000 SYP | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-payroll-social-total` | IQ | 340000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-invoice-sales-tax` | IQ | 150000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-end-of-service-contract` | IQ | 5400000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-filing-deadline-difference` | IQ | 30 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-corporate-tax-loss` | IQ | 24000000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-excise-tobacco-sales-tax` | IQ | 800000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-withholding-royalty` | IQ | 3000000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-iq-credit-note-sales-tax` | IQ | 660000 IQD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-payroll-social-total` | YE | 114000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-invoice-gst-net` | YE | 80000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-eos-uninsured-deep` | YE | 3150000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-gst-filing-late-days` | YE | 10 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-corporate-tax-advance` | YE | 6000000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-excise-telecom-rate` | YE | 200000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-withholding-nonresident` | YE | 1000000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ye-credit-note-gst` | YE | 1575000 YER | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-payroll-income-tax-no-social` | PS | 4650 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-invoice-vat-net` | PS | 5000 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-eos-resignation-deep` | PS | 51000 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-filing-late-days` | PS | 15 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-corporate-tax-advance` | PS | 50000 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-excise-none` | PS | 0 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-withholding-nonresident` | PS | 10000 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ps-credit-note-vat` | PS | 11600 ILS | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-payroll-employer-social-base` | LY | 675 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-invoice-stamp-duty-discount` | LY | 240 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-end-of-service-tiered-policy` | LY | 42750 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-filing-deadline-days-remaining` | LY | 50 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-corporate-tax-credit` | LY | 145000 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-excise-exempt-portion` | LY | 10000 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-withholding-nonresident-services` | LY | 5000 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ly-credit-note-partial-return` | LY | 5454 LYD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-payroll-cnss-employer-job-loss` | TN | 682.8 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-invoice-vat-discount` | TN | 1805 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-end-of-service-policy` | TN | 24000 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-filing-deadline-monthly-return` | TN | 18 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-corporate-tax-advances` | TN | 30000 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-excise-consumption-exempt` | TN | 14000 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-withholding-royalties` | TN | 3000 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-tn-credit-note-vat-return` | TN | 7140 TND | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-payroll-cnas-employer-25-plus-half` | DZ | 51000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-invoice-vat-discount` | DZ | 171000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-end-of-service-policy` | DZ | 2700000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-filing-deadline-g50` | DZ | 15 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-corporate-tax-ibs-advances` | DZ | 1000000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-excise-internal-consumption` | DZ | 540000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-withholding-nonresident-services` | DZ | 240000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-dz-credit-note-vat-return` | DZ | 476000 DZD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-payroll-cnss-employer-components` | MA | 1265.4 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-invoice-vat-20-10-mixed` | MA | 13000 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-end-of-service-hours-tiers` | MA | 79200 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-filing-deadline-vat-return` | MA | 18 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-corporate-tax-credits` | MA | 280000 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-excise-specific-units` | MA | 45000 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-withholding-royalties` | MA | 30000 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-ma-credit-note-mixed-vat` | MA | 41000 MAD | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-payroll-social-employer` | SD | 85000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-invoice-vat-discount` | SD | 161500 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-end-of-service-policy` | SD | 4000000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-filing-deadline-days-remaining` | SD | 12 days | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-corporate-tax-advances` | SD | 2000000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-excise-exempt-portion` | SD | 400000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-withholding-services` | SD | 200000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |
| `country-sd-credit-note-vat-return` | SD | 936000 SDG | `country-tasks.test.ts` matrix linkage + MCQ uniqueness | PENDING |

Base tasks (pre-existing 4 per pack) also matrix-linked:

| `country-bh-payroll-social` | BH | base task | `country-tasks.test.ts` | PENDING |
| `country-bh-invoice-tax` | BH | base task | `country-tasks.test.ts` | PENDING |
| `country-bh-end-of-service` | BH | base task | `country-tasks.test.ts` | PENDING |
| `country-bh-filing-deadline` | BH | base task | `country-tasks.test.ts` | PENDING |
| `country-jo-payroll-social` | JO | base task | `country-tasks.test.ts` | PENDING |
| `country-jo-invoice-tax` | JO | base task | `country-tasks.test.ts` | PENDING |
| `country-jo-end-of-service` | JO | base task | `country-tasks.test.ts` | PENDING |
| `country-jo-filing-deadline` | JO | base task | `country-tasks.test.ts` | PENDING |
| `country-lb-payroll-social` | LB | base task | `country-tasks.test.ts` | PENDING |
| `country-lb-invoice-tax` | LB | base task | `country-tasks.test.ts` | PENDING |
| `country-lb-end-of-service` | LB | base task | `country-tasks.test.ts` | PENDING |
| `country-lb-filing-deadline` | LB | base task | `country-tasks.test.ts` | PENDING |
| `country-sy-payroll-social` | SY | base task | `country-tasks.test.ts` | PENDING |
| `country-sy-invoice-tax` | SY | base task | `country-tasks.test.ts` | PENDING |
| `country-sy-end-of-service` | SY | base task | `country-tasks.test.ts` | PENDING |
| `country-sy-filing-deadline` | SY | base task | `country-tasks.test.ts` | PENDING |
| `country-iq-payroll-social` | IQ | base task | `country-tasks.test.ts` | PENDING |
| `country-iq-invoice-tax` | IQ | base task | `country-tasks.test.ts` | PENDING |
| `country-iq-end-of-service` | IQ | base task | `country-tasks.test.ts` | PENDING |
| `country-iq-filing-deadline` | IQ | base task | `country-tasks.test.ts` | PENDING |
| `country-ye-payroll-social` | YE | base task | `country-tasks.test.ts` | PENDING |
| `country-ye-invoice-tax` | YE | base task | `country-tasks.test.ts` | PENDING |
| `country-ye-end-of-service` | YE | base task | `country-tasks.test.ts` | PENDING |
| `country-ye-filing-deadline` | YE | base task | `country-tasks.test.ts` | PENDING |
| `country-ps-payroll-social` | PS | base task | `country-tasks.test.ts` | PENDING |
| `country-ps-invoice-tax` | PS | base task | `country-tasks.test.ts` | PENDING |
| `country-ps-end-of-service` | PS | base task | `country-tasks.test.ts` | PENDING |
| `country-ps-filing-deadline` | PS | base task | `country-tasks.test.ts` | PENDING |
| `country-ly-payroll-social` | LY | base task | `country-tasks.test.ts` | PENDING |
| `country-ly-invoice-tax` | LY | base task | `country-tasks.test.ts` | PENDING |
| `country-ly-end-of-service` | LY | base task | `country-tasks.test.ts` | PENDING |
| `country-ly-filing-deadline` | LY | base task | `country-tasks.test.ts` | PENDING |
| `country-tn-payroll-social` | TN | base task | `country-tasks.test.ts` | PENDING |
| `country-tn-invoice-tax` | TN | base task | `country-tasks.test.ts` | PENDING |
| `country-tn-end-of-service` | TN | base task | `country-tasks.test.ts` | PENDING |
| `country-tn-filing-deadline` | TN | base task | `country-tasks.test.ts` | PENDING |
| `country-dz-payroll-social` | DZ | base task | `country-tasks.test.ts` | PENDING |
| `country-dz-invoice-tax` | DZ | base task | `country-tasks.test.ts` | PENDING |
| `country-dz-end-of-service` | DZ | base task | `country-tasks.test.ts` | PENDING |
| `country-dz-filing-deadline` | DZ | base task | `country-tasks.test.ts` | PENDING |
| `country-ma-payroll-social` | MA | base task | `country-tasks.test.ts` | PENDING |
| `country-ma-invoice-tax` | MA | base task | `country-tasks.test.ts` | PENDING |
| `country-ma-end-of-service` | MA | base task | `country-tasks.test.ts` | PENDING |
| `country-ma-filing-deadline` | MA | base task | `country-tasks.test.ts` | PENDING |
| `country-sd-payroll-social` | SD | base task | `country-tasks.test.ts` | PENDING |
| `country-sd-invoice-tax` | SD | base task | `country-tasks.test.ts` | PENDING |
| `country-sd-end-of-service` | SD | base task | `country-tasks.test.ts` | PENDING |
| `country-sd-filing-deadline` | SD | base task | `country-tasks.test.ts` | PENDING |
