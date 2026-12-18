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
  reviewedAt: "2026-12-19",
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
        { ar: "النسبة القياسية 5% منذ 16 أبريل 2021 (مرسوم 121/2020) على معظم السلع والخدمات، مع نسبة صفر وإعفاءات لقطاعات محددة؛ والضريبة الانتقائية منفصلة: تبغ وكحول ومنتجات خنزير ومشروبات طاقة 100%، ومشروبات غازية ومحلاة بالسكر 50% من سعر التجزئة، تستحق مرة واحدة عند الاستيراد أو الإنتاج.", en: "Standard rate 5% since 16 Apr 2021 (Decree 121/2020) on most goods/services, with zero-rating and exemptions for specific sectors; excise is separate: tobacco, alcohol, pork products and energy drinks at 100%, carbonated and sugar-sweetened drinks at 50% of retail price, charged once on import or production." },
        { ar: "التسجيل إلزامي عند بلوغ التوريدات 38,500 ر.ع خلال 12 شهراً، واختياري من 19,250 ر.ع.", en: "Mandatory registration at OMR 38,500 of supplies in 12 months; voluntary from OMR 19,250." },
        { ar: "الإقرار ربع سنوي عبر بوابة جهاز الضرائب، والسداد خلال 30 يوماً من نهاية الفترة الضريبية.", en: "Quarterly returns via the Tax Authority portal, payable within 30 days of the tax period end." },
        { ar: "آلية الاحتساب العكسي على الخدمات المستوردة من موردين خارج عُمان: يحتسب المشتري المسجل 5% ضريبة مخرجات ويخصمها مدخلات في الإقرار نفسه إن استخدمت في توريدات خاضعة، وتدخل قيمتها في حد التسجيل.", en: "Reverse charge on imported services from suppliers outside Oman: the registered buyer self-accounts 5% output VAT and deducts it as input VAT in the same return when used for taxable supplies, and the value counts toward the registration threshold." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة دخل الشركات", en: "Corporate Income Tax" },
      points: [
        { ar: "ضريبة دخل 15% على الدخل الخاضع للشركات العُمانية وفروع الشركات الأجنبية، و3% للمنشآت الصغيرة المؤهلة بشروطها.", en: "Income tax at 15% on taxable income of Omani companies and foreign branches; 3% for qualifying small establishments under their conditions." },
        { ar: "ضريبة استقطاع 10% من الإجمالي على مدفوعات محددة لغير مقيمين بلا منشأة دائمة (إتاوات وبحث وتطوير واستخدام برمجيات ورسوم إدارة وخدمات)، تورد خلال 14 يوماً من نهاية شهر الدفع.", en: "Withholding tax at 10% of gross on specified payments to non-residents without a PE (royalties, R&D, software use, management and service fees), remitted within 14 days after the end of the payment month." },
        { ar: "الإقرار السنوي خلال 4 أشهر من نهاية السنة المالية، مع قوائم مالية مدققة للمنشآت الخاضعة لحدود التدقيق.", en: "Annual return within 4 months of financial year-end, with audited statements where audit thresholds apply." },
        { ar: "ضريبة دخل أفراد مُقرة بمرسوم سلطاني 56/2025 تسري من 2028 بنسبة 5% فوق دخل سنوي 42,000 ر.ع؛ لا خصم من الرواتب قبل سريانها.", en: "Personal income tax enacted by Royal Decree 56/2025 applies from 2028 at 5% above OMR 42,000 annual income; no salary withholding before it takes effect." },
      ],
    },
    {
      id: "payroll-spf",
      title: { ar: "الرواتب والحماية الاجتماعية ونهاية الخدمة", en: "Payroll, Social Protection & End of Service" },
      points: [
        { ar: "صندوق الحماية الاجتماعية (مرسوم 52/2023) للعُمانيين: شيخوخة وعجز ووفاة صاحب العمل 11% والموظف 7.5% وإصابات عمل 1% على صاحب العمل، وكلها على أجر بسقف 3,000 ر.ع شهرياً؛ وأمان وظيفي 0.5% لكل طرف وأمومة 1% وإجازات مرضية وطارئة 1% (من 19 يوليو 2026) على صاحب العمل دون سقف، فيبلغ مجموع صاحب العمل 14.5% والموظف 8% دون السقف.", en: "Social Protection Fund (Decree 52/2023) for Omanis: old age/disability/death employer 11% and employee 7.5%, work injury employer 1%, all on wage capped at OMR 3,000/month; job security 0.5% each side, maternity 1% and sick/extraordinary leave 1% (from 19 Jul 2026) on the employer uncapped — employer 14.5% and employee 8% below the cap." },
        { ar: "لغير العُمانيين حالياً فرعا الأمومة والإجازات المرضية والطارئة على صاحب العمل (1% + 1%)، ونظام ادخار باشتراك صاحب عمل 9% من الأجر الأساسي يستبدل بمكافأة نهاية الخدمة عن الخدمة اللاحقة ويبدأ بحلول 19 يوليو 2027 (مرسوم 60/2025)، وفرع إصابات العمل من يوليو 2028.", en: "Non-Omanis currently carry only the maternity and sick/extraordinary-leave branches on the employer (1% + 1%); a savings scheme funded by an employer 9%-of-basic contribution replaces gratuity for later service and starts by 19 Jul 2027 (Decree 60/2025), with work-injury cover from Jul 2028." },
        { ar: "مكافأة نهاية الخدمة لمن لا يستفيد من الحماية الاجتماعية: أجر أساسي أخير شهر عن كل سنة خدمة على الأقل عن الخدمة من 31 يوليو 2023 تناسبياً عن أجزاء السنة (قانون العمل 53/2023 مادة 61)، وخدمة ما قبل ذلك بالمقياس القديم: أجر 15 يوماً عن كل سنة من أول ثلاث سنوات ثم شهر بعدها.", en: "End-of-service gratuity for workers not benefiting from social protection: at least one month's final basic wage per year for service from 31 Jul 2023, pro-rated for part years (Labour Law 53/2023 Art. 61), with earlier service at the old scale of 15 days' wage per year for the first three years and one month thereafter." },
        { ar: "إجازة سنوية 30 يوماً بعد 6 أشهر، ونظام حماية الأجور يلزم التحويل البنكي في موعده.", en: "30 days annual leave after 6 months, with Wage Protection System bank transfers on the due date." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "ربع سنوي", en: "Quarterly" }, note: { ar: "خلال 30 يوماً من نهاية الفترة", en: "Within 30 days of period end" } },
    { item: { ar: "إقرار ضريبة الدخل", en: "Income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 4 أشهر من نهاية السنة المالية", en: "Within 4 months of year-end" } },
    { item: { ar: "اشتراكات الحماية الاجتماعية", en: "Social protection contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "خلال أول 15 يوماً من الشهر التالي", en: "Within the first 15 days of the following month" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & WPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي في موعد الاستحقاق", en: "Bank transfer on the due date" } },
  ],
};
