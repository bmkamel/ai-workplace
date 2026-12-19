// Group 3 — versioned Egypt/Saudi/UAE rule injection (SME sign-off PENDING).
// Single deterministic source feeding payroll (payroll-budget.ts), ERP VAT
// postings (1150/2050), employment-contract clauses, filing-return due
// dates, social-insurance reconciliation and the month-end close checklist.
// Rules are effective-dated: a period resolves the version in force for
// that period, never "today's" rate, and a period with no verified version
// throws instead of extrapolating (e.g. Egypt NOSI 2027 band is not yet
// official-verified here). Research ownership: ChatGPT/Codex issue #217
// WS1 register; this module is the injection layer only, no re-research.
// SME status is PENDING for every rule — nothing here is SME-approved.
import { computePayroll, type PayrollInput, type PayrollResult } from "./payroll-budget";

export type RuleCountry = "EG" | "SA" | "AE";
export type PayrollCohort =
  | "EG-insured"
  | "SA-legacy" // Saudi with a contribution period before 2024-07-03
  | "SA-new" // Saudi, no contribution period before 2024-07-03
  | "SA-non-saudi"
  | "AE-2023" // Emirati new entrant on/after 2023-10-31, Decree-Law 57/2023
  | "AE-1999" // Emirati insured before 2023-10-31, Law 7/1999
  | "AE-expatriate"; // not under GPSSA; EOS gratuity + WPS instead

export interface PayrollRule {
  id: string;
  country: RuleCountry;
  cohort: PayrollCohort;
  institution: string;
  effectiveFrom: string; // ISO date, inclusive
  effectiveTo: string | null; // ISO date, exclusive; null = open-ended
  employerRatePct: number;
  employeeRatePct: number;
  /** Government share of the employer rate (GPSSA), when it applies. */
  governmentSupportRatePct: number;
  /** Support applies only below this contribution salary; null = always. */
  governmentSupportBelow: number | null;
  baseFloor: number | null;
  baseCeiling: number | null;
  sourceLabel: string;
  sourceUrl: string;
  evidence: "official" | "official-via-register" | "secondary-pending-official";
  smeStatus: "PENDING";
}

const GPSSA_RATES_URL =
  "https://gpssa.gov.ae/pages/en/media-center/news/gpssa-insureds-contribution-payment-may-be-extended-15th-day-each-month";
const GOSI_NEW_LAW_URL = "https://beta.gosi.gov.sa/en/news/0026062025";
const NOSI_2026_URL = "https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx";

