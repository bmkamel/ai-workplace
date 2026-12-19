# WS1 — SME rule source register: Egypt / Saudi Arabia / UAE

Issue #217 · Workstream 1 · Date: 2026-12-19 · SME sign-off status: **PENDING** (no SME approval is claimed) · Scope: research only, no pack, task or payroll change.

## Method and limits
- Sources: secondary publishers and official-publication excerpts returned by search on 2026-12-19. Official portals (NOSI, GOSI, GPSSA, FTA, ETA, ZATCA) were **not fetched page by page** in this run; each row carries a confidence level and must be confirmed against the official page before SME sign-off.
- Rows not re-checked in this run are marked **not re-verified**; they are not claimed as current.
- Recalculated values use the arithmetic shown; no rounding beyond fils/halalas.

## Source register

| # | Rule | Pack value (file) | Evidence found 2026-12-19 | Status |
|---|---|---|---|---|
| EG-1 | NOSI insurable wage 2026: min 2,700 / max 16,700 EGP | `country-packs.ts` EG payroll; `country-tasks.ts` NOSI floor/ceiling | Multiple publishers agree for 1 Jan 2026 (Zawya/Arab Finance, Enterprise, Amwal Al Ghad, Andersen) | Consistent; confidence medium-high; official NOSI page PENDING |
| EG-2 | NOSI rates: employer 18.75%, employee 11% (Law 148/2019) | `employerSocialPercent 18.75`, `employeeSocialPercent 11` | Several 2026 payroll guides agree (total 29.75%) | Consistent; confidence medium-high |
| EG-3 | VAT 14%; CT 22.5% | pack `vatRatePercent 14`, `corporateTaxRatePercent 22.5` | not re-verified | Not re-verified |
| SA-1 | GOSI contributory wage floor 1,500 / ceiling 45,000 SAR | pack SA text; task band | Oracle docs and several publishers agree | Consistent; confidence high |
| SA-2 | Legacy cohort (Saudis registered before 3 Jul 2024): employee 9.75%, employer 11.75% (incl. 2% hazard) | pack SA text (correct); **simulator task uses 11.75 / 9.75 without naming the cohort** | Multiple publishers agree | **DISCREPANCY D1** (see below) |
| SA-3 | New cohort (registered from 3 Jul 2024): employee 10.75%, employer 12.75% from 1 Jul 2026, rising to 11.75% employee in Jul 2028 | pack SA text states this | Sabbar, Atlas HXM, Qoyod, PayPace-type publishers agree; PwC GCC 2026 note confirms a 1 Jul 2026 step-up | Consistent; confidence medium-high; GOSI page PENDING |
| SA-4 | Non-Saudi: employer 2% occupational hazards only, employee 0% | pack SA text | Several publishers agree | Consistent; confidence high |
| SA-5 | VAT 15%; zakat 2.5%; ZATCA e-invoicing waves | pack SA | not re-verified | Not re-verified |
| AE-1 | GPSSA (Decree-Law 57/2023), Emirati joining on/after 31 Oct 2023: employee 11%, employer 15% (12.5% effective where contribution salary < AED 20,000 with 2.5% government share) | pack AE text states this | GPSSA media release and PwC/WTW agree on 11/15 and government 2.5%; WTW states employer 12.5% for pay below AED 20,000 | Consistent; confidence medium; **DISCREPANCY D2 (wording)** |
| AE-2 | Contribution salary band: AED 3,000–70,000 (2023 regime); AED 1,000–50,000 (1999 regime) | pack AE text | Chambers and GPSSA-linked sources agree on 50,000→70,000 | Consistent; confidence medium |
| AE-3 | Prior joiners (Law 7/1999): employee 5%, employer | pack says employer 15% with 2.5% government (total 20%) | WTW states employer rate "remains 12.5% for all prior joiners" | **DISCREPANCY D3** |
| AE-4 | VAT 5%; CT 9% above AED 375,000; VAT return 28 days | pack AE | not re-verified | Not re-verified |

## Discrepancy list (precise correction candidates; not injected)

**D1 — Saudi task uses legacy rates without a cohort.** `country-tasks.ts` Saudi task sets `employerSocialPercent: 11.75`, `employeeSocialPercent: 9.75`. These are correct only for Saudis registered before 3 Jul 2024. Correction candidate: state the cohort in the scenario text, and add a second vector for a post-3 Jul-2024 hire using 12.75 / 10.75 from 1 Jul 2026.

**D2 — UAE employer-rate wording.** Pack text merges the 15% employer rate, the 2.5% government share and a "12.5% effective" result into one sentence. Correction candidate: separate the three figures and cite the GPSSA page that states the AED 20,000 threshold.

**D3 — UAE prior-joiner employer rate.** Pack states 15% employer (with 2.5% government support, total 20%). WTW states the employer rate for prior joiners remains 12.5%. These conflict. Owner action: SME must confirm from the GPSSA law text before any change. No change made in this run.

## Test vectors (deterministic, for Claude/BMK injection)

