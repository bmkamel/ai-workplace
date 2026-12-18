/**
 * Kuwait country pack — Gulf batch (after Egypt/Saudi/UAE in Bassem's order:
 * Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada).
 * Educational summary with official sources and a review date, not tax advice.
 * Separate file per country so parallel country batches do not conflict.
 */
import type { CountryPack } from "../country-packs";

export const KUWAIT_PACK: CountryPack = {
  code: "KW",
  aliases: ["KW", "KWT", "Kuwait", "الكويت", "دولة الكويت"],
  name: { ar: "دولة الكويت", en: "State of Kuwait" },
  currency: { code: "KWD", symbol: "د.ك" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Kuwait Ministry of Finance", url: "https://www.mof.gov.kw" },
    { label: "Public Institution for Social Security (PIFSS)", url: "https://www.pifss.gov.kw" },
    { label: "Public Authority of Manpower (PAM)", url: "https://www.manpower.gov.kw" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ قوائم مالية وفق IFRS، والمنصة تستخدم دليلها النموذجي (ذمم 1100 / دائنون 2010) دون حسابات VAT لأن لا ضريبة قيمة مضافة مطبقة.", en: "No single mandatory COA; IFRS financial statements. BMK uses its model chart (receivables 1100 / payables 2010) with no VAT accounts, as VAT is not in force." },
    { ar: "حسابات مستقلة لضريبة دخل الشركات الأجنبية والزكاة ودعم العمالة الوطنية NLST واشتراكات PIFSS ومخصص مكافأة نهاية الخدمة.", en: "Separate accounts for foreign-entity income tax, zakat, NLST, PIFSS contributions and the end-of-service indemnity provision." },
    { ar: "الدينار الكويتي بثلاث خانات عشرية (فلس)؛ تقريب القيود والرواتب لثلاث خانات لا خانتين.", en: "KWD has three decimal places (fils); round journals and payroll to three decimals, not two." },
  ],
  simulation: {
    vatRatePercent: 0,
    vatInForce: false,
    inputVatAccount: null,
    outputVatAccount: null,
    corporateTaxRatePercent: 15,
    corporateTaxNote: { ar: "15% على الكيانات الأجنبية فقط؛ الشركات الكويتية/الخليجية خارج ضريبة الدخل مع زكاة/NLST لشركات المساهمة", en: "15% on foreign entities only; Kuwaiti/GCC-owned companies are outside income tax, with zakat/NLST for shareholding companies" },
    currencyDecimals: 3,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "لا ضريبة قيمة مضافة مطبقة في الكويت حتى تاريخ المراجعة؛ لا تسجيل ولا إقرار VAT، والفواتير دون ضريبة مضافة.", en: "No VAT in force in Kuwait as of the review date; no VAT registration or return, and invoices carry no added tax." },
        { ar: "في المحاكاة: نسبة الضريبة على الفاتورة 0% ولا تُرحَّل مبالغ لحسابي VAT مدخلات 1150 / مخرجات 2050.", en: "In simulation: invoice tax rate is 0% and nothing posts to input VAT 1150 / output VAT 2050." },
        { ar: "الاتفاقية الخليجية الموحدة لـ VAT موقعة لكن التطبيق المحلي لم يبدأ؛ تابع وزارة المالية قبل أي تغيير في النسبة.", en: "The GCC VAT framework is signed but local implementation has not started; check the Ministry of Finance before changing the rate." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة الشركات والزكاة", en: "Corporate Tax & Zakat" },
      points: [
        { ar: "ضريبة دخل 15% على أرباح الكيانات الأجنبية التي تزاول نشاطاً في الكويت (مرسوم 3/1955 المعدل)، ولا تطبق على الشركات المملوكة كلياً لكويتيين/خليجيين.", en: "Income tax at 15% on profits of foreign entities carrying on business in Kuwait (Decree 3/1955 as amended); not applied to wholly Kuwaiti/GCC-owned companies." },
        { ar: "شركات المساهمة الكويتية: زكاة 1% من صافي الربح، ودعم عمالة وطنية NLST بنسبة 2.5% للمدرجة في بورصة الكويت، ومساهمة KFAS بنسبة 1% بشروطها.", en: "Kuwaiti shareholding companies: zakat 1% of net profit, NLST 2.5% for Boursa Kuwait-listed companies, and a 1% KFAS contribution under its conditions." },
        { ar: "ضريبة حد أدنى محلية DMTT بنسبة 15% من 2025 على مجموعات متعددة الجنسيات بإيرادات موحدة 750 مليون يورو فأكثر.", en: "A 15% domestic minimum top-up tax (DMTT) applies from 2025 to multinational groups with EUR 750m+ consolidated revenue." },
        { ar: "لا ضريبة استقطاع عامة؛ يُحتجز 5% من مدفوعات المقاولين لحين تقديم شهادة براءة ذمة ضريبية.", en: "No general withholding tax; 5% is retained from contractor payments until a tax clearance certificate is provided." },
        { ar: "الإقرار الضريبي خلال ثلاثة أشهر ونصف من نهاية السنة المالية (اليوم 15 من الشهر الرابع).", en: "Tax return within three and a half months of financial year-end (by the 15th day of the fourth month)." },
      ],
    },
    {
      id: "payroll-pifss",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, PIFSS & End of Service" },
      points: [
        { ar: "لا ضريبة دخل على رواتب الأفراد، كويتيين ووافدين.", en: "No personal income tax on salaries for Kuwaitis or expatriates." },
        { ar: "تأمينات PIFSS للكويتيين: صاحب العمل 11.5% والموظف 10.5% حتى راتب تأميني 1,500 د.ك و8% لما زاد حتى سقف 2,750 د.ك شهرياً، فالحد الأقصى 316.250 د.ك لصاحب العمل و257.500 د.ك للموظف؛ الوافدون خارج النظام.", en: "PIFSS for Kuwaitis: employer 11.5%, employee 10.5% up to KWD 1,500 insurable salary and 8% above up to the KWD 2,750 monthly ceiling, so maxima are KWD 316.250 employer and KWD 257.500 employee; expatriates are outside the scheme." },
        { ar: "مكافأة نهاية الخدمة (قانون العمل 6/2010 مواد 51-53): أجر 15 يوماً عن كل سنة من أول 5 سنوات وأجر شهر عما زاد، بسقف أجر سنة ونصف، والأجر اليومي هو الشهري مقسوماً على 26؛ الاستقالة من عقد غير محدد المدة: لا شيء قبل 3 سنوات، النصف من 3 إلى 5، الثلثان من 5 إلى 10، والكاملة من 10 سنوات.", en: "End-of-service indemnity (Labour Law 6/2010 Arts. 51-53): 15 days' wage per year for the first 5 years and one month thereafter, capped at 18 months' wage, daily wage = monthly/26; resignation from an indefinite contract pays nothing under 3 years, half at 3-5, two-thirds at 5-10, and the full award from 10 years." },
        { ar: "إجازة سنوية 30 يوماً، وساعات عمل 8 يومياً / 48 أسبوعياً، وتحويل الرواتب بنكياً عبر نظام حماية الأجور.", en: "30 days annual leave, 8h/day and 48h/week, with bank salary transfers under the wage-protection system." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار ضريبة الدخل (كيانات أجنبية)", en: "Income-tax return (foreign entities)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 3.5 شهر من نهاية السنة المالية", en: "Within 3.5 months of year-end" } },
    { item: { ar: "اشتراكات PIFSS", en: "PIFSS contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "للكويتيين فقط، بسقف راتب تأميني 2,750 د.ك", en: "Kuwaitis only, KWD 2,750 insurable-salary ceiling" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & wage protection" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي في موعد الاستحقاق", en: "Bank transfer on the due date" } },
    { item: { ar: "إقفال شهري وتسويات", en: "Monthly close & reconciliations" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "ممارسة مهنية لا إلزام قانوني؛ لا إقرار VAT", en: "Professional practice, not a legal filing; no VAT return" } },
  ],
};
