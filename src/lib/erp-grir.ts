// GR/IR clearing (SAP-style three-way match):
//   MIGO goods receipt:  Dr Inventory (1200) / Cr GR/IR Clearing (2015)
//   Invoice vs PO:       Dr GR/IR Clearing (2015) / Dr Input VAT / Cr AP (2010)
//   Invoice without PO (FB60): Dr Expense lines / Dr Input VAT / Cr AP
// Crediting AP at goods receipt (or debiting expense again at invoice)
// would double-count the liability, so both legs go through 2015.

export const INVENTORY_CODE = "1200";
export const GRIR_CLEARING_CODE = "2015";
export const AP_CODE = "2010";

export function goodsReceiptJournal(amount: number) {
  return [
    { account_code: INVENTORY_CODE, debit: amount, credit: 0 },
    { account_code: GRIR_CLEARING_CODE, debit: 0, credit: amount },
  ];
}

/** Debit that clears GR/IR when a vendor invoice references a purchase
 *  order; 0 for a plain FB60 invoice (expense lines are debited instead). */
export function grirClearingDebit(hasPurchaseOrder: boolean, netAmount: number): number {
  return hasPurchaseOrder ? netAmount : 0;
}
