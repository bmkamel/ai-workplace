/**
 * BMK — deepened non-SAP ERP training simulators (#40-#46).
 * Original training implementation: native screen names/codes/fields and
 * workflows per system, one balanced-posting engine underneath.
 * Seeded-chart codes only: bank 1020, AR 1100, input VAT 1150, AP 2010,
 * GR/IR 2015, output VAT 2050, revenue 4011, rent 6020, depreciation
 * 6030/1501. Tax NEVER posts to 2100 (short-term bank loans).
 * Country VAT is injected by the caller via erp-vat.withCountryTaxRate /
 * getCountrySimulationProfile; an explicit rate always wins.
 */
import { isCalendarDate } from "./ledger-evidence";

export type SimSystemId = "oracle" | "netsuite" | "odoo" | "dynamics" | "workday" | "quickbooks" | "sage";
export type SimKind = "vendor-invoice" | "customer-invoice" | "payment-out" | "payment-in"
  | "journal" | "bank-rec" | "period-close" | "vat-return" | "depreciation" | "report";
export interface SimField { key: string; en: string; ar: string; required?: boolean; hint?: string }
export interface SimScreen {
  id: string; code: string; kind: SimKind; module: string;
  title: { en: string; ar: string }; nav: string;
  fields: SimField[]; workflow: string[]; posting: string; errors: string[];
}
export interface SimSystem {
  id: SimSystemId; name: string; issue: number; home: string;
  partyVendor: string; partyCustomer: string; dimension: string;
  screens: SimScreen[];
}
const F = (key: string, en: string, ar: string, required = true, hint?: string): SimField => ({ key, en, ar, required, hint });
const party = (en: string, ar: string) => F("party", en, ar);
const ref = (en: string, ar: string) => F("ref", en, ar);
const date = (en = "Date", ar = "التاريخ") => F("date", en, ar);
const due = (en = "Due date", ar = "تاريخ الاستحقاق") => F("dueDate", en, ar, false);
const amt = (en = "Amount (net)", ar = "المبلغ (صافي)") => F("amount", en, ar);
const tax = (en = "Tax code / rate %", ar = "كود/نسبة الضريبة %") => F("taxRate", en, ar, false, "country-pack rate if blank");
const acct = (en: string, ar: string) => F("account", en, ar, false);
const dim = (en: string, ar: string) => F("dimension", en, ar, false);

function screens(sys: string, rows: Array<[string,string,SimKind,string,string,string,SimField[],string[],string,string[]]>): SimScreen[] {
  return rows.map(([id,code,kind,module,en,ar,fields,workflow,posting,errors]) => ({
    id: `${sys}-${id}`, code, kind, module, title: { en, ar }, nav: code, fields, workflow, posting, errors,
  }));
}

