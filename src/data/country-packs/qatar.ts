/**
 * Qatar country pack — Gulf batch. Educational summary with official sources
 * and a review date, not tax advice. Separate file per country.
 */
import type { CountryPack } from "../country-packs";

export const QATAR_PACK: CountryPack = {
  code: "QA",
  aliases: ["QA", "QAT", "Qatar", "قطر", "دولة قطر"],
  name: { ar: "دولة قطر", en: "State of Qatar" },
  currency: { code: "QAR", symbol: "ر.ق" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Qatar General Tax Authority (GTA) — Dhareeba", url: "https://gta.gov.qa" },
    { label: "General Retirement and Social Insurance Authority (GRSIA)", url: "https://www.grsia.gov.qa" },
    { label: "Qatar Ministry of Labour", url: "https://www.mol.gov.qa" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ قوائم مالية وفق IFRS، والمنصة تستخدم دليلها النموذجي (ذمم 1100 / دائنون 2010) دون حسابات VAT لأن لا ضريبة قيمة مضافة مطبقة.", en: "No single mandatory COA; IFRS financial statements. BMK uses its model chart (receivables 1100 / payables 2010) with no VAT accounts, as VAT is not in force." },
    { ar: "حسابات مستقلة لضريبة الدخل على حصة الملكية الأجنبية وضريبة الاستقطاع واشتراكات GRSIA ومخصص مكافأة نهاية الخدمة.", en: "Separate accounts for income tax on the foreign-ownership share, withholding tax, GRSIA contributions and the end-of-service gratuity provision." },
    { ar: "ضريبة انتقائية على سلع محددة (تبغ ومشروبات طاقة وغازية) تُحاسَب منفصلة عن مبيعات التشغيل العادية.", en: "Excise tax on specified goods (tobacco, energy and carbonated drinks) is accounted for separately from ordinary operating sales." },
  ],
  simulation: {
    vatRatePercent: 0,
    vatInForce: false,
    inputVatAccount: null,
    outputVatAccount: null,
    corporateTaxRatePercent: 10,
    corporateTaxNote: { ar: "10% على حصة الملكية الأجنبية من الأرباح الخاضعة؛ الشركات المملوكة قطرياً/خليجياً معفاة", en: "10% on the foreign-ownership share of taxable profit; Qatari/GCC-owned companies are exempt" },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "لا ضريبة قيمة مضافة مطبقة في قطر حتى تاريخ المراجعة؛ لا تسجيل ولا إقرار VAT، والفواتير دون ضريبة مضافة.", en: "No VAT in force in Qatar as of the review date; no VAT registration or return, and invoices carry no added tax." },
        { ar: "في المحاكاة: نسبة الضريبة على الفاتورة 0% ولا تُرحَّل مبالغ لحسابي VAT مدخلات 1150 / مخرجات 2050.", en: "In simulation: invoice tax rate is 0% and nothing posts to input VAT 1150 / output VAT 2050." },
        { ar: "توجد ضريبة انتقائية على سلع محددة، وهي ليست VAT ولا تُحتسب على فواتير الخدمات المهنية العادية.", en: "An excise tax applies to specified goods; it is not VAT and is not charged on ordinary professional-service invoices." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة دخل الشركات", en: "Corporate Income Tax" },
      points: [
        { ar: "ضريبة دخل 10% على الأرباح الخاضعة بقدر حصة الملكية الأجنبية؛ الشركات المملوكة كلياً لقطريين/خليجيين معفاة، ونسب خاصة لأنشطة النفط والغاز.", en: "Income tax at 10% on taxable profit to the extent of foreign ownership; wholly Qatari/GCC-owned companies are exempt, with special rates for oil and gas activities." },
        { ar: "ضريبة استقطاع 5% على مدفوعات لغير مقيمين عن خدمات وفوائد وإتاوات بشروط قانون ضريبة الدخل 24/2018.", en: "Withholding tax at 5% on payments to non-residents for services, interest and royalties under Income Tax Law 24/2018 conditions." },
        { ar: "ضريبة حد أدنى تكميلية 15% من 2025 على مجموعات متعددة الجنسيات بإيرادات موحدة 750 مليون يورو فأكثر.", en: "A 15% minimum top-up tax applies from 2025 to multinational groups with EUR 750m+ consolidated revenue." },
        { ar: "الإقرار السنوي عبر منصة ضريبة Dhareeba خلال 4 أشهر من نهاية السنة المالية.", en: "Annual return via the Dhareeba portal within 4 months of financial year-end." },
      ],
    },
    {
      id: "payroll-grsia",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, GRSIA & End of Service" },
      points: [
        { ar: "لا ضريبة دخل على رواتب الأفراد، قطريين ووافدين؛ نظام حماية الأجور WPS يلزم التحويل البنكي في موعده.", en: "No personal income tax on salaries for Qataris or expatriates; the Wage Protection System (WPS) requires timely bank transfers." },
        { ar: "تأمينات GRSIA للقطريين (قانون 1/2022): صاحب العمل 14% والموظف 7% من الأجر الخاضع بسقف 100,000 ر.ق شهرياً؛ الوافدون خارج النظام.", en: "GRSIA for Qataris (Law 1/2022): employer 14% and employee 7% of contributory wage capped at QAR 100,000/month; expatriates are outside the scheme." },
        { ar: "مكافأة نهاية الخدمة: لا تقل عن أجر أساسي 3 أسابيع عن كل سنة خدمة بعد إتمام سنة، وتُحسب تناسبياً عن أجزاء السنة.", en: "End-of-service gratuity: at least three weeks' basic wage per year of service after one year, pro-rated for part years." },
        { ar: "إجازة سنوية 3 أسابيع ترتفع إلى 4 بعد 5 سنوات، وساعات عمل 8 يومياً / 48 أسبوعياً، وتأمين صحي إلزامي على صاحب العمل.", en: "Annual leave of 3 weeks rising to 4 after 5 years, 8h/day and 48h/week, and mandatory employer-provided health insurance." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار ضريبة الدخل", en: "Income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 4 أشهر من نهاية السنة المالية عبر Dhareeba", en: "Within 4 months of year-end via Dhareeba" } },
    { item: { ar: "ضريبة الاستقطاع", en: "Withholding tax" }, cadence: { ar: "شهري عند وجود مدفوعات خاضعة", en: "Monthly when taxable payments arise" }, note: { ar: "توريد وإقرار وفق مواعيد GTA", en: "Remit and report per GTA deadlines" } },
    { item: { ar: "اشتراكات GRSIA", en: "GRSIA contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "للقطريين فقط؛ سداد مبكر من الشهر التالي", en: "Qataris only; paid early in the following month" } },
    { item: { ar: "رواتب WPS", en: "WPS payroll" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي في موعد الاستحقاق؛ لا إقرار VAT", en: "Bank transfer on due date; no VAT return" } },
  ],
};