export const PAYROLL_RULES: PayrollRule[] = [
  {
    id: "EG-NOSI-2026", country: "EG", cohort: "EG-insured", institution: "NOSI",
    effectiveFrom: "2026-01-01", effectiveTo: "2027-01-01",
    employerRatePct: 18.75, employeeRatePct: 11,
    governmentSupportRatePct: 0, governmentSupportBelow: null,
    baseFloor: 2700, baseCeiling: 16700,
    sourceLabel: "NOSI announcement 2025-11-30 (Law 148/2019): 2026 insurable wage EGP 2,700-16,700; rates 18.75%/11%",
    sourceUrl: NOSI_2026_URL, evidence: "official-via-register", smeStatus: "PENDING",
  },
  {
    id: "SA-GOSI-LEGACY", country: "SA", cohort: "SA-legacy", institution: "GOSI",
    effectiveFrom: "2022-01-01", effectiveTo: null,
    employerRatePct: 11.75, employeeRatePct: 9.75, // annuities 9/9 + SANED 0.75/0.75 + hazards 2 employer
    governmentSupportRatePct: 0, governmentSupportBelow: null,
    baseFloor: 1500, baseCeiling: 45000,
    sourceLabel: "GOSI FAQ: annuities 9%/9%, hazards 2% employer, SANED 0.75%/0.75% (from 2022-01-01)",
    sourceUrl: "https://www.gosi.gov.sa/en/ContactUs/Faq/BySubject/FAQ15",
    evidence: "official", smeStatus: "PENDING",
  },
  // SA new cohort: annuities rise 0.5pt/side each 1 July, 9% -> 11% (2028).
  // Official GOSI release confirms cohort + gradual rise; the exact July
  // step table is secondary-corroborated, hence the evidence label.
  ...([
    ["2024-07-03", "2025-07-01", 11.75, 9.75],
    ["2025-07-01", "2026-07-01", 12.25, 10.25],
    ["2026-07-01", "2027-07-01", 12.75, 10.75],
    ["2027-07-01", "2028-07-01", 13.25, 11.25],
    ["2028-07-01", null, 13.75, 11.75],
  ] as const).map(([from, to, employer, employee]): PayrollRule => ({
    id: `SA-GOSI-NEW-${from}`, country: "SA", cohort: "SA-new", institution: "GOSI",
    effectiveFrom: from, effectiveTo: to,
    employerRatePct: employer, employeeRatePct: employee,
    governmentSupportRatePct: 0, governmentSupportBelow: null,
    baseFloor: 1500, baseCeiling: 45000,
    sourceLabel: "GOSI release 2025-06-26: new law (M/273) for entrants with no contribution period before 2024-07-03; annuities +0.5pt/yr to 11%",
    sourceUrl: GOSI_NEW_LAW_URL, evidence: "secondary-pending-official", smeStatus: "PENDING",
  })),
  {
    id: "SA-GOSI-NON-SAUDI", country: "SA", cohort: "SA-non-saudi", institution: "GOSI",
    effectiveFrom: "2022-01-01", effectiveTo: null,
    employerRatePct: 2, employeeRatePct: 0,
    governmentSupportRatePct: 0, governmentSupportBelow: null,
    baseFloor: null, baseCeiling: 45000,
    sourceLabel: "GOSI FAQ: occupational hazards 2% borne fully by employer, all workers",
    sourceUrl: "https://www.gosi.gov.sa/en/ContactUs/Faq/BySubject/FAQ15",
    evidence: "official", smeStatus: "PENDING",
  },
  {
    id: "AE-GPSSA-2023", country: "AE", cohort: "AE-2023", institution: "GPSSA",
    effectiveFrom: "2023-10-31", effectiveTo: null,
    employerRatePct: 15, employeeRatePct: 11, // 26% total
    governmentSupportRatePct: 2.5, governmentSupportBelow: 20000,
    baseFloor: 3000, baseCeiling: 70000,
    sourceLabel: "GPSSA 2025-02-23: Law 57/2023 private sector 26% (insured 11%, employer 15%); government bears 2.5% below AED 20,000; band AED 3,000-70,000",
    sourceUrl: GPSSA_RATES_URL, evidence: "official", smeStatus: "PENDING",
  },
  {
    // D3 reconciled: statutory employer 15% + insured 5% = 20% credited;
    // government pays 2.5% on the private employer's behalf, so employer
    // CASH is 12.5%. "12.5%" alone is the cash figure, not the rate.
    id: "AE-GPSSA-1999", country: "AE", cohort: "AE-1999", institution: "GPSSA",
    effectiveFrom: "1999-01-01", effectiveTo: null,
    employerRatePct: 15, employeeRatePct: 5,
    governmentSupportRatePct: 2.5, governmentSupportBelow: null,
    baseFloor: 1000, baseCeiling: 50000,
    sourceLabel: "GPSSA 2025-02-23: Law 7/1999 contributions 20% (insured 5%, employer 15%, government pays 2.5% for private sector); private cap AED 50,000",
    sourceUrl: GPSSA_RATES_URL, evidence: "official", smeStatus: "PENDING",
  },
  {
    id: "AE-EXPAT-NO-GPSSA", country: "AE", cohort: "AE-expatriate", institution: "MOHRE/WPS",
    effectiveFrom: "2023-10-31", effectiveTo: null,
    employerRatePct: 0, employeeRatePct: 0,
    governmentSupportRatePct: 0, governmentSupportBelow: null,
    baseFloor: null, baseCeiling: null,
    sourceLabel: "GPSSA scope is Emirati insureds; expatriates fall under EOS gratuity (Decree-Law 33/2021) and WPS",
    sourceUrl: "https://www.mohre.gov.ae", evidence: "official-via-register", smeStatus: "PENDING",
  },
];

function assertIsoDate(name: string, value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(`${value}T00:00:00Z`))) {
    throw new Error(`${name} must be an ISO date (YYYY-MM-DD)`);
  }
}

/** Rule version in force for a cohort in a payroll period. Throws when no
 *  verified version covers the period — never extrapolates a stale band. */
