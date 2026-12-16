/**
 * Bahrain country pack — Gulf batch. Educational summary with official
 * sources and a review date, not tax advice. Separate file per country.
 */
import type { CountryPack } from "../country-packs";

export const BAHRAIN_PACK: CountryPack = {
  code: "BH",
  aliases: ["BH", "BHR", "Bahrain", "البحرين", "مملكة البحرين"],
  name: { ar: "مملكة البحرين", en: "Kingdom of Bahrain" },
  currency: { code: "BHD", symbol: "د.ب" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "National Bureau for Revenue (NBR)", url: "https://www.nbr.gov.bh" },
    { label: "Social Insurance Organisation (SIO)", url: "https://www.sio.gov.bh" },
    { label: "Labour Market Regulatory Authority (LMRA)", url: "https://lmra.gov.bh" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ قوائم مالية وفق IFRS، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "No single mandatory COA; IFRS financial statements. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لـ VAT واشتراكات SIO ومساهمات نهاية خدمة الوافدين المدفوعة شهرياً لـ SIO بدل مخصص داخلي فقط.", en: "Separate accounts for VAT, SIO contributions and expatriate end-of-service contributions paid monthly to SIO rather than only an internal provision." },
    { ar: "الدينار البحريني بثلاث خانات عشرية (فلس)؛ تقريب القيود والرواتب لثلاث خانات لا خانتين.", en: "BHD has three decimal places (fils); round journals and payroll to three decimals, not two." },
  ],
  simulation: {
    vatRatePercent: 10,
    vatInForce: true,
    inputVatAccount: "1150",
    outputVatAccount: "2050",
    corporateTaxRatePercent: 0,
    corporateTaxNote: { ar: "لا ضريبة شركات عامة؛ 46% على شركات النفط والغاز وDMTT بنسبة 15% على المجموعات الكبيرة من 2025", en: "No general corporate tax; 46% for oil and gas companies and a 15% DMTT for large groups from 2025" },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 10% منذ يناير 2022 (كانت 5%) على معظم السلع والخدمات، مع نسبة صفر وإعفاءات لقطاعات محددة.", en: "Standard rate 10% since January 2022 (previously 5%) on most goods/services, with zero-rating and exemptions for specific sectors." },
        { ar: "التسجيل إلزامي عند تجاوز التوريدات الخاضعة 37,500 د.ب سنوياً، واختياري من 18,750 د.ب.", en: "Mandatory registration above BHD 37,500 annual taxable supplies; voluntary from BHD 18,750." },
        { ar: "الإقرار ربع سنوي غالباً وشهري للمنشآت الكبيرة عبر بوابة NBR، والسداد بنهاية الشهر التالي للفترة.", en: "Returns usually quarterly, monthly for large businesses via the NBR portal, payable by the end of the month after the period." },
        { ar: "فاتورة ضريبية برقم التسجيل الضريبي وحفظ السجلات وفق متطلبات NBR.", en: "Tax invoices with the VAT registration number and records retained per NBR requirements." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة الشركات", en: "Corporate Tax" },
      points: [
        { ar: "لا ضريبة دخل شركات عامة ولا ضريبة دخل أفراد حتى تاريخ المراجعة؛ في المحاكاة نسبة ضريبة الشركات العامة 0%.", en: "No general corporate income tax and no personal income tax as of the review date; the general corporate rate in simulation is 0%." },
        { ar: "شركات استكشاف وإنتاج وتكرير النفط والغاز تخضع لضريبة 46% على الدخل الخاضع.", en: "Oil and gas exploration, production and refining companies are taxed at 46% on taxable income." },
        { ar: "ضريبة حد أدنى محلية DMTT بنسبة 15% من 2025 على مجموعات متعددة الجنسيات بإيرادات موحدة 750 مليون يورو فأكثر، بإقرارات ودفعات مرحلية لدى NBR.", en: "A 15% domestic minimum top-up tax (DMTT) applies from 2025 to multinational groups with EUR 750m+ consolidated revenue, with NBR filings and advance payments." },
        { ar: "أُعلن عن توجه لضريبة شركات عامة مستقبلية؛ لا تُطبق في المحاكاة حتى صدور قانون سارٍ.", en: "A future general corporate tax has been signalled; it is not applied in simulation until enacted and in force." },
      ],
    },
    {
      id: "payroll-sio",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, SIO & End of Service" },
      points: [
        { ar: "تأمينات SIO للبحرينيين: صاحب العمل 18% في 2026 ترتفع تدريجياً إلى 20% في 2028 والموظف 8%؛ للوافدين صاحب العمل 3% والموظف 1%.", en: "SIO for Bahrainis: employer 18% in 2026 rising to 20% by 2028 and employee 8%; for expatriates employer 3% and employee 1%." },
        { ar: "نهاية خدمة الوافدين تُدفع شهرياً إلى SIO منذ مارس 2024: 4.2% من الأجر لأول 3 سنوات و8.4% بعدها، بدل تراكمها كاملة عند الانتهاء.", en: "Expatriate end-of-service is paid monthly to SIO since March 2024: 4.2% of wage for the first 3 years and 8.4% thereafter, instead of accruing in full at exit." },
        { ar: "أصل الاستحقاق: نصف شهر عن كل سنة من أول 3 سنوات وشهر عن كل سنة بعدها، تناسبياً عن أجزاء السنة.", en: "Underlying entitlement: half a month per year for the first 3 years and one month per year thereafter, pro-rated for part years." },
        { ar: "إجازة سنوية 30 يوماً، وساعات عمل 8 يومياً / 48 أسبوعياً، ونظام حماية أجور LMRA يلزم التحويل البنكي.", en: "30 days annual leave, 8h/day and 48h/week, with LMRA Wage Protection System bank transfers." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "ربع سنوي غالباً، شهري للكبار", en: "Usually quarterly, monthly for large" }, note: { ar: "بنهاية الشهر التالي للفترة", en: "By end of month after period" } },
    { item: { ar: "اشتراكات SIO ونهاية خدمة الوافدين", en: "SIO & expatriate end-of-service contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول منتصف الشهر التالي (يوم 15)", en: "By the 15th of the following month" } },
    { item: { ar: "DMTT للمجموعات الكبيرة", en: "DMTT for large groups" }, cadence: { ar: "دفعات مرحلية وإقرار سنوي", en: "Advance payments and annual return" }, note: { ar: "للمجموعات ضمن النطاق فقط لدى NBR", en: "In-scope groups only, with the NBR" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & WPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي في موعد الاستحقاق", en: "Bank transfer on the due date" } },
  ],
};