export const SIM_SYSTEMS: SimSystem[] = [
{ id:"oracle", name:"Oracle Fusion Financials", issue:40, home:"/erp-oracle", partyVendor:"Supplier", partyCustomer:"Customer", dimension:"Business Unit / Ledger / Cost Center segment",
  screens: screens("oracle",[
    ["ap-invoice","Payables › Invoices › Create Invoice","vendor-invoice","Payables","Create Payables Invoice","إنشاء فاتورة موردين",
      [party("Supplier","المورد"),ref("Invoice number","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due("Terms date","تاريخ الاستحقاق"),dim("Business Unit","وحدة الأعمال"),acct("Distribution combination (expense)","تركيبة التوزيع (مصروف)"),amt(),tax("Tax classification code / rate %","كود تصنيف الضريبة %")],
      ["Incomplete","Validated","Accounted","Ready for payment"],"Dr expense + Dr 1150 input VAT / Cr 2010 AP; Validate → Create Accounting",
      ["AP-INV-VALIDATION: distribution total ≠ invoice total","Period is not open for this ledger","Duplicate invoice number for supplier"]],
    ["ap-payment","Payables › Payments › Create Payment","payment-out","Payables","Create Payment (PPR)","إنشاء دفعة مورد",
      [party("Supplier","المورد"),ref("Payment reference","مرجع الدفعة"),date("Payment date","تاريخ الدفعة"),dim("Payment process profile / bank account","ملف عملية الدفع / البنك"),amt("Payment amount","مبلغ الدفعة")],
      ["Selected","Proposed (PPR)","Confirmed","Accounted"],"Dr 2010 AP / Cr 1020 bank; clears the validated invoice",
      ["Invoice is on hold — release hold first","Payment amount exceeds amount due"]],
    ["ar-invoice","Receivables › Billing › Create Transaction","customer-invoice","Receivables","Create AR Transaction","إنشاء فاتورة عميل",
      [party("Customer (Bill-to)","العميل"),ref("Transaction number","رقم العملية"),date("Transaction date","تاريخ العملية"),due(),dim("Business Unit / revenue segment","وحدة الأعمال / قطاع الإيراد"),acct("Revenue account","حساب الإيراد"),amt(),tax()],
      ["Incomplete","Complete","Accounted"],"Dr 1100 AR (gross) / Cr 4011 revenue + Cr 2050 output VAT",
      ["Accounting period closed","Tax rate code not found for regime"]],
    ["ar-receipt","Receivables › Receipts › Create Receipt","payment-in","Receivables","Create Receipt & Apply","إنشاء إيصال وتطبيقه",
      [party("Customer","العميل"),ref("Receipt number","رقم الإيصال"),date("Receipt date","تاريخ الإيصال"),dim("Receipt method / remittance bank","طريقة الإيصال / بنك التحويل"),amt("Receipt amount","مبلغ الإيصال")],
      ["Unapplied","Applied","Accounted"],"Dr 1020 bank / Cr 1100 AR on application",
      ["Receipt cannot be applied to a closed transaction"]],
    ["gl-journal","General Ledger › Journals › Create Journal","journal","GL","Create GL Journal","إنشاء قيد أستاذ عام",
      [ref("Journal batch / name","دفعة/اسم القيد"),date("Accounting date","تاريخ المحاسبة"),dim("Ledger / category / source","الدفتر / الفئة / المصدر"),acct("Debit account","حساب مدين"),amt("Journal amount","مبلغ القيد")],
      ["Unposted","Approved","Posted"],"Dr chosen account / Cr 2020 accrued (training contra); batch must balance",
      ["JE balance check failed: debits ≠ credits","Journal approval required before posting"]],
    ["bank-rec","Cash Management › Bank Statements › Reconcile","bank-rec","Cash","Reconcile Bank Statement","تسوية كشف البنك",
      [ref("Statement number","رقم الكشف"),date("Statement date","تاريخ الكشف"),amt("Statement closing balance","رصيد إغلاق الكشف")],
      ["Imported","Auto-reconciled","Manually reconciled"],"No journal: matches receipts/payments to statement lines; difference must be 0",
      ["Unreconciled difference remains"]],
    ["period-close","General Ledger › Period Close › Manage Accounting Periods","period-close","GL","Close GL Period","إغلاق فترة الأستاذ العام",
      [ref("Period (YYYY-MM)","الفترة"),date("Close date","تاريخ الإغلاق")],
      ["Open","Pending close","Closed"],"Blocks new journals in the period after subledger close (Payables/Receivables first)",
      ["Subledger periods still open","Unposted journals exist"]],
    ["reports","Tools › Reports and Analytics (OTBI) / Financial Reporting","report","Reporting","Trial Balance & Payables Aging","ميزان المراجعة وأعمار الدائنين",
      [ref("Ledger / period","الدفتر / الفترة"),date("As-of date","حتى تاريخ")],
      ["Run","Drill to journal","Export"],"Read-only: balances from posted journals only",
      ["No data for selected ledger/period"]],
  ])},
{ id:"netsuite", name:"NetSuite", issue:41, home:"/erp-netsuite", partyVendor:"Vendor", partyCustomer:"Customer", dimension:"Subsidiary / Department / Class / Location",
  screens: screens("netsuite",[
    ["bill","Transactions › Payables › Enter Bills","vendor-invoice","Payables","Enter Vendor Bill","إدخال فاتورة مورد",
      [party("Vendor","المورد"),ref("Reference No.","الرقم المرجعي"),date("Date","التاريخ"),due("Due date / Terms","الاستحقاق / الشروط"),dim("Subsidiary / Department / Class","شركة تابعة / قسم / فئة"),acct("Expense account","حساب المصروف"),amt(),tax("Tax code / rate %","كود الضريبة %")],
      ["Pending approval","Approved","Open","Paid in full"],"Dr expense + Dr 1150 / Cr 2010 AP (never 2100)",
      ["Bill already exists for this vendor/reference","Accounting period is locked"]],
    ["pay-bills","Transactions › Payables › Pay Bills","payment-out","Payables","Pay Bills","دفع فواتير الموردين",
      [party("Vendor","المورد"),ref("Check / payment #","رقم الشيك/الدفعة"),date("Payment date","تاريخ الدفع"),dim("Bank account","الحساب البنكي"),amt("Amount paid","المبلغ المدفوع")],
      ["Selected","Paid"],"Dr 2010 AP / Cr 1020 bank; bill status → Paid in full",
      ["Amount exceeds open bill balance"]],
    ["invoice","Transactions › Sales › Create Invoices","customer-invoice","Receivables","Create Customer Invoice","إنشاء فاتورة عميل",
      [party("Customer","العميل"),ref("Invoice #","رقم الفاتورة"),date("Date","التاريخ"),due("Terms / due date","الشروط / الاستحقاق"),dim("Subsidiary / Department","شركة تابعة / قسم"),acct("Income account","حساب الدخل"),amt(),tax()],
      ["Open","Paid in full"],"Dr 1100 AR gross / Cr 4011 + Cr 2050 (AR is 1100, fixed)",
      ["Customer is on credit hold"]],
    ["receive-payment","Transactions › Customers › Accept Customer Payments","payment-in","Receivables","Accept Customer Payment","تحصيل من عميل",
      [party("Customer","العميل"),ref("Payment #","رقم الدفعة"),date("Date","التاريخ"),dim("Deposit to / Undeposited Funds","إيداع في"),amt("Payment amount","مبلغ التحصيل")],
      ["Applied","Deposited"],"Dr 1020 / Cr 1100 AR",
      ["Payment exceeds open invoices — becomes customer deposit"]],
    ["journal","Transactions › Financial › Make Journal Entries","journal","GL","Make Journal Entry","إنشاء قيد يومية",
      [ref("Journal # / memo","رقم القيد / بيان"),date("Date","التاريخ"),dim("Subsidiary / Department / Class","شركة / قسم / فئة"),acct("Debit account","حساب مدين"),amt("Amount","المبلغ")],
      ["Pending approval","Approved / Posted"],"Balanced Dr/Cr lines; approval before posting if enabled",
      ["Journal does not balance","Period locked"]],
    ["bank-rec","Transactions › Bank › Reconcile Bank Statement","bank-rec","Bank","Reconcile Bank Statement","تسوية البنك",
      [ref("Statement ending date ref","مرجع الكشف"),date("Statement date","تاريخ الكشف"),amt("Ending balance","الرصيد الختامي")],
      ["Matching","Reconciled"],"Clears deposits/payments; reconciled difference must reach 0",
      ["Difference ≠ 0 — cannot reconcile"]],
    ["period-close","Setup › Accounting › Manage Accounting Periods","period-close","Close","Close Accounting Period","إغلاق الفترة المحاسبية",
      [ref("Period (YYYY-MM)","الفترة"),date("Close date","تاريخ الإغلاق")],
      ["Open","Locked (AP/AR)","Closed"],"Locks transactions; checklist: revalue, depreciation, tax, close",
      ["Open transactions in period"]],
    ["saved-search","Reports › Saved Searches / Financial Reports","report","Reporting","Saved Search: AP Aging + Trial Balance","بحث محفوظ: أعمار الدائنين وميزان المراجعة",
      [ref("Search / report name","اسم البحث/التقرير"),date("As of","حتى تاريخ")],
      ["Run","Drill down","Export CSV"],"Read-only over posted transactions",
      ["No results for criteria"]],
  ])},
{ id:"odoo", name:"Odoo Accounting", issue:42, home:"/erp-odoo", partyVendor:"Vendor (Partner)", partyCustomer:"Customer (Partner)", dimension:"Journal / Analytic account / Tags",
  screens: screens("odoo",[
    ["vendor-bill","Accounting › Vendors › Bills (account.move: in_invoice)","vendor-invoice","Vendors","Vendor Bill","فاتورة مورد",
      [party("Vendor","المورد"),ref("Bill reference","مرجع الفاتورة"),date("Bill date","تاريخ الفاتورة"),due("Due date","الاستحقاق"),dim("Journal: Vendor Bills / Analytic","اليومية / التحليلي"),acct("Expense account","حساب المصروف"),amt(),tax("Taxes %","الضرائب %")],
      ["Draft","Posted","Paid"],"Confirm posts Dr expense + Dr 1150 / Cr 2010 payable; sequence BILL/…",
      ["You cannot create a bill with a negative total","Journal entry is not balanced"]],
    ["register-payment","Accounting › Vendors › Payments (Register Payment)","payment-out","Vendors","Register Vendor Payment","تسجيل دفعة مورد",
      [party("Vendor","المورد"),ref("Payment reference","مرجع الدفعة"),date("Payment date","تاريخ الدفع"),dim("Journal: Bank","يومية البنك"),amt("Amount","المبلغ")],
      ["Draft","Posted","Reconciled"],"Dr 2010 / Cr 1020; reconciliation marks bill Paid",
      ["Amount greater than residual amount"]],
    ["customer-invoice","Accounting › Customers › Invoices (out_invoice)","customer-invoice","Customers","Customer Invoice","فاتورة عميل",
      [party("Customer","العميل"),ref("Invoice number","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due(),dim("Journal: Customer Invoices","يومية فواتير العملاء"),acct("Income account","حساب الدخل"),amt(),tax()],
      ["Draft","Posted","Paid"],"Dr 1100 receivable gross / Cr 4011 + Cr 2050; INV/… sequence",
      ["Customer required before posting"]],
    ["customer-payment","Accounting › Customers › Payments","payment-in","Customers","Register Customer Payment","تسجيل تحصيل عميل",
      [party("Customer","العميل"),ref("Payment reference","مرجع الدفعة"),date("Payment date","تاريخ التحصيل"),dim("Journal: Bank","يومية البنك"),amt("Amount","المبلغ")],
      ["Draft","Posted","Reconciled"],"Dr 1020 / Cr 1100; invoice → Paid after reconcile",
      ["No open receivable to reconcile"]],
    ["journal","Accounting › Accounting › Journal Entries (Miscellaneous)","journal","Accounting","Journal Entry","قيد يومية",
      [ref("Reference","المرجع"),date("Date","التاريخ"),dim("Journal: Miscellaneous","يومية متنوعة"),acct("Debit account","حساب مدين"),amt("Amount","المبلغ")],
      ["Draft","Posted"],"Balanced account.move lines; posted entries are locked (reset to draft to edit)",
      ["The entry is not balanced"]],
    ["bank-rec","Accounting › Dashboard › Bank › Reconcile","bank-rec","Bank","Bank Reconciliation","مطابقة البنك",
      [ref("Statement reference","مرجع الكشف"),date("Statement date","تاريخ الكشف"),amt("Statement balance","رصيد الكشف")],
      ["To reconcile","Reconciled"],"Matches statement lines to payments/invoices; suspense 1015 until matched",
      ["Unreconciled statement lines remain"]],
    ["tax-report","Accounting › Reporting › Tax Report","vat-return","Reporting","Tax Report / VAT Return","تقرير الضريبة / إقرار القيمة المضافة",
      [ref("Tax period","الفترة الضريبية"),date("To date","حتى تاريخ")],
      ["Draft","Posted (closing entry)"],"Net VAT = 2050 output − 1150 input; closing entry to 2051 VAT payable-net",
      ["Tax period already closed"]],
    ["lock-dates","Accounting › Configuration › Lock Dates / Closing","period-close","Closing","Lock Dates (Period Close)","قفل التواريخ / إغلاق الفترة",
      [ref("Lock period (YYYY-MM)","فترة القفل"),date("Lock date","تاريخ القفل")],
      ["Open","Locked for non-advisers","Locked"],"Blocks posting on/before lock date; year-end closing entry separate",
      ["Draft entries before lock date"]],
    ["reports","Accounting › Reporting › Trial Balance / Aged Payable","report","Reporting","Trial Balance & Aged Reports","ميزان المراجعة وتقارير الأعمار",
      [ref("Report","التقرير"),date("As of","حتى تاريخ")],
      ["View","Drill to journal items","Export XLSX"],"Read-only from posted journal items",
      ["No journal items in period"]],
  ])},
{ id:"dynamics", name:"Dynamics 365 Finance", issue:43, home:"/erp-dynamics", partyVendor:"Vendor account", partyCustomer:"Customer account", dimension:"Legal entity / Financial dimensions (dept-cost center)",
  screens: screens("dynamics",[
    ["vendor-invoice","Accounts payable › Invoices › Vendor invoice journal","vendor-invoice","AP","Vendor Invoice Journal","يومية فواتير الموردين",
      [party("Vendor account","حساب المورد"),ref("Invoice (voucher)","رقم الفاتورة/القيد"),date("Invoice date","تاريخ الفاتورة"),due("Due date / payment terms","الاستحقاق / شروط الدفع"),dim("Legal entity / dimensions","الكيان القانوني / الأبعاد"),acct("Offset account (expense)","الحساب المقابل"),amt(),tax("Sales tax group / %","مجموعة ضريبة المبيعات %")],
      ["Draft journal","Validated (Simulate posting)","Posted"],"Simulate → Post: Dr expense + Dr 1150 / Cr 2010; voucher number assigned",
      ["Voucher does not balance","Sales tax group missing","Period is on hold"]],
    ["vendor-payment","Accounts payable › Payments › Vendor payment journal","payment-out","AP","Vendor Payment Journal","يومية دفعات الموردين",
      [party("Vendor account","حساب المورد"),ref("Payment voucher","قيد الدفع"),date("Payment date","تاريخ الدفع"),dim("Method of payment / bank","طريقة الدفع / البنك"),amt("Amount","المبلغ")],
      ["Draft","Settled (Mark invoices)","Posted"],"Dr 2010 / Cr 1020; settlement closes open vendor transactions",
      ["No open transactions marked for settlement"]],
    ["free-text","Accounts receivable › Invoices › Free text invoice","customer-invoice","AR","Free Text Invoice","فاتورة عميل حرة",
      [party("Customer account","حساب العميل"),ref("Invoice number","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due(),dim("Legal entity / dimensions","الكيان / الأبعاد"),acct("Main account (revenue)","الحساب الرئيسي"),amt(),tax()],
      ["Draft","Posted"],"Dr 1100 gross / Cr 4011 + Cr 2050",
      ["Customer posting profile missing"]],
    ["customer-payment","Accounts receivable › Payments › Customer payment journal","payment-in","AR","Customer Payment Journal","يومية تحصيل العملاء",
      [party("Customer account","حساب العميل"),ref("Payment voucher","قيد التحصيل"),date("Payment date","تاريخ التحصيل"),dim("Method of payment","طريقة الدفع"),amt("Amount","المبلغ")],
      ["Draft","Settled","Posted"],"Dr 1020 / Cr 1100 with settlement",
      ["Settlement amount exceeds open balance"]],
    ["general-journal","General ledger › Journal entries › General journals","journal","GL","General Journal","يومية عامة",
      [ref("Journal batch number","رقم دفعة اليومية"),date("Transaction date","تاريخ العملية"),dim("Journal name / dimensions","اسم اليومية / الأبعاد"),acct("Main account (debit)","الحساب الرئيسي مدين"),amt("Debit amount","مبلغ المدين")],
      ["Draft","Validated","Posted"],"Validate → Simulate → Post; dimensions required per account structure",
      ["Account structure validation failed","Journal is out of balance"]],
    ["fixed-assets","Fixed assets › Depreciation › Depreciation proposal","depreciation","FA","Depreciation Proposal","مقترح الإهلاك",
      [ref("Proposal / book","المقترح / الدفتر"),date("Transaction date","تاريخ العملية"),amt("Depreciation amount","مبلغ الإهلاك")],
      ["Proposed","Posted"],"Dr 6030 depreciation / Cr 1501 accumulated depreciation",
      ["Asset not yet acquired / already fully depreciated"]],
    ["bank-rec","Cash and bank management › Bank reconciliation worksheet","bank-rec","Bank","Bank Reconciliation Worksheet","ورقة تسوية البنك",
      [ref("Statement ID","رقم الكشف"),date("Statement date","تاريخ الكشف"),amt("Statement balance","رصيد الكشف")],
      ["Imported","Matched","Reconciled / Marked"],"Matches bank statement lines to posted payments; difference 0 to mark reconciled",
      ["Unmatched statement lines"]],
    ["period-close","General ledger › Period close › Financial period close","period-close","Close","Financial Period Close","إغلاق الفترة المالية",
      [ref("Fiscal period (YYYY-MM)","الفترة المالية"),date("Close date","تاريخ الإغلاق")],
      ["Open","On hold","Closed"],"Checklist tasks per area; module access level blocks posting",
      ["Close tasks incomplete","Unposted journals"]],
    ["reports","General ledger › Financial reports (MR) / Trial balance","report","Reporting","Trial Balance & Financial Reports","ميزان المراجعة والتقارير المالية",
      [ref("Report definition","تعريف التقرير"),date("As of","حتى تاريخ")],
      ["Generate","Drill to voucher"],"Read-only from posted vouchers",
      ["No posted vouchers in period"]],
  ])},
{ id:"workday", name:"Workday Financials", issue:44, home:"/erp-workday", partyVendor:"Supplier", partyCustomer:"Customer", dimension:"Company / Worktags (cost center, region, project)",
  screens: screens("workday",[
    ["supplier-invoice","Search: Create Supplier Invoice","vendor-invoice","Procure-to-Pay","Create Supplier Invoice","إنشاء فاتورة مورد",
      [party("Supplier","المورد"),ref("Supplier invoice number","رقم فاتورة المورد"),date("Invoice date","تاريخ الفاتورة"),due("Payment terms / due","شروط الدفع"),dim("Company / Worktags","الشركة / وسوم العمل"),acct("Spend category / ledger account","فئة الإنفاق / الحساب"),amt(),tax("Tax code / %","كود الضريبة %")],
      ["Draft","In Progress (approval)","Approved","Paid"],"Business process approval → Dr expense + Dr 1150 / Cr 2010",
      ["Worktag required: Cost Center","Duplicate supplier invoice number"]],
    ["supplier-payment","Search: Create Supplier Payment / Settlement Run","payment-out","Procure-to-Pay","Supplier Settlement Payment","دفعة تسوية مورد",
      [party("Supplier","المورد"),ref("Settlement reference","مرجع التسوية"),date("Payment date","تاريخ الدفع"),dim("Bank account / payment type","البنك / نوع الدفع"),amt("Amount","المبلغ")],
      ["Proposed","Approved","Settled"],"Dr 2010 / Cr 1020 on settlement",
      ["Invoice not approved — cannot settle"]],
    ["customer-invoice","Search: Create Customer Invoice","customer-invoice","Order-to-Cash","Create Customer Invoice","إنشاء فاتورة عميل",
      [party("Customer","العميل"),ref("Invoice number","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due(),dim("Company / Worktags","الشركة / الوسوم"),acct("Revenue category","فئة الإيراد"),amt(),tax()],
      ["Draft","Approved","Issued"],"Dr 1100 gross / Cr 4011 + Cr 2050",
      ["Revenue category requires worktag"]],
    ["customer-payment","Search: Record Customer Payment","payment-in","Order-to-Cash","Record Customer Payment","تسجيل تحصيل عميل",
      [party("Customer","العميل"),ref("Payment reference","مرجع الدفعة"),date("Payment date","تاريخ التحصيل"),dim("Bank / lockbox","البنك"),amt("Amount","المبلغ")],
      ["Recorded","Applied"],"Dr 1020 / Cr 1100 on application",
      ["Unapplied payment remains on account"]],
    ["journal","Search: Create Journal (Accounting Journal)","journal","Accounting","Create Accounting Journal","إنشاء قيد محاسبي",
      [ref("Journal memo","بيان القيد"),date("Accounting date","تاريخ المحاسبة"),dim("Company / Worktags","الشركة / الوسوم"),acct("Ledger account (debit)","حساب الأستاذ مدين"),amt("Amount","المبلغ")],
      ["Draft","In Progress","Posted"],"Balanced lines with worktags; approval inbox step",
      ["Journal out of balance","Period not open"]],
    ["inbox","Inbox › Approvals (Business Process)","report","Workflow","Approvals Inbox","صندوق الاعتمادات",
      [ref("Task / process","المهمة"),date("As of","حتى تاريخ")],
      ["Awaiting action","Approved","Sent back"],"Approve / Send back supplier invoices & journals before posting",
      ["Segregation of duties: cannot approve own journal"]],
    ["bank-rec","Search: Bank Reconciliation / Match Bank Statement","bank-rec","Banking","Bank Statement Matching","مطابقة كشف البنك",
      [ref("Statement reference","مرجع الكشف"),date("Statement date","تاريخ الكشف"),amt("Statement balance","رصيد الكشف")],
      ["Loaded","Matched","Reconciled"],"Matches operational transactions to statement lines",
      ["Unmatched lines remain"]],
    ["period-close","Search: Period Close / Close Period","period-close","Close","Close Accounting Period","إغلاق الفترة",
      [ref("Period (YYYY-MM)","الفترة"),date("Close date","تاريخ الإغلاق")],
      ["Open","Closing","Closed"],"Close subledgers (supplier/customer) before ledger period",
      ["Open operational transactions"]],
    ["reports","Search: Trial Balance / Supplier Aging Report","report","Reporting","Trial Balance & Aging Reports","ميزان المراجعة والأعمار",
      [ref("Report name","اسم التقرير"),date("As of","حتى تاريخ")],
      ["Run","Drill to journal"],"Read-only; worktag filters",
      ["No journals for company/period"]],
  ])},
{ id:"quickbooks", name:"QuickBooks Online", issue:45, home:"/erp-qb", partyVendor:"Vendor", partyCustomer:"Customer", dimension:"Class / Location / Category",
  screens: screens("quickbooks",[
    ["bill","Expenses › Bills › Add bill","vendor-invoice","Expenses","Enter Bill","إدخال فاتورة مورد",
      [party("Vendor","المورد"),ref("Bill no.","رقم الفاتورة"),date("Bill date","تاريخ الفاتورة"),due("Due date / Terms","الاستحقاق / الشروط"),dim("Class / Location","فئة / موقع"),acct("Category (expense account)","التصنيف"),amt(),tax("VAT code / %","كود القيمة المضافة %")],
      ["Unpaid","Overdue","Paid"],"Save posts Dr expense + Dr 1150 / Cr 2010 Accounts Payable",
      ["Duplicate bill number for vendor","Closing date password required"]],
    ["pay-bills","Expenses › Bills › Pay bills","payment-out","Expenses","Pay Bills","دفع الفواتير",
      [party("Vendor","المورد"),ref("Payment ref / check no.","مرجع الدفع"),date("Payment date","تاريخ الدفع"),dim("Paid from (bank)","مدفوع من"),amt("Amount paid","المدفوع")],
      ["Scheduled","Paid"],"Dr 2010 / Cr 1020; bill → Paid",
      ["Payment exceeds bill balance"]],
    ["invoice","Sales › Invoices › Create invoice","customer-invoice","Sales","Create Invoice","إنشاء فاتورة عميل",
      [party("Customer","العميل"),ref("Invoice no.","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due("Terms / due date","الشروط"),dim("Class / Location","فئة / موقع"),acct("Product/Service (income)","منتج/خدمة"),amt(),tax()],
      ["Open","Overdue","Paid"],"Dr 1100 A/R gross / Cr 4011 + Cr 2050 VAT payable",
      ["Customer email required to send (not to save)"]],
    ["receive-payment","Sales › Receive payment","payment-in","Sales","Receive Payment","تحصيل دفعة عميل",
      [party("Customer","العميل"),ref("Reference no.","المرجع"),date("Payment date","تاريخ التحصيل"),dim("Deposit to","إيداع في"),amt("Amount received","المستلم")],
      ["Received","Deposited"],"Dr 1020 (or Undeposited Funds) / Cr 1100",
      ["Amount exceeds open invoices — credit memo created"]],
    ["journal","Accountant › Journal entries › New journal entry","journal","Accountant","Journal Entry","قيد يومية",
      [ref("Journal no. / memo","رقم القيد"),date("Journal date","تاريخ القيد"),dim("Class","فئة"),acct("Debit account","حساب مدين"),amt("Amount","المبلغ")],
      ["Saved","Posted"],"Debits must equal credits before Save",
      ["Journal entry is out of balance"]],
    ["banking-feed","Transactions › Banking › For review (match)","bank-rec","Banking","Banking Feed Match & Reconcile","مطابقة الحركات البنكية والتسوية",
      [ref("Statement / feed reference","مرجع الكشف"),date("Statement ending date","تاريخ نهاية الكشف"),amt("Ending balance","الرصيد الختامي")],
      ["For review","Categorised / Matched","Reconciled"],"Match feed lines to bills/invoices; reconcile difference must be 0",
      ["Difference ≠ 0 — finish later, do not force"]],
    ["tax-centre","Taxes › VAT › Prepare return","vat-return","Taxes","VAT Return (Tax Centre)","إقرار القيمة المضافة",
      [ref("Tax period","الفترة"),date("Period end","نهاية الفترة")],
      ["Open","Filed","Paid"],"Net = 2050 output − 1150 input; payment Dr 2051 / Cr 1020",
      ["Transactions after filing date included"]],
    ["close-books","Settings › Advanced › Close the books","period-close","Close","Close the Books","إغلاق الدفاتر",
      [ref("Closing period (YYYY-MM)","فترة الإغلاق"),date("Closing date","تاريخ الإغلاق")],
      ["Open","Closed (password)"],"Warns/blocks edits on or before closing date",
      ["Uncategorised banking transactions"]],
    ["reports","Reports › Profit and Loss / Balance Sheet / A/R Aging","report","Reports","P&L, Balance Sheet & Aging","الأرباح والخسائر والميزانية والأعمار",
      [ref("Report","التقرير"),date("As of","حتى تاريخ")],
      ["Run","Drill to transaction"],"Read-only; accrual/cash basis toggle",
      ["No transactions in range"]],
  ])},
{ id:"sage", name:"Sage Accounting", issue:46, home:"/erp-sage", partyVendor:"Supplier", partyCustomer:"Customer", dimension:"Department / Cost centre (analysis type)",
  screens: screens("sage",[
    ["purchase-invoice","Purchases › Purchase invoices › New invoice","vendor-invoice","Purchases","Purchase Invoice","فاتورة مشتريات",
      [party("Supplier","المورد"),ref("Invoice reference","مرجع الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due("Due date","الاستحقاق"),dim("Department","القسم"),acct("Nominal code (expense)","الكود الاسمي"),amt(),tax("VAT rate / T-code %","نسبة/T-code")],
      ["Unpaid","Overdue","Paid"],"Dr expense + Dr 1150 input VAT / Cr 2010 creditors control",
      ["Nominal code is a control account — cannot post directly"]],
    ["supplier-payment","Purchases › Supplier payments › New payment","payment-out","Purchases","Supplier Payment","دفعة مورد",
      [party("Supplier","المورد"),ref("Payment reference","مرجع الدفعة"),date("Payment date","تاريخ الدفع"),dim("Bank account","الحساب البنكي"),amt("Amount paid","المدفوع")],
      ["Allocated","Paid"],"Dr 2010 / Cr 1020; allocation clears invoice",
      ["Allocation exceeds outstanding invoice"]],
    ["sales-invoice","Sales › Sales invoices › New invoice","customer-invoice","Sales","Sales Invoice","فاتورة مبيعات",
      [party("Customer","العميل"),ref("Invoice number","رقم الفاتورة"),date("Invoice date","تاريخ الفاتورة"),due(),dim("Department","القسم"),acct("Nominal code (sales)","كود المبيعات"),amt(),tax()],
      ["Unpaid","Overdue","Paid"],"Dr 1100 debtors control gross / Cr 4011 + Cr 2050 output VAT",
      ["Customer account on stop"]],
    ["customer-receipt","Sales › Customer receipts › New receipt","payment-in","Sales","Customer Receipt","إيصال عميل",
      [party("Customer","العميل"),ref("Receipt reference","مرجع الإيصال"),date("Receipt date","تاريخ التحصيل"),dim("Bank account","البنك"),amt("Amount received","المستلم")],
      ["Allocated","Received"],"Dr 1020 / Cr 1100 with allocation",
      ["Unallocated receipt on account"]],
    ["nominal-journal","Nominal ledger › Journals › New journal","journal","Nominal","Nominal Journal","قيد اسمي",
      [ref("Journal reference","مرجع القيد"),date("Journal date","تاريخ القيد"),dim("Department","القسم"),acct("Nominal code (debit)","الكود المدين"),amt("Amount","المبلغ")],
      ["Draft","Posted"],"Balanced nominal lines; control accounts blocked",
      ["Journal does not balance","Posting to control account not allowed"]],
    ["bank-rec","Banking › Bank reconciliation","bank-rec","Banking","Bank Reconciliation","تسوية البنك",
      [ref("Statement reference","مرجع الكشف"),date("Statement date","تاريخ الكشف"),amt("Statement balance","رصيد الكشف")],
      ["Matching","Reconciled"],"Tick matched receipts/payments; difference 0 to reconcile",
      ["Difference remains — cannot reconcile"]],
    ["vat-return","VAT › VAT Return › Calculate","vat-return","VAT","VAT Return","إقرار القيمة المضافة",
      [ref("VAT period","فترة الضريبة"),date("Period end","نهاية الفترة")],
      ["Calculated","Submitted","Paid"],"Boxes from 2050/1150; net payable to 2051 then payment",
      ["VAT period overlaps submitted return"]],
    ["period-end","Settings › Month end / Year end","period-close","Close","Month-End / Year-End Close","إغلاق الشهر/السنة",
      [ref("Period (YYYY-MM)","الفترة"),date("Period end date","تاريخ نهاية الفترة")],
      ["Open","Month end run","Year end (P&L → retained earnings)"],"Locks period; year-end transfers P&L to 3020 retained earnings",
      ["Unreconciled bank / draft journals"]],
    ["reports","Reporting › Trial balance / Profit & loss / Aged debtors","report","Reporting","Trial Balance, P&L & Aged Reports","ميزان المراجعة والأرباح والأعمار",
      [ref("Report","التقرير"),date("As of","حتى تاريخ")],
      ["Run","Drill to nominal activity"],"Read-only from nominal ledger",
      ["No nominal activity in period"]],
  ])},
];

export const getSimSystem = (id: SimSystemId) => SIM_SYSTEMS.find((s) => s.id === id)!;
export const getSimScreen = (system: SimSystemId, screenId: string) =>
  getSimSystem(system).screens.find((s) => s.id === screenId);

export interface SimLine { account: string; debitCents: number; creditCents: number; label: string }
export interface SimDoc {
  id: string; system: SimSystemId; screenId: string; kind: SimKind;
  party: string; ref: string; date: string; dueDate?: string; dimension?: string;
  netCents: number; taxRate: number; taxCents: number; grossCents: number;
  account: string; status: string; lines: SimLine[]; period: string;
  countryPackId?: string; countryPackVersion?: string;
}
export interface SimState { docs: SimDoc[]; closedPeriods: string[]; seq: number }
export const emptySimState = (): SimState => ({ docs: [], closedPeriods: [], seq: 0 });
export const periodOf = (date: string) => date.slice(0, 7);
/** Ledger bank balance (account 1020, debit-positive) for docs dated <= asOf. */
export function bankBalanceCents(state: SimState, system: SimSystemId, asOf: string): number {
  let bal = 0;
  for (const d of state.docs.filter((x) => x.system === system && x.date <= asOf))
    for (const l of d.lines) if (l.account === "1020") bal += l.debitCents - l.creditCents;
  return bal;
}
export const toCents = (n: number) => Math.round(n * 100);

export interface SimInput {
  system: SimSystemId; screenId: string; party?: string; ref: string; date: string;
  dueDate?: string; dimension?: string; amount: number; taxRate?: number; account?: string;
  countryPackId?: string; countryPackVersion?: string;
}
export type SimResult = { ok: true; state: SimState; doc: SimDoc } | { ok: false; error: string; errorAr: string };

const NEEDS_PARTY: SimKind[] = ["vendor-invoice", "customer-invoice", "payment-out", "payment-in"];
const TAXED: SimKind[] = ["vendor-invoice", "customer-invoice"];
const CONTROL = new Set(["1100", "2010", "1150", "2050", "2051", "2100"]);

export function journalFor(kind: SimKind, account: string, net: number, taxC: number, gross: number): SimLine[] {
  const L = (a: string, d: number, c: number, label: string): SimLine => ({ account: a, debitCents: d, creditCents: c, label });
  switch (kind) {
    case "vendor-invoice": return [L(account || "6020", net, 0, "Expense"), ...(taxC ? [L("1150", taxC, 0, "Input VAT")] : []), L("2010", 0, gross, "Accounts payable")];
    case "customer-invoice": return [L("1100", gross, 0, "Accounts receivable"), L(account || "4011", 0, net, "Revenue"), ...(taxC ? [L("2050", 0, taxC, "Output VAT")] : [])];
    case "payment-out": return [L("2010", gross, 0, "Accounts payable"), L("1020", 0, gross, "Bank")];
    case "payment-in": return [L("1020", gross, 0, "Bank"), L("1100", 0, gross, "Accounts receivable")];
    case "journal": return [L(account || "6080", gross, 0, "Journal debit"), L("2020", 0, gross, "Accrued expenses (contra)")];
    case "depreciation": return [L("6030", gross, 0, "Depreciation expense"), L("1501", 0, gross, "Accumulated depreciation")];
    case "vat-return": return gross >= 0
      ? [L("2050", gross, 0, "Output VAT clearing"), L("2051", 0, gross, "VAT payable — net")]
      : [L("2051", -gross, 0, "VAT receivable — net"), L("1150", 0, -gross, "Input VAT clearing")];
    default: return []; // bank-rec / period-close / report: no journal
  }
}
export const isBalanced = (lines: SimLine[]) =>
  lines.reduce((s, l) => s + l.debitCents, 0) === lines.reduce((s, l) => s + l.creditCents, 0);

/** Post one document atomically: validate everything, then append once. */
export function postSimDocument(state: SimState, input: SimInput): SimResult {
  const screen = getSimScreen(input.system, input.screenId);
  const fail = (error: string, errorAr: string): SimResult => ({ ok: false, error, errorAr });
  if (!screen) return fail("Unknown screen for this system", "شاشة غير معروفة لهذا النظام");
  if (!input.ref?.trim()) return fail(`${screen.errors[0] ?? "Reference required"}`, "المرجع/رقم المستند مطلوب");
  if (!isCalendarDate(input.date)) return fail("Valid date required (YYYY-MM-DD)", "تاريخ صحيح مطلوب");
  if (input.dueDate && !isCalendarDate(input.dueDate)) return fail("Valid due date required (YYYY-MM-DD)", "تاريخ استحقاق صحيح مطلوب");
  const period = periodOf(input.date);
  if (screen.kind !== "report" && state.closedPeriods.includes(`${input.system}:${period}`))
    return fail(`Period ${period} is closed — posting blocked`, `الفترة ${period} مغلقة — الترحيل محظور`);
  if (NEEDS_PARTY.includes(screen.kind) && !input.party?.trim())
    return fail(`${input.system === "odoo" ? "Partner" : "Party"} is required before posting`, "الطرف (مورد/عميل) مطلوب قبل الترحيل");
  const account = (input.account || "").trim();
  if (account === "2100") return fail("Account 2100 is short-term bank loans — never post tax/expense there", "حساب 2100 قروض بنكية — لا ترحّل ضريبة/مصروفاً إليه");
  // F-B: the user-chosen expense/revenue/journal account may never be a
  // control account, on any screen (was journal-only).
  if (CONTROL.has(account))
    return fail("Posting directly to a control account is not allowed", "الترحيل المباشر لحساب مراقبة غير مسموح");
  const dup = state.docs.some((d) => d.system === input.system && d.kind === screen.kind
    && d.ref.trim().toLowerCase() === input.ref.trim().toLowerCase()
    && (d.party || "").trim().toLowerCase() === (input.party || "").trim().toLowerCase());
  // F-C: duplicate-reference guard applies to every posting kind, not
  // only party documents (a journal ref accepted twice teaches a false
  // control). Reports post nothing, so they stay exempt.
  if (dup && screen.kind !== "report")
    return fail(`Duplicate document ${input.ref}${NEEDS_PARTY.includes(screen.kind) ? " for this party" : ""}`, `مستند مكرر ${input.ref}`);

  let net = toCents(input.amount || 0);
  const taxRate = TAXED.includes(screen.kind) ? (input.taxRate ?? 0) : 0;
  if (taxRate < 0 || taxRate > 100) return fail("Tax rate must be 0–100%", "نسبة الضريبة 0–100%");
  let taxC = Math.round(net * taxRate / 100);
  let vatLines: SimLine[] | null = null;
  if (screen.kind === "vat-return") {
    if (state.docs.some((d) => d.system === input.system && d.kind === "vat-return" && d.period === period))
      return fail(`VAT return for period ${period} already submitted`, `إقرار القيمة المضافة لفترة ${period} مقدم من قبل`);
    const vat = vatPosition(state, input.system, period);
    net = vat.netCents; taxC = 0;
    if (vat.inputCents === 0 && vat.outputCents === 0) return fail("No VAT to return in this period yet", "لا توجد ضريبة قيمة مضافة للإقرار في هذه الفترة بعد");
    // Clear BOTH controls for the filing period; net to 2051 payable/receivable.
    vatLines = [
      ...(vat.outputCents ? [{ account: "2050", debitCents: vat.outputCents, creditCents: 0, label: "Output VAT clearing" }] : []),
      ...(vat.inputCents ? [{ account: "1150", debitCents: 0, creditCents: vat.inputCents, label: "Input VAT clearing" }] : []),
      ...(net > 0 ? [{ account: "2051", debitCents: 0, creditCents: net, label: "VAT payable — net" }]
        : net < 0 ? [{ account: "2051", debitCents: -net, creditCents: 0, label: "VAT receivable — net" }] : []),
    ];
  } else if (screen.kind === "bank-rec") {
    // A reconciliation is only complete when the statement closing balance
    // equals the ledger bank balance (1020) as of the statement date.
    // Accepting any figure would teach a false reconciliation (IR-01/S04-06).
    const ledger = bankBalanceCents(state, input.system, input.date);
    if (net !== ledger) {
      const diff = (net - ledger) / 100;
      return fail(
        `Unreconciled difference ${diff.toFixed(2)}: statement ${(net / 100).toFixed(2)} vs ledger bank 1020 ${(ledger / 100).toFixed(2)} as of ${input.date}`,
        `فرق غير مسوّى ${diff.toFixed(2)}: الكشف ${(net / 100).toFixed(2)} مقابل رصيد البنك 1020 في الأستاذ ${(ledger / 100).toFixed(2)} حتى ${input.date}`,
      );
    }
  } else if (screen.kind !== "report" && net <= 0) {
    return fail("Amount must be greater than zero", "المبلغ يجب أن يكون أكبر من صفر");
  }
  const gross = TAXED.includes(screen.kind) ? net + taxC : net;
  if ((screen.kind === "payment-out" || screen.kind === "payment-in")) {
    const open = openBalance(state, input.system, input.party || "", screen.kind === "payment-out" ? "vendor-invoice" : "customer-invoice");
    if (open > 0 && gross > open) return fail("Payment exceeds open balance for this party", "الدفعة تتجاوز الرصيد المفتوح لهذا الطرف");
  }
  const lines = vatLines ?? journalFor(screen.kind, account, net, taxC, gross);
  if (!isBalanced(lines)) return fail("Journal does not balance — posting refused", "القيد غير متوازن — رُفض الترحيل");
  const doc: SimDoc = {
    id: `${input.system}-${state.seq + 1}`, system: input.system, screenId: screen.id, kind: screen.kind,
    party: (input.party || "").trim(), ref: input.ref.trim(), date: input.date, dueDate: input.dueDate,
    dimension: input.dimension, netCents: net, taxRate, taxCents: taxC, grossCents: gross,
    account: account || (screen.kind === "customer-invoice" ? "4011" : "6020"),
    status: screen.workflow[screen.workflow.length - 1], lines, period,
    countryPackId: input.countryPackId, countryPackVersion: input.countryPackVersion,
  };
  const closedPeriods = screen.kind === "period-close"
    ? [...new Set([...state.closedPeriods, `${input.system}:${periodOf(input.ref.match(/\d{4}-\d{2}/)?.[0] ? input.ref.match(/\d{4}-\d{2}/)![0] + "-01" : input.date)}`])]
    : state.closedPeriods;
  return { ok: true, doc, state: { docs: [...state.docs, doc], closedPeriods, seq: state.seq + 1 } };
}

export function openBalance(state: SimState, system: SimSystemId, party: string, kind: "vendor-invoice" | "customer-invoice"): number {
  const p = party.trim().toLowerCase();
  const invoiced = state.docs.filter((d) => d.system === system && d.kind === kind && d.party.toLowerCase() === p)
    .reduce((s, d) => s + d.grossCents, 0);
  const paidKind = kind === "vendor-invoice" ? "payment-out" : "payment-in";
  const paid = state.docs.filter((d) => d.system === system && d.kind === paidKind && d.party.toLowerCase() === p)
    .reduce((s, d) => s + d.grossCents, 0);
  return invoiced - paid;
}
export function vatPosition(state: SimState, system: SimSystemId, period?: string) {
  const inPeriod = (d: SimDoc) => !period || d.period === period;
  const inputCents = state.docs.filter((d) => d.system === system && d.kind === "vendor-invoice" && inPeriod(d)).reduce((s, d) => s + d.taxCents, 0);
  const outputCents = state.docs.filter((d) => d.system === system && d.kind === "customer-invoice" && inPeriod(d)).reduce((s, d) => s + d.taxCents, 0);
  const settled = state.docs.filter((d) => d.system === system && d.kind === "vat-return" && inPeriod(d)).reduce((s, d) => s + d.netCents, 0);
  return { inputCents, outputCents, netCents: outputCents - inputCents - settled };
}
export function trialBalance(state: SimState, system: SimSystemId) {
  const map = new Map<string, { account: string; debitCents: number; creditCents: number }>();
  for (const d of state.docs.filter((x) => x.system === system))
    for (const l of d.lines) {
      const row = map.get(l.account) ?? { account: l.account, debitCents: 0, creditCents: 0 };
      row.debitCents += l.debitCents; row.creditCents += l.creditCents; map.set(l.account, row);
    }
  const rows = [...map.values()].sort((a, b) => a.account.localeCompare(b.account));
  return { rows, debitCents: rows.reduce((s, r) => s + r.debitCents, 0), creditCents: rows.reduce((s, r) => s + r.creditCents, 0) };
}
export function aging(state: SimState, system: SimSystemId, asOf: string) {
  const bucket = (due?: string) => {
    if (!due) return "current";
    const days = Math.floor((Date.parse(asOf) - Date.parse(due)) / 86400000);
    return days <= 0 ? "current" : days <= 30 ? "1-30" : days <= 60 ? "31-60" : "60+";
  };
  const out: Record<string, { apCents: number; arCents: number }> = {};
  // FIFO-allocate settlements (dated <= asOf) to oldest invoices per party;
  // only invoices dated <= asOf count, at remaining open amount (IR-04).
  for (const [invKind, payKind, key] of [["vendor-invoice", "payment-out", "apCents"], ["customer-invoice", "payment-in", "arCents"]] as const) {
    const invoices = state.docs.filter((d) => d.system === system && d.kind === invKind && d.date <= asOf)
      .sort((a, b) => a.date.localeCompare(b.date));
    const paidByParty = new Map<string, number>();
    for (const d of state.docs.filter((x) => x.system === system && x.kind === payKind && x.date <= asOf))
      paidByParty.set(d.party.toLowerCase(), (paidByParty.get(d.party.toLowerCase()) ?? 0) + d.grossCents);
    for (const inv of invoices) {
      const party = inv.party.toLowerCase();
      const allocated = Math.min(paidByParty.get(party) ?? 0, inv.grossCents);
      paidByParty.set(party, (paidByParty.get(party) ?? 0) - allocated);
      const remaining = inv.grossCents - allocated;
      if (remaining <= 0) continue;
      const b = bucket(inv.dueDate); out[b] ??= { apCents: 0, arCents: 0 };
      out[b][key] += remaining;
    }
  }
  return out;
}
/** Guided exercise per system: vendor invoice → pay it → customer invoice → collect → close. */
export function guidedProgress(state: SimState, system: SimSystemId) {
  const has = (k: SimKind) => state.docs.some((d) => d.system === system && d.kind === k);
  const steps = [
    { key: "vendor-invoice", en: "Post a vendor/supplier invoice with VAT", ar: "رحّل فاتورة مورد مع الضريبة", done: has("vendor-invoice") },
    { key: "payment-out", en: "Pay / settle that supplier", ar: "ادفع/سوِّ ذلك المورد", done: has("payment-out") },
    { key: "customer-invoice", en: "Post a customer invoice with VAT", ar: "رحّل فاتورة عميل مع الضريبة", done: has("customer-invoice") },
    { key: "payment-in", en: "Collect / apply the customer payment", ar: "حصّل/طبّق دفعة العميل", done: has("payment-in") },
    { key: "bank-rec", en: "Reconcile the bank statement", ar: "سوِّ كشف البنك", done: has("bank-rec") },
    { key: "period-close", en: "Close the period (then try posting into it)", ar: "أغلق الفترة (ثم جرّب الترحيل فيها)", done: has("period-close") },
  ];
  return { steps, done: steps.filter((s) => s.done).length, total: steps.length };
}