export function resolvePayrollRule(cohort: PayrollCohort, periodDate: string): PayrollRule {
  assertIsoDate("periodDate", periodDate);
  const rule = PAYROLL_RULES.find(
    (r) => r.cohort === cohort && periodDate >= r.effectiveFrom &&
      (r.effectiveTo === null || periodDate < r.effectiveTo),
  );
  if (!rule) {
    throw new Error(
      `no verified ${cohort} payroll rule version covers ${periodDate}; SME/official update required, rate not extrapolated`,
    );
  }
  return rule;
}

/** Inject a resolved rule into the payroll engine. Government support is
 *  decided on the clamped contribution salary, per GPSSA wording. */
export function payrollForRule(
  rule: PayrollRule,
  gross: number,
  opts: { contributoryBase?: number; taxWithheld?: number; otherDeductions?: number } = {},
): PayrollResult {
  let base = opts.contributoryBase ?? gross;
  if (rule.baseFloor !== null) base = Math.max(base, rule.baseFloor);
  if (rule.baseCeiling !== null) base = Math.min(base, rule.baseCeiling);
  const supportApplies =
    rule.governmentSupportRatePct > 0 &&
    (rule.governmentSupportBelow === null || base < rule.governmentSupportBelow);
  const input: PayrollInput = {
    gross,
    contributoryBase: opts.contributoryBase,
    baseFloor: rule.baseFloor ?? undefined,
    baseCeiling: rule.baseCeiling ?? undefined,
    employerRatePct: rule.employerRatePct,
    employeeRatePct: rule.employeeRatePct,
    governmentSupportRatePct: supportApplies ? rule.governmentSupportRatePct : 0,
    taxWithheld: opts.taxWithheld,
    otherDeductions: opts.otherDeductions,
  };
  return computePayroll(input);
}

export interface SocialReconciliation {
  ruleId: string;
  employerCashCents: number; // what the employer remits (2071 debit on payment)
  governmentCents: number;
  employeeCents: number;
  totalCreditedCents: number; // cash + government + employee, per the law total
  expectedCreditedCents: number;
  varianceCents: number; // must be 0 for a clean close
}

/** Reconcile a payroll result back to the statutory total for the rule:
 *  e.g. AE-1999 credits 20% although employer cash is only 12.5%. */
export function reconcileSocial(rule: PayrollRule, r: PayrollResult): SocialReconciliation {
  const totalCreditedCents = r.employerCostCents + r.governmentSupportCents + r.employeeShareCents;
  const expectedCreditedCents = Math.round(
    (r.contributoryBaseCents * (rule.employerRatePct + rule.employeeRatePct)) / 100,
  );
  return {
    ruleId: rule.id,
    employerCashCents: r.employerCostCents,
    governmentCents: r.governmentSupportCents,
    employeeCents: r.employeeShareCents,
    totalCreditedCents,
    expectedCreditedCents,
    varianceCents: totalCreditedCents - expectedCreditedCents,
  };
}

// --- ERP / returns -------------------------------------------------------

export interface VatRule {
  country: RuleCountry;
  ratePct: number;
  inputVatAccount: "1150";
  outputVatAccount: "2050";
  returnDue: "end-of-next-month" | "period-end-plus-28-days";
  sourceLabel: string;
  smeStatus: "PENDING";
}

export const VAT_RULES: Record<RuleCountry, VatRule> = {
  EG: { country: "EG", ratePct: 14, inputVatAccount: "1150", outputVatAccount: "2050",
    returnDue: "end-of-next-month", sourceLabel: "ETA Form 10 monthly, filed/paid within month after period (Law 67/2016, 14%)", smeStatus: "PENDING" },
  SA: { country: "SA", ratePct: 15, inputVatAccount: "1150", outputVatAccount: "2050",
    returnDue: "end-of-next-month", sourceLabel: "ZATCA VAT 15%, return by end of month after period", smeStatus: "PENDING" },
  AE: { country: "AE", ratePct: 5, inputVatAccount: "1150", outputVatAccount: "2050",
    returnDue: "period-end-plus-28-days", sourceLabel: "FTA VAT 5%, return/payment within 28 days of period end", smeStatus: "PENDING" },
};

