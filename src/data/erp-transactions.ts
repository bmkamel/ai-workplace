/**
 * BMK — ERP transaction-code catalog (Phase 7 realism)
 *
 * Canonical map of the SAP/Oracle/Dynamics/QuickBooks operational codes the
 * simulator implements. Each entry drives:
 *   1. The command palette (`Ctrl+K → transaction code`) inside /workspace.
 *   2. The visible header of every ERP screen (title + tcode chip).
 *   3. Deep-links from academy content and interview scoring rubrics.
 *
 * Adding a new screen? Insert here first, then create the matching route
 * under src/routes/_authenticated/erp.<slug>.tsx. Any code posting to the
 * ledger must call postJournal(...) — never insert into journal_lines
 * directly from a screen (see 07-extension-guide.md).
 */

export type ErpSystem = "sap" | "oracle" | "dynamics" | "quickbooks" | "netsuite" | "odoo" | "workday" | "sage";
export type ErpModule =
  | "gl"
  | "ap"
  | "ar"
  | "mm"
  | "sd"
  | "fa"
  | "hcm"
  | "tr"
  | "co"
  | "pm";

export interface ErpTxn {
  code: string;
  system: ErpSystem;
  module: ErpModule;
  title: { ar: string; en: string };
  purpose: { ar: string; en: string };
  route: string; // in-platform route
  postsJournal: boolean;
}

export const erpTransactions: ErpTxn[] = [
  // SAP FI/CO
  { code: "FB50", system: "sap", module: "gl", route: "/erp/gl/journal-entry", postsJournal: true,
    title: { ar: "إدخال قيد يومية عام", en: "Enter G/L Journal Entry" },
    purpose: { ar: "قيد يدوي متعدد الأطراف على الحسابات الأستاذية.", en: "Multi-line manual journal against G/L accounts." } },
  { code: "FB60", system: "sap", module: "ap", route: "/erp/ap/invoice", postsJournal: true,
    title: { ar: "إثبات فاتورة مورد", en: "Enter Vendor Invoice" },
    purpose: { ar: "تسجيل فاتورة مورد وترحيلها للأستاذ.", en: "Post a vendor invoice and update AP subledger." } },
  { code: "F-53", system: "sap", module: "ap", route: "/erp/ap/payment", postsJournal: true,
    title: { ar: "دفعة مورد يدوية", en: "Post Outgoing Payment" },
    purpose: { ar: "تسوية فاتورة مورد وإصدار دفعة نقدية/بنكية.", en: "Clear vendor invoice and record cash/bank payment." } },
  { code: "XK01", system: "sap", module: "ap", route: "/erp/master/vendor", postsJournal: false,
    title: { ar: "إنشاء بيانات مورد", en: "Create Vendor Master" },
    purpose: { ar: "بيانات عامة + شركة + مشتريات.", en: "General + company code + purchasing data." } },
  { code: "ME21N", system: "sap", module: "mm", route: "/erp/mm/purchase-order", postsJournal: false,
    title: { ar: "إنشاء أمر شراء", en: "Create Purchase Order" },
    purpose: { ar: "أمر شراء يرتبط بالإيصال ثم بالفاتورة (3-way match).", en: "PO for 3-way match with GR and invoice." } },
  { code: "MIGO", system: "sap", module: "mm", route: "/erp/mm/goods-receipt", postsJournal: true,
    title: { ar: "استلام بضاعة", en: "Goods Receipt" },
    purpose: { ar: "استلام مقابل أمر شراء ← DR مخزون / CR GR-IR.", en: "Receive against PO — DR inventory / CR GR-IR clearing." } },
  { code: "MIRO", system: "sap", module: "mm", route: "/erp/mm/invoice-verify", postsJournal: true,
    title: { ar: "التحقق من فاتورة الشراء", en: "Invoice Verification" },
    purpose: { ar: "تسوية GR-IR وفتح ذمة الدائن.", en: "Clear GR-IR and open vendor payable." } },
  { code: "VA01", system: "sap", module: "sd", route: "/erp/sd/sales-order", postsJournal: false,
    title: { ar: "إنشاء أمر بيع", en: "Create Sales Order" },
    purpose: { ar: "التزام تجاه العميل يمهد للشحن والفوترة.", en: "Commit to customer, feeds delivery and billing." } },
  { code: "VF01", system: "sap", module: "sd", route: "/erp/sd/billing", postsJournal: true,
    title: { ar: "إصدار فاتورة عميل", en: "Create Customer Invoice" },
    purpose: { ar: "DR ذمم / CR إيرادات + ضريبة القيمة المضافة.", en: "DR AR / CR revenue + VAT." } },
  { code: "F-28", system: "sap", module: "ar", route: "/erp/ar/collection", postsJournal: true,
    title: { ar: "تحصيل من عميل", en: "Post Incoming Payment" },
    purpose: { ar: "تسوية فاتورة العميل ضد النقدية/البنك.", en: "Clear customer invoice against cash/bank." } },
  { code: "AS01", system: "sap", module: "fa", route: "/erp/fa/asset-master", postsJournal: false,
    title: { ar: "إنشاء أصل ثابت", en: "Create Fixed Asset" },
    purpose: { ar: "بيانات الأصل وفئة الإهلاك.", en: "Asset master with depreciation class." } },
  { code: "AFAB", system: "sap", module: "fa", route: "/erp/fa/depreciation-run", postsJournal: true,
    title: { ar: "تشغيل الإهلاك الشهري", en: "Depreciation Run" },
    purpose: { ar: "قيد الإهلاك لكل الأصول الفعالة في الفترة.", en: "Batch depreciation posting for active assets." } },

  // Oracle Fusion equivalents (subset)
  { code: "GL/JE", system: "oracle", module: "gl", route: "/erp/oracle/journals", postsJournal: true,
    title: { ar: "إدخال قيد Fusion", en: "Fusion Journal Entry" },
    purpose: { ar: "بديل Oracle لـ FB50.", en: "Oracle equivalent of FB50." } },
  { code: "AP/INV", system: "oracle", module: "ap", route: "/erp/oracle/invoices", postsJournal: true,
    title: { ar: "فاتورة مورد Fusion", en: "Fusion Payables Invoice" },
    purpose: { ar: "إدخال فاتورة وترحيلها.", en: "Enter and validate payables invoice." } },

  // QuickBooks
  { code: "QB-BILL", system: "quickbooks", module: "ap", route: "/erp/qb/bill", postsJournal: true,
    title: { ar: "إدخال فاتورة مورد", en: "Enter Bill" },
    purpose: { ar: "بديل مبسط لفاتورة المورد.", en: "Small-business equivalent of vendor invoice." } },
  { code: "QB-INV", system: "quickbooks", module: "ar", route: "/erp/qb/invoice", postsJournal: true,
    title: { ar: "إصدار فاتورة عميل", en: "Create Invoice" },
    purpose: { ar: "فوترة العميل وترحيل ذمة مدينة.", en: "Bill customer and post AR." } },

  // Dynamics 365 Finance
  { code: "AP-INV-D365", system: "dynamics", module: "ap", route: "/erp/d365/invoice", postsJournal: true,
    title: { ar: "دفتر يومية فواتير المورد", en: "Vendor Invoice Journal" },
    purpose: { ar: "دفتر يومية جماعي للفواتير.", en: "Batch invoice journal." } },
];

export function txnsBySystem(system: ErpSystem): ErpTxn[] {
  return erpTransactions.filter((t) => t.system === system);
}

export function findTxn(code: string): ErpTxn | undefined {
  return erpTransactions.find((t) => t.code.toLowerCase() === code.toLowerCase());
}
