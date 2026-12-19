import { practiceChecks } from "@/lib/sap-practice";
import { useState } from "react";
import { useLang } from "@/i18n/LanguageProvider";
import type { CountryPackMeta } from "@/data/country-pack-meta";
import { settings, type SapState } from "@/lib/sap-posting";

const instructions: Record<string, [string, string]> = {
  ME21N: [
    "اختر مورداً وأدخل المادة والكمية والسعر. احفظ رقم البند للاستلام في MIGO. لا ينشأ قيد بعد.",
    "Choose a vendor, material, units and price. Save the PO item for MIGO. No FI entry yet.",
  ],
  MIGO: [
    "طابق البند مع إذن التسليم. استلم الكمية الفعلية وتحقق من 1200 مقابل 2015 ثم افتح MIRO.",
    "Match the PO to the delivery note. Receive actual units, verify 1200 against 2015, then open MIRO.",
  ],
  MIRO: [
    "أدخل مرجع الفاتورة وإجماليها. طابق المستلم مع كمية الفاتورة، وراجع فرق السعر والحجب قبل السداد في F-53.",
    "Enter supplier reference and gross. Match units to receipts and review price variance and blocks before F-53.",
  ],
  FB50: [
    "سجّل استحقاق إيجار بمدين 6020 ودائن 2020. أدخل مركز تكلفة وطابق الجانبين ثم حاكِ القيد.",
    "Accrue rent with Dr 6020 and Cr 2020. Assign a cost center, balance and simulate.",
  ],
  FB60: [
    "سجّل إيجار 1000 في 6020 مع مركز تكلفة. أدخل الإجمالي شاملاً الضريبة، وتحقق من 1150 و2010 في المحاكاة.",
    "Enter 1,000 rent on 6020 with cost center. Enter gross including VAT and verify 1150 and 2010 in simulation.",
  ],
  FB70: [
    "أدخل صافي إيراد الخدمة على 4010. طابق الإجمالي مع ذمة العميل 1100 ثم راجعه في FBL5N.",
    "Enter service revenue on 4010. Match gross to customer 1100 and review FBL5N.",
  ],
  "F-28": [
    "حدّد العميل والفواتير. أدخل المقبوض حتى يصبح الفرق صفراً ثم تحقق من التسوية في FBL5N.",
    "Choose customer invoices and enter the receipt until unassigned is zero. Verify clearing in FBL5N.",
  ],
  "F-53": [
    "حدّد المورد والفواتير المستحقة غير المحجوبة. طابق التحويل ثم راجع المقاصة في FBL1N.",
    "Select unblocked vendor invoices. Match the bank transfer and verify clearing in FBL1N.",
  ],
  VA01: [
    "اختر عميلاً ومادة متاحة وسعر البيع. احفظ رقم الطلب للتسليم في VL01N.",
    "Select a customer, stocked material and sales price. Save the order for VL01N.",
  ],
  VL01N: [
    "اختر الطلب، وطابق الكمية المجهزة مع المسلّمة. راجع تكلفة المبيعات ثم انتقل إلى VF01.",
    "Select the order and match picked to delivery units. Review COGS then bill in VF01.",
  ],
  VF01: [
    "اختر تسليماً غير مفوتر. راجع الكمية والإيراد والضريبة قبل ترحيل الذمة والتحصيل في F-28.",
    "Choose an unbilled delivery. Check units, revenue and tax before posting AR and collecting in F-28.",
  ],
  FS10N: [
    "اختر 2015 والسنة. راجع رصيد كل شهر وافتح المستندات لتفسير الرصيد المتبقي.",
    "Choose 2015 and fiscal year. Drill into monthly documents to explain any residual.",
  ],
  "F.01": [
    "حدّد الفترة، ثم طابق الأصول مع الالتزامات وحقوق الملكية بعد إضافة نتيجة الفترة.",
    "Choose dates and reconcile assets to liabilities and equity including period earnings.",
  ],
  FBL1N: [
    "اختر المورد وتاريخ التقرير. قارن المفتوح بالمقاصّ وافتح رقم الفاتورة.",
    "Filter by vendor and key date. Compare open and cleared items, then open the invoice.",
  ],
  FBL5N: [
    "اختر العميل وتاريخ التقرير. تتبّع التحصيل من رقم مستند المقاصة.",
    "Choose customer and key date. Trace the receipt using its clearing number.",
  ],
};
export function Guide({
  state,
  tcode,
  packs,
  switchCountry,
}: {
  state: SapState;
  tcode: string;
  packs: CountryPackMeta[];
  switchCountry: (code: string) => void;
}) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const cfg = settings(state);
  const checks = practiceChecks(state);
  const [guided, setGuided] = useState(() => sessionStorage.getItem("sap-mode") !== "free");
  return (
    <section className="mb-4 space-y-2 text-sm">
      <div className="flex items-center flex-wrap gap-3">
        <select
          aria-label="Country pack"
          className="bg-white border rounded px-2 py-1"
          value={cfg.country}
          onChange={(e) => switchCountry(e.target.value)}
        >
          {packs.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name[lang]} · {p.currency.code}
            </option>
          ))}
        </select>
        <span>
          {cfg.vatInForce
            ? "VAT " + cfg.vatRatePercent + "%"
            : ar
              ? "دون ضريبة قيمة مضافة"
              : "No VAT in force"}
        </span>
        {instructions[tcode] && (
          <div className="ms-auto flex border rounded overflow-hidden">
            {[true, false].map((g) => (
              <button
                key={String(g)}
                aria-pressed={g === guided}
                className={g === guided ? "px-3 py-1 bg-teal-800 text-white" : "px-3 py-1 bg-white"}
                onClick={() => {
                  setGuided(g);
                  sessionStorage.setItem("sap-mode", g ? "guided" : "free");
                }}
              >
                {g ? (ar ? "تدريب موجّه" : "Guided") : ar ? "تدريب حر" : "Free practice"}
              </button>
            ))}
          </div>
        )}
      </div>
      {guided && instructions[tcode] && (
        <p className="bg-teal-50 border-s-4 border-teal-700 px-3 py-2">
          {tcode === "FB60"
            ? ar
              ? `سجّل إيجار 1000 ${cfg.currency} في 6020 مع مركز تكلفة لدى مورد من دولة المحاكاة. أدخل الإجمالي شاملاً ضريبة القيمة المضافة ${cfg.vatRatePercent}%، وتحقق من 1150 و2010 في المحاكاة.`
              : `Enter 1,000 ${cfg.currency} rent on 6020 with a cost center from a vendor in the simulation country. Enter gross including ${cfg.vatRatePercent}% VAT and verify 1150 and 2010 in simulation.`
            : instructions[tcode][ar ? 0 : 1]}
        </p>
      )}
      {guided && instructions[tcode] && (
        <details>
          <summary className="cursor-pointer">
            {ar ? "تمارين الدفتر الحالي" : "Current ledger exercises"} ·{" "}
            {checks.filter((c) => c.done).length}/{checks.length}
          </summary>
          <ul dir="ltr" className="my-2 grid gap-2 sm:grid-cols-2">
            {checks.map((c) => (
              <li key={c.task} className={c.done ? "text-teal-800 font-semibold" : ""}>
                {c.done ? "✓" : "○"} {c.task}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