/** Deterministic ERP invoice tax for a country; accounts never 2100/1200. */
export function erpInvoiceTax(country: RuleCountry, net: number) {
  if (!Number.isFinite(net) || net < 0) throw new Error("net must be a non-negative amount");
  const rule = VAT_RULES[country];
  const taxCents = Math.round(net * 100 * (rule.ratePct / 100));
  return {
    ratePct: rule.ratePct,
    taxCents,
    grossCents: Math.round(net * 100) + taxCents,
    inputVatAccount: rule.inputVatAccount,
    outputVatAccount: rule.outputVatAccount,
  };
}

const DAY = 86_400_000;
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const parse = (iso: string) => { assertIsoDate("date", iso); return Date.parse(`${iso}T00:00:00Z`); };

function endOfNextMonth(periodEnd: string): string {
  const d = new Date(parse(periodEnd));
  return toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 2, 0));
}
function addMonths(iso: string, months: number): string {
  const d = new Date(parse(iso));
  const targetMonth = d.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), targetMonth + 1, 0)).getUTCDate();
  return toIso(Date.UTC(d.getUTCFullYear(), targetMonth, Math.min(d.getUTCDate(), lastDay)));
}

/** Filing due dates injected from the country calendar rules. */
export function filingDueDates(country: RuleCountry, periodEnd: string) {
  assertIsoDate("periodEnd", periodEnd);
  const vat = VAT_RULES[country].returnDue === "end-of-next-month"
    ? endOfNextMonth(periodEnd)
    : toIso(parse(periodEnd) + 28 * DAY);
  // Annual: EG corporate return 4 months, SA zakat/income 120 days,
  // AE corporate tax 9 months after financial year-end.
  const annual = country === "EG" ? addMonths(periodEnd, 4)
    : country === "SA" ? toIso(parse(periodEnd) + 120 * DAY)
    : addMonths(periodEnd, 9);
  // Social remittance: EG due 1st of next month (+15d grace), SA within
  // first 15 days of next month, AE GPSSA 1st-15th of next month.
  const d = new Date(parse(periodEnd));
  const social = country === "EG"
    ? toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 16))
    : toIso(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 15));
  return { vatReturnDue: vat, annualReturnDue: annual, socialRemittanceDue: social };
}

/** Contract clause naming the exact rule version that will govern payroll,
 *  so a contract signed today does not silently inherit a future rate. */
export function contractPayrollClause(cohort: PayrollCohort, startDate: string) {
  const rule = resolvePayrollRule(cohort, startDate);
  const band = rule.baseFloor === null && rule.baseCeiling === null
    ? "no contribution band"
    : `contribution wage band ${rule.baseFloor ?? 0}-${rule.baseCeiling ?? "uncapped"}`;
  return {
    ruleId: rule.id,
    en: `Social insurance via ${rule.institution} under rule ${rule.id} (effective ${rule.effectiveFrom}): employer ${rule.employerRatePct}%, employee ${rule.employeeRatePct}%, ${band}. Rates follow the version in force for each payroll period. Educational simulation; SME sign-off PENDING.`,
    ar: `التأمينات الاجتماعية عبر ${rule.institution} وفق القاعدة ${rule.id} (سارية من ${rule.effectiveFrom}): صاحب العمل ${rule.employerRatePct}% والموظف ${rule.employeeRatePct}%، ${band}. تطبق النسخة السارية في كل فترة رواتب. محاكاة تعليمية؛ اعتماد الخبير قيد الانتظار.`,
  };
}

/** Month-end close checklist with country due dates; a close is blocked
 *  while social reconciliation variance or 2071 balance is non-zero. */
export function closeChecklist(country: RuleCountry, periodEnd: string) {
  const due = filingDueDates(country, periodEnd);
  return [
    { id: "payroll-recon", en: "Payroll journal balanced; social reconciliation variance = 0", due: periodEnd, blocksClose: true },
    { id: "social-remit", en: "Remit social insurance; account 2071 cleared to zero", due: due.socialRemittanceDue, blocksClose: true },
    { id: "vat-return", en: `File VAT return (${VAT_RULES[country].ratePct}%); 1150/2050 netted to return`, due: due.vatReturnDue, blocksClose: true },
    { id: "annual-return", en: "Annual corporate/zakat return calendar entry created", due: due.annualReturnDue, blocksClose: false },
  ];
}
