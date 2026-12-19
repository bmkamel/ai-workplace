import { getCountrySimulationProfile } from "../data/country-pack-meta";
// Vendor-invoice VAT math shared by the FB60 UI validation and the server
// posting, so what the learner sees balanced is what gets posted.
// A manual Input VAT line (account 1150) overrides the auto-computed tax
// instead of adding to it — the tax is never counted twice.
export const INPUT_VAT_CODE = "1150";
export const OUTPUT_VAT_CODE = "2050";
export const AP_CODE = "2010";

export type VatLine = { account_code?: string | null; amount: number; tax_rate?: number };

export function vendorInvoiceTotals(lines: VatLine[]) {
  const manualVat = lines
    .filter((l) => l.account_code === INPUT_VAT_CODE)
    .reduce((s, l) => s + (l.amount || 0), 0);
  const expenseLines = lines.filter((l) => l.account_code !== INPUT_VAT_CODE);
  const net = expenseLines.reduce((s, l) => s + (l.amount || 0), 0);
  const autoTax = expenseLines.reduce((s, l) => s + (l.amount || 0) * (((l.tax_rate ?? 0)) / 100), 0);
  const tax = manualVat > 0 ? manualVat : autoTax;
  return { net, tax, gross: net + tax, manualVat };
}

/** Balanced journal preview: Dr expense lines, Dr Input VAT, Cr AP. */
export function vendorInvoiceJournal<T extends VatLine>(lines: T[]) {
  const { net, tax, gross } = vendorInvoiceTotals(lines);
  const journal = lines
    .filter((l) => l.account_code !== INPUT_VAT_CODE && l.amount > 0)
    .map((l) => ({ account_code: l.account_code ?? undefined, debit: l.amount, credit: 0 }));
  if (tax > 0) journal.push({ account_code: INPUT_VAT_CODE, debit: tax, credit: 0 });
  if (gross > 0) journal.push({ account_code: AP_CODE, debit: 0, credit: gross });
  const debit = journal.reduce((s, l) => s + l.debit, 0);
  const credit = journal.reduce((s, l) => s + l.credit, 0);
  return { net, tax, gross, journal, balanced: Math.abs(debit - credit) < 0.005 };
}

/** Certificate holder: profile full name only — never an email address. */
export function certificateRecipientName(fullName?: string | null): string {
  const name = (fullName ?? "").trim();
  return name && !name.includes("@") ? name : "BMK Learner";
}

export function isEmailLike(value?: string | null): boolean {
  return !!value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}


/**
 * Country-pack injection point for ERP simulators: fill each line's missing
 * tax_rate from the country's simulation profile (OM 5%, BH 10%, KW/QA 0%
 * with no VAT in force). An explicit line tax_rate always wins; countries
 * without a deep pack leave lines untouched.
 */
export function withCountryTaxRate<T extends VatLine>(lines: T[], codeOrName: string | null | undefined): T[] {
  const profile = getCountrySimulationProfile(codeOrName);
  if (!profile) return lines;
  return lines.map((l) =>
    l.account_code === INPUT_VAT_CODE || l.tax_rate !== undefined
      ? l
      : { ...l, tax_rate: profile.vatRatePercent },
  );
}

/** Vendor-invoice totals with the country pack's VAT rate injected. */
export function vendorInvoiceTotalsForCountry(lines: VatLine[], codeOrName: string | null | undefined) {
  return vendorInvoiceTotals(withCountryTaxRate(lines, codeOrName));
}