| Vector | Input | Expected | Recalc |
|---|---|---|---|
| V-EG-1 | EG salary 2,000 EGP, 2026 | insurable 2,700; employer 506.25; employee 297.00 | 2,700×0.1875; 2,700×0.11 |
| V-EG-2 | EG salary 20,000 EGP, 2026 | insurable 16,700; employer 3,131.25; employee 1,837.00 | 16,700×0.1875; 16,700×0.11 |
| V-SA-1 | SA legacy Saudi, wage 10,000 SAR | employer 1,175.00; employee 975.00 | 10,000×0.1175; ×0.0975 |
| V-SA-2 | SA legacy Saudi, wage 50,000 SAR | employer 5,287.50; employee 4,387.50 | ceiling 45,000×0.1175; ×0.0975 |
| V-SA-3 | SA new cohort, wage 10,000 SAR, from 1 Jul 2026 | employer 1,275.00; employee 1,075.00 | 10,000×0.1275; ×0.1075 |
| V-SA-4 | SA new cohort, wage 50,000 SAR, from 1 Jul 2026 | employer 5,737.50; employee 4,837.50 | 45,000×0.1275; ×0.1075 |
| V-SA-5 | Non-Saudi, wage 10,000 SAR | employer 200.00; employee 0.00 | 10,000×0.02 |

## Decision needed from SME/Bassem
1. Confirm D2/D3 against the GPSSA law text (owner: SME).
2. Confirm GOSI cohort rule and 1 Jul 2026 step-up against the GOSI publication (owner: SME).
3. Approve D1 correction for Claude's scope (simulator task change).

## Official-source verification (2026-12-19, access date)

Scope: docs only. No rule, pack, task or code change. SME sign-off remains **PENDING**; nothing here is SME-approved.
Note: `docs/sme-rule-sources-registry.md` does not exist in this repo; this register is the SME source file updated instead.

| Rule | Official URL checked | Official evidence (quoted) | Result | Status |
|---|---|---|---|---|
| D1 Saudi legacy 9.75% employee / 11.75% employer | gosi.gov.sa (homepage, JS-only; no rate tables readable) | Not readable from official page | Secondary only: PwC GCC 2026 PDF and Sabbar state legacy 9.75/11.75 and new 10.75/12.75 from 1 Jul 2026 | **UNVERIFIED (official GOSI page needed)** |
| D2 Oman 6.5 / 7.5 / 1 + ceiling | spf.gov.om (homepage; no rates) | Official homepage has no rate figures; "6.5%" absent | Secondary (Zoho, Middle East Briefing, PwC tax summaries) support 7.5% employee, 11% employer old-age, 1% work injury, OMR 3,000 ceiling, 0.5% employment security; no source found for 6.5% | **Pack wording needs owner review; 6.5% unsupported** |
| D3 UAE prior joiners employer rate | gpssa.gov.ae/pages/en/media-center/news/gpssa-provides-breakouts-and-explanation-uae-federal-laws-regarding-pension-and | Law 7/1999 private sector: "the insured contributes 5% and ... a private sector employee contributes 5% and the private sector pays 12.5%" | Official GPSSA news (updated 27/01/2025) gives employer **12.5%** and employee **5%** for prior joiners; pack's "employer 15% + 2.5% government" is not the prior-joiner rule | **Conflict resolved in favour of 12.5% / 5%; pack correction candidate; SME to confirm law text** |
| D3 correction (Group 3, 2026-12-19) | https://gpssa.gov.ae/pages/en/media-center/news/gpssa-insureds-contribution-payment-may-be-extended-15th-day-each-month (GPSSA, 23 Feb 2025) | Law 7/1999: contributions 20% of contribution salary; insured 5%, employer (government and private) 15%, government pays 2.5% on behalf of the private-sector employer | 12.5% is employer **cash** after the 2.5% government share; statutory employer rate is 15% and total credited is 20%. Pack/task amounts were already correct; decomposition reconciled in `src/lib/country-rules.ts` (AE-GPSSA-1999) | **Reconciled; SME sign-off still PENDING** |
| D2 (UAE new scheme, Decree-Law 57/2023) | gpssa.gov.ae/en/Pages/NewsDetail.aspx?newsId=549 | "the insured contributes 11% and the private sector pays 15%, unless the employees contribution account salary is less than AED 20,000 ... the UAE government supports ... by paying a 2.5% share" | Official. Pack wording must separate 15% employer, 2.5% government share, and 12.5% effective below AED 20,000 | **Official-confirmed (wording fix pending)** |

Other items:
- GOSI annuity rates for legacy and new cohorts remain unverified on an official page; the GOSI page needs a rendered (JavaScript) fetch.
- Official page fetches for GPSSA homepage and SPF homepage returned no rate tables; the rate figures above come from official GPSSA news releases (gpssa.gov.ae) or secondary publishers.

Owner decisions (unchanged): (1) SME to confirm D3 against the Law 7/1999 text; (2) SME to confirm the GOSI cohort rule and 1 Jul 2026 step-up on the rendered GOSI page; (3) SME to confirm the Oman SPF rate table on spf.gov.om, including whether any 6.5% rate exists; (4) approve any simulator/pack text change.
