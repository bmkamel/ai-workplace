export type InvoiceDraftItem = {
  account: string;
  amount: string;
  text: string;
  taxCode: string;
  costCenter: string;
};

/** Sanitize a restored FB60/FB70 draft against the current country: a tax
 * code or account from another pack (or a stale session) must not resurrect
 * old figures that can never balance. Amounts/text the learner typed are
 * kept; only invalid codes fall back to the current country's defaults. */
export function sanitizeInvoiceDraftItems(
  items: unknown,
  opts: { validAccounts: string[]; validTaxCodes: string[]; blank: InvoiceDraftItem },
): InvoiceDraftItem[] {
  if (!Array.isArray(items) || !items.length) return [opts.blank];
  return items.map((raw) => {
    const i = (raw ?? {}) as Partial<InvoiceDraftItem>;
    return {
      account: i.account && opts.validAccounts.includes(i.account) ? i.account : opts.blank.account,
      amount: typeof i.amount === "string" && /^\d*(?:\.\d*)?$/.test(i.amount) ? i.amount : "",
      text: typeof i.text === "string" ? i.text : "",
      taxCode: i.taxCode && opts.validTaxCodes.includes(i.taxCode) ? i.taxCode : opts.blank.taxCode,
      costCenter: typeof i.costCenter === "string" ? i.costCenter : opts.blank.costCenter,
    };
  });
}
