import { useLang } from "@/i18n/LanguageProvider";

/** Non-affiliation notice shown wherever ERP product names are used. */
export function ErpTrademarkNotice({ className = "", showDepth = false }: { className?: string; showDepth?: boolean }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className={`text-xs leading-relaxed text-cream/60 ${className}`} data-testid="erp-trademark-notice">
      {showDepth && (
        <p className="mb-1.5 text-cream/75">
          {ar
            ? "عمق المحاكيات: محاكي SAP هو الأعمق (موردون، عملاء، أمر شراء، استلام بضاعة، فاتورة مورد، فاتورة عميل). بقية المحاكيات تركّز على دورة الفاتورة والترحيل."
            : "Simulator depth: the SAP-style simulator is the deepest (vendors, customers, purchase order, goods receipt, vendor invoice, customer invoice). The others focus on the invoice cycle and posting."}
        </p>
      )}
      <p>
        {ar
          ? "SAP وOracle وNetSuite وOdoo وMicrosoft Dynamics 365 وWorkday وQuickBooks وSage علامات تجارية لأصحابها. محاكيات BMK تدريبية تعليمية وليست برامج هذه الشركات، وBMK غير تابعة لها وغير معتمدة منها."
          : "SAP, Oracle, NetSuite, Odoo, Microsoft Dynamics 365, Workday, QuickBooks and Sage are trademarks of their respective owners. BMK simulators are educational training simulations, not the vendors' software, and BMK is not affiliated with or endorsed by them."}
      </p>
    </div>
  );
}
