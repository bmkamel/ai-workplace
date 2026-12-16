/**
 * Oman country pack — Gulf batch. Educational summary with official sources
 * and a review date, not tax advice. Separate file per country.
 */
import type { CountryPack } from "../country-packs";

export const OMAN_PACK: CountryPack = {
  code: "OM",
  aliases: ["OM", "OMN", "Oman", "عمان", "عُمان", "سلطنة عمان", "سلطنة عُمان"],
  name: { ar: "سلطنة عُمان", en: "Sultanate of Oman" },
  currency: { code: "OMR", symbol: "ر.ع" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Oman Tax Authority", url: "https://tms.taxoman.gov.om" },
    { label: "Social Protection Fund (SPF)", url: "https://www.spf.gov.om" },
    { label: "Oman Ministry of Labour", url: "https://www.mol.gov.om" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ قوائم مالية وفق IFRS، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "No single mandatory COA; IFRS financial statements. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لـ VAT وضريبة الدخل وضريبة الاستقطاع واشتراكات صندوق الحماية الاجتماعية ومخصص مكافأة نهاية الخدمة.", en: "Separate accounts for VAT, income tax, withholding tax, Social Protection Fund contributions and the end-of-service provision." },
    { ar: "الريال العُماني بثلاث خانات عشرية (بيسة)؛ تقريب القيود والرواتب لثلاث خانات لا خانتين.", en: "OMR has three decimal places (baisa); round journals and payroll to three decimals, not two." },
  ],
  simulation: {
    vatRatePercent: 5,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 15,
    corporateTaxNote: { ar: "15% قياسية، و3% للمنشآت الصغيرة المؤهلة بشروط رأس المال والدخل وعدد العمال", en: "15% standard; 3% for qualifying small establishments under capital, income and headcount conditions" },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 5% منذ أبريل 2021 على معظم السلع والخدمات، مع نسبة صفر وإعفاءات لقطاعات محددة.", en: "Standard rate 5% since April 2021 on most goods/services, with zero-rating and exemptions for specific sectors." },
        { ar: "التسجيل إلزامي عند بلوغ التوريدات 38,500 ر.ع خلال 12 شهراً، واختياري من 19,250 ر.ع.", en: "Mandatory registration at OMR 38,500 of supplies in 12 months; voluntary from OMR 19,250." },
        { ar: "الإقرار ربع سنوي عبر بوابة جهاز الضرائب، والسداد خلال 30 يوماً من نهاية الفترة الضريبية.", en: "Quarterly returns via the Tax Authority portal, payable within 30 days of the tax period end." },
        { ar: "آلية الاحتساب العكسي على الخدمات المستوردة من موردين خارج عُمان للمنشآت المسجلة.", en: "Reverse charge applies to imported services from suppliers outside Oman for registered businesses." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة دخل الشركات", en: "Corporate Income Tax" },
      points: [
        { ar: "ضريبة دخل 15% على الدخل الخاضع للشركات العُمانية وفروع الشركات الأجنبية، و3% للمنشآت الصغيرة المؤهلة بشروطها.", en: "Income tax at 15% on taxable income of Omani companies and foreign branches; 3% for qualifying small establishments under their conditions." },
        { ar: "ضريبة استقطاع 10% على مدفوعات محددة لغير مقيمين (إتاوات ورسوم إدارة وخدمات وبحث وتطوير).", en: "Withholding tax at 10% on specified payments to non-residents (royalties, management and service fees, R&D)." },
        { ar: "الإقرار السنوي خلال 4 أشهر من نهاية السنة المالية، مع قوائم مالية مدققة للمنشآت الخاضعة لحدود التدقيق.", en: "Annual return within 4 months of financial year-end, with audited statements where audit thresholds apply." },
        { ar: "ضريبة دخل أفراد مُقرة بمرسوم سلطاني 56/2025 تسري من 2028 بنسبة 5% فوق دخل سنوي 42,000 ر.ع؛ لا خصم من الرواتب قبل سريانها.", en: "Personal income tax enacted by Royal Decree 56/2025 applies from 2028 at 5% above OMR 42,000 annual income; no salary withholding before it takes effect." },
      ],
    },
    {
      id: "payroll-spf",
      title: { ar: "الرواتب والحماية الاجتماعية ونهاية الخدمة", en: "Payroll, Social Protection & End of Service" },
      points: [
        { ar: "صندوق الحماية الاجتماعية (مرسوم 52/2023) للعُمانيين: صاحب العمل نحو 14.5% والموظف 8% من الأجر الخاضع بفروع وسقوف مرحلية؛ تحقق من جدول الصندوق الساري.", en: "Social Protection Fund (Decree 52/2023) for Omanis: employer about 14.5% and employee 8% of contributory wage with phased branches and ceilings; check the Fund's current table." },
        { ar: "لغير العُمانيين اشتراكات محدودة على صاحب العمل (أمومة وإجازات) وانتقال تدريجي لنظام ادخار لنهاية الخدمة.", en: "Limited employer contributions for non-Omanis (maternity and leave branches), with a phased move to an end-of-service savings scheme." },
        { ar: "مكافأة نهاية الخدمة لمن لا يشمله نظام الحماية: أجر أساسي شهر عن كل سنة خدمة على الأقل، تناسبياً عن أجزاء السنة (قانون العمل 53/2023).", en: "End-of-service gratuity for workers outside social protection: at least one month's basic wage per year of service, pro-rated for part years (Labour Law 53/2023)." },
        { ar: "إجازة سنوية 30 يوماً بعد 6 أشهر، ونظام حماية الأجور يلزم التحويل البنكي في موعده.", en: "30 days annual leave after 6 months, with Wage Protection System bank transfers on the due date." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "ربع سنوي", en: "Quarterly" }, note: { ar: "خلال 30 يوماً من نهاية الفترة", en: "Within 30 days of period end" } },
    { item: { ar: "إقرار ضريبة الدخل", en: "Income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 4 أشهر من نهاية السنة المالية", en: "Within 4 months of year-end" } },
    { item: { ar: "اشتراكات الحماية الاجتماعية", en: "Social protection contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "سداد شهري وفق جدول الصندوق (بحلول منتصف الشهر التالي)", en: "Monthly per the Fund schedule (by mid following month)" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & WPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي في موعد الاستحقاق", en: "Bank transfer on the due date" } },
  ],
};
