/**
 * Country packs — structured, dated, source-labelled local rules that plug
 * into the same simulation engine. Rollout order: Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada. Content is educational summary, not tax advice;
 * every figure carries a source label and review date so stale content is
 * visible instead of silently wrong.
 */
import { KUWAIT_PACK as KUWAIT_PACK_BASE } from "./country-packs/kuwait";
import { QATAR_PACK as QATAR_PACK_BASE } from "./country-packs/qatar";
import { OMAN_PACK as OMAN_PACK_BASE } from "./country-packs/oman";
import { BAHRAIN_PACK as BAHRAIN_PACK_BASE } from "./country-packs/bahrain";
import { JORDAN_PACK as JORDAN_PACK_BASE } from "./country-packs/jordan";
import { LEBANON_PACK as LEBANON_PACK_BASE } from "./country-packs/lebanon";
import { SYRIA_PACK as SYRIA_PACK_BASE } from "./country-packs/syria";
import { IRAQ_PACK as IRAQ_PACK_BASE } from "./country-packs/iraq";
import { YEMEN_PACK as YEMEN_PACK_BASE } from "./country-packs/yemen";
import { PALESTINE_PACK as PALESTINE_PACK_BASE } from "./country-packs/palestine";
import { LIBYA_PACK as LIBYA_PACK_BASE } from "./country-packs/libya";
import { TUNISIA_PACK as TUNISIA_PACK_BASE } from "./country-packs/tunisia";
import { ALGERIA_PACK as ALGERIA_PACK_BASE } from "./country-packs/algeria";
import { MOROCCO_PACK as MOROCCO_PACK_BASE } from "./country-packs/morocco";
import { SUDAN_PACK as SUDAN_PACK_BASE } from "./country-packs/sudan";
import { GERMANY_PACK } from "./country-packs/germany";
import { UNITED_KINGDOM_PACK } from "./country-packs/united-kingdom";
import { FRANCE_PACK } from "./country-packs/france";
import { NETHERLANDS_PACK } from "./country-packs/netherlands";
import { SPAIN_PACK } from "./country-packs/spain";
import { ITALY_PACK } from "./country-packs/italy";
import { IRELAND_PACK } from "./country-packs/ireland";
import { deepenArabGulfPack } from "./country-packs/arab-gulf-deepening";

export type Bilingual = { ar: string; en: string };
export type CountryPackSection = { id: string; title: Bilingual; points: Bilingual[] };
/**
 * Simulation injection profile: the rates/accounts ERP simulators must use
 * for this country instead of hard-coded defaults. vatRatePercent 0 with
 * vatInForce false (Kuwait, Qatar) means no tax line and no VAT posting.
 */
export type CountrySimulationProfile = {
  vatRatePercent: number;
  vatInForce: boolean;
  inputVatAccount: string | null; // model COA 1150 when VAT is in force
  outputVatAccount: string | null; // model COA 2050 when VAT is in force
  corporateTaxRatePercent: number;
  corporateTaxNote: Bilingual;
  currencyDecimals: number;
};
export type CountryPack = {
  code: string; // ISO-ish code as stored in countries.code (AE, SA, EG...)
  aliases: string[];
  name: Bilingual;
  currency: { code: string; symbol: string };
  workWeek: Bilingual;
  reviewedAt: string; // ISO date of last content review
  sources: { label: string; url: string }[];
  coaNotes: Bilingual[];
  sections: CountryPackSection[];
  filingCalendar: { item: Bilingual; cadence: Bilingual; note: Bilingual }[];
  simulation?: CountrySimulationProfile;
};

export const KUWAIT_PACK: CountryPack = deepenArabGulfPack(KUWAIT_PACK_BASE);
export const QATAR_PACK: CountryPack = deepenArabGulfPack(QATAR_PACK_BASE);
export const OMAN_PACK: CountryPack = deepenArabGulfPack(OMAN_PACK_BASE);
export const BAHRAIN_PACK: CountryPack = deepenArabGulfPack(BAHRAIN_PACK_BASE);
export const JORDAN_PACK: CountryPack = deepenArabGulfPack(JORDAN_PACK_BASE);
export const LEBANON_PACK: CountryPack = deepenArabGulfPack(LEBANON_PACK_BASE);
export const SYRIA_PACK: CountryPack = deepenArabGulfPack(SYRIA_PACK_BASE);
export const IRAQ_PACK: CountryPack = deepenArabGulfPack(IRAQ_PACK_BASE);
export const YEMEN_PACK: CountryPack = deepenArabGulfPack(YEMEN_PACK_BASE);
export const PALESTINE_PACK: CountryPack = deepenArabGulfPack(PALESTINE_PACK_BASE);
export const LIBYA_PACK: CountryPack = deepenArabGulfPack(LIBYA_PACK_BASE);
export const TUNISIA_PACK: CountryPack = deepenArabGulfPack(TUNISIA_PACK_BASE);
export const ALGERIA_PACK: CountryPack = deepenArabGulfPack(ALGERIA_PACK_BASE);
export const MOROCCO_PACK: CountryPack = deepenArabGulfPack(MOROCCO_PACK_BASE);
export const SUDAN_PACK: CountryPack = deepenArabGulfPack(SUDAN_PACK_BASE);
export { GERMANY_PACK, UNITED_KINGDOM_PACK, FRANCE_PACK, NETHERLANDS_PACK, SPAIN_PACK, ITALY_PACK, IRELAND_PACK };
/** Europe batch, after the remaining-Arab batch; Germany first as the EU template, then the United Kingdom, France, the Netherlands, Spain, Italy, then Ireland. */
export const EUROPE_PACKS: CountryPack[] = [GERMANY_PACK, UNITED_KINGDOM_PACK, FRANCE_PACK, NETHERLANDS_PACK, SPAIN_PACK, ITALY_PACK, IRELAND_PACK];
/** Rest-of-Gulf batch, in rollout order after Egypt/Saudi/UAE. */
export const GULF_PACKS: CountryPack[] = [KUWAIT_PACK, QATAR_PACK, OMAN_PACK, BAHRAIN_PACK];
/** Remaining-Arab batch, after Egypt/Saudi/UAE and the rest of Gulf. */
export const REMAINING_ARAB_PACKS: CountryPack[] = [
  JORDAN_PACK, LEBANON_PACK, SYRIA_PACK, IRAQ_PACK, YEMEN_PACK,
  PALESTINE_PACK, LIBYA_PACK, TUNISIA_PACK, ALGERIA_PACK, MOROCCO_PACK, SUDAN_PACK,
];

const UAE_PACK_BASE: CountryPack = {
  code: "AE",
  aliases: ["AE", "UAE", "ARE", "الإمارات", "الامارات"],
  name: { ar: "الإمارات العربية المتحدة", en: "United Arab Emirates" },
  currency: { code: "AED", symbol: "د.إ" },
  workWeek: { ar: "الاثنين–الجمعة (قطاع خاص غالباً)، عطلة السبت والأحد", en: "Monday–Friday for most private sector; Sat–Sun weekend" },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "UAE Federal Tax Authority (FTA) — VAT registration thresholds AED 375,000 / 187,500", url: "https://tax.gov.ae/en/services/vat.registration.aspx" },
    { label: "UAE Ministry of Finance — e-invoicing (Peppol PINT AE, ASP phases)", url: "https://mof.gov.ae" },
    { label: "UAE Labour Law (Federal Decree-Law 33/2021) — MOHRE", url: "https://www.mohre.gov.ae" },
    { label: "GPSSA — Federal Decree-Law 57/2023 pension & social security (rates, caps, 30-day registration)", url: "https://pap-web-content.gpssa.gov.ae/pop/Documents/LawsEn/UAE%20Federal%20Law%20NO.%20(57)%20of%202023%20Regarding%20Pension%20%26%20Social%20Security%20and%20Its%20Amendments%201.pdf" },
    { label: "GPSSA — contribution payment by the 15th; Law 7/1999 vs Law 57/2023 rates and caps", url: "https://gpssa.gov.ae/pages/en/media-center/news/gpssa-insureds-contribution-payment-may-be-extended-15th-day-each-month" },
    { label: "FTA — Cabinet Decision 197/2025 excise goods and volumetric sweetened-drink rates from 2026", url: "https://tax.gov.ae/Datafolder/Files/Legislation/2025/Cabinet-Decision-No-197-of-2025.pdf" },
  ],
  coaNotes: [
    { ar: "لا دليل حسابات إلزامي موحد؛ الشركات تبني COA خاصاً متوافقاً مع IFRS، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "No single mandatory COA; companies build an IFRS-aligned chart. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لضريبة القيمة المضافة وضريبة الشركات ومكافأة نهاية الخدمة لسهولة الإقرار والتدقيق.", en: "Separate accounts for VAT, corporate tax and end-of-service gratuity to ease filing and audit." },
  ],
  simulation: {
    vatRatePercent: 5, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 9,
    corporateTaxNote: { ar: "9% فوق 375,000 درهم أرباح خاضعة", en: "9% above AED 375,000 taxable profit" },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 5% على معظم السلع والخدمات، مع إعفاءات ونسبة صفر لقطاعات محددة.", en: "Standard rate 5% on most goods/services, with exemptions and zero-rating for specific sectors." },
        { ar: "التسجيل إلزامي عند تجاوز التوريدات الخاضعة 375,000 درهم خلال 12 شهراً، واختياري من 187,500 درهم.", en: "Mandatory registration above AED 375,000 taxable supplies in 12 months; voluntary from AED 187,500." },
        { ar: "الإقرار عادة ربع سنوي (شهري لبعض المنشآت) عبر بوابة FTA، والسداد خلال 28 يوماً من نهاية الفترة.", en: "Returns usually quarterly (monthly for some) via the FTA portal, payable within 28 days of period end." },
        { ar: "فاتورة ضريبية كاملة برقم التسجيل الضريبي TRN للمورد والعميل في معاملات B2B.", en: "Full tax invoices with supplier/customer TRN for B2B supplies." },
      ],
    },
    {
      id: "corporate-tax",
      title: { ar: "ضريبة الشركات والضريبة الانتقائية", en: "Corporate Tax & Excise Tax" },
      points: [
        { ar: "9% على الأرباح الخاضعة التي تتجاوز 375,000 درهم، و0% حتى هذا الحد للمنشآت المؤهلة؛ إعفاء الأعمال الصغيرة حتى إيرادات 3 ملايين درهم بشروطه حتى نهاية 2026.", en: "9% on taxable profit above AED 375,000; 0% up to that threshold for qualifying businesses; Small Business Relief up to AED 3m revenue on its conditions through end-2026." },
        { ar: "إقرار سنوي خلال 9 أشهر من نهاية السنة المالية، مع متطلبات تسجيل لدى FTA.", en: "Annual return within 9 months of financial year-end, with FTA registration requirements." },
        { ar: "قوائم مالية وفق IFRS، وتدقيق مطلوب عند تجاوز حدود إيرادات محددة.", en: "IFRS financial statements; audit required above specified revenue thresholds." },
        { ar: "الضريبة الانتقائية: 100% على التبغ ومنتجاته وسوائل وأدوات التدخين الإلكتروني ومشروبات الطاقة؛ والمشروبات المحلاة من 1 يناير 2026 بنموذج حجمي متدرج (قرار مجلس الوزراء 197/2025): صفر لأقل من 5 غ سكر/100 مل، و0.79 درهم/لتر من 5 إلى أقل من 8 غ، و1.09 درهم/لتر عند 8 غ فأكثر.", en: "Excise tax: 100% on tobacco, e-smoking liquids/devices and energy drinks; sweetened drinks move from 1 Jan 2026 to a tiered volumetric model (Cabinet Decision 197/2025): AED 0 below 5g sugar/100ml, AED 0.79/litre at 5 to under 8g, AED 1.09/litre at 8g or more." },
        { ar: "إقرار انتقائية شهري يقدم ويسدد بحلول يوم 15 من الشهر التالي للفترة، والتسجيل إلزامي للمنتج والمستورد والمخزن للسلع الانتقائية.", en: "Monthly excise return filed and paid by the 15th of the month after the period; registration is mandatory for producers, importers and warehouse keepers of excise goods." },
      ],
    },
    {
      id: "payroll",
      title: { ar: "الرواتب ونهاية الخدمة", en: "Payroll & End of Service" },
      points: [
        { ar: "لا ضريبة دخل على رواتب الأفراد؛ نظام حماية الأجور WPS يلزم تحويل الرواتب عبر قنوات معتمدة.", en: "No personal income tax on salaries; Wage Protection System (WPS) requires salary payment via approved channels." },
        { ar: "مكافأة نهاية الخدمة: 21 يوم أجر أساسي عن كل سنة من أول 5 سنوات، و30 يوماً عما زاد، بشروط قانون العمل.", en: "End-of-service gratuity: 21 days' basic pay per year for first 5 years, 30 days thereafter, per Labour Law conditions." },
        { ar: "إجازة سنوية 30 يوماً، وفترة تجربة حتى 6 أشهر، وساعات عمل قياسية 8 يومياً / 48 أسبوعياً.", en: "30 days annual leave, probation up to 6 months, standard 8h/day and 48h/week." },
        { ar: "معاشات المواطنين عبر GPSSA بنظامين: الداخل الجديد من 31 أكتوبر 2023 (مرسوم بقانون 57/2023) يدفع 11% وصاحب العمل 15% (إجمالي 26%)، وتتحمل الحكومة 2.5% من حصة صاحب العمل في القطاع الخاص إذا قل راتب حساب الاشتراك عن 20,000 درهم فيدفع صاحب العمل فعلياً 12.5%؛ والمؤمن قبل ذلك التاريخ (قانون 7/1999) يدفع 5% وصاحب العمل 15% (إجمالي 20%) مع تحمل الحكومة 2.5% في القطاع الخاص.", en: "Citizen pensions via GPSSA under two regimes: new entrants from 31 Oct 2023 (Decree-Law 57/2023) pay 11% with employer 15% (26% total), and government bears 2.5% of the private-sector employer share when the contribution salary is under AED 20,000 so the employer effectively pays 12.5%; those insured before that date (Law 7/1999) pay 5% with employer 15% (20% total) and the same 2.5% government support in the private sector." },
        { ar: "راتب حساب اشتراك GPSSA في القطاع الخاص هو راتب عقد العمل محصوراً بين 3,000 و70,000 درهم شهرياً في نظام 2023 (وبين 1,000 و50,000 في نظام 1999)، وسقف القطاع الحكومي 100,000 درهم في نظام 2023؛ فلا يزيد الاشتراك مهما ارتفع الراتب فوق السقف.", en: "The GPSSA contribution salary in the private sector is the contract salary clamped between AED 3,000 and AED 70,000/month under the 2023 regime (AED 1,000–50,000 under the 1999 regime), with a AED 100,000 government-sector cap under the 2023 regime; contributions stop rising above the cap however high the salary." },
        { ar: "تسجيل المواطن لدى GPSSA خلال 30 يوماً من التحاقه بالعمل، وإبلاغ انتهاء خدمته خلال 15 يوماً، والسداد الشهري من أول الشهر التالي حتى يوم 15 منه؛ التأخير في التسجيل 200 درهم عن كل يوم لكل مؤمن، وتأخير السداد مبلغ إضافي 0.1% من الاشتراكات المستحقة عن كل يوم.", en: "Register the Emirati with GPSSA within 30 days of joining, notify end of service within 15 days, and pay monthly from the 1st to the 15th of the following month; late registration costs AED 200 per day per insured and late payment an additional 0.1% of outstanding contributions per day." },
        { ar: "نطاق GPSSA اتحادي باستثناء العاملين في حكومة أبوظبي وقطاعها الخاص (صندوق أبوظبي للتقاعد) وحكومة الشارقة؛ والوافد لا يخضع لـGPSSA بل لمكافأة نهاية الخدمة وWPS، مع أنظمة ادخار بديلة في بعض الجهات.", en: "GPSSA is federal except Abu Dhabi government/private sector (Abu Dhabi Pension Fund) and Sharjah government; expatriates are not under GPSSA but under end-of-service gratuity and WPS, with alternative savings schemes in some entities." },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية", en: "E-Invoicing" },
      points: [
        { ar: "فوترة إلكترونية منظمة B2B/B2G عبر شبكة Peppol بصيغة PINT AE ومزود خدمة معتمد ASP من وزارة المالية، مع إبلاغ بيانات الضريبة إلى FTA (نموذج DCTCE).", en: "Structured B2B/B2G e-invoicing over Peppol in PINT AE format via a Ministry of Finance Accredited Service Provider (ASP), with tax data reported to the FTA (DCTCE model)." },
        { ar: "إلزامية على مراحل: إيرادات 50 مليون درهم فأكثر من 1 يناير 2027 (تعيين ASP كان بحلول 30 أكتوبر 2026)، وباقي الأعمال من 1 يوليو 2027 والجهات الحكومية من 1 أكتوبر 2027 (تعيين ASP بحلول 31 مارس 2027)؛ التجربة الاختيارية بدأت يوليو 2026، وASP واحد للإصدار والاستلام عبر EmaraTax.", en: "Phased mandate: revenue AED 50m+ from 1 Jan 2027 (ASP appointment was due 30 Oct 2026), other businesses from 1 Jul 2027 and government entities from 1 Oct 2027 (ASP by 31 Mar 2027); voluntary pilot began Jul 2026, with one ASP for issuing and receiving via EmaraTax." },
        { ar: "PDF وحده لا يكفي عند سريان المرحلة؛ الفاتورة XML منظمة تصدر وتستلم عبر ASP، وB2C خارج النطاق حتى قرار لاحق.", en: "A PDF alone is not enough once your phase applies; the invoice is structured XML issued/received via an ASP, and B2C stays out of scope until a later decision." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "ربع سنوي غالباً", en: "Usually quarterly" }, note: { ar: "خلال 28 يوماً من نهاية الفترة", en: "Within 28 days of period end" } },
    { item: { ar: "إقرار ضريبة الشركات", en: "Corporate tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 9 أشهر من نهاية السنة المالية", en: "Within 9 months of year-end" } },
    { item: { ar: "رواتب WPS", en: "WPS payroll" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "في موعد الاستحقاق التعاقدي", en: "On contractual due date" } },
    { item: { ar: "اشتراكات GPSSA للمواطنين", en: "GPSSA citizen contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "من أول الشهر التالي حتى يوم 15؛ التسجيل خلال 30 يوماً من الالتحاق", en: "1st to 15th of following month; registration within 30 days of joining" } },
    { item: { ar: "إقرار الضريبة الانتقائية", en: "Excise tax return" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول يوم 15 من الشهر التالي للفترة", en: "By the 15th of the month after the period" } },
    { item: { ar: "فوترة إلكترونية Peppol/ASP", en: "Peppol/ASP e-invoicing" }, cadence: { ar: "عند كل فاتورة B2B/B2G", en: "Per B2B/B2G invoice" }, note: { ar: "حسب مرحلة الإيرادات 2027", en: "By 2027 revenue phase" } },
    { item: { ar: "إقفال شهري وتسويات", en: "Monthly close & reconciliations" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "ممارسة مهنية لا إلزام قانوني", en: "Professional practice, not a legal filing" } },
  ],
};


const SAUDI_PACK_BASE: CountryPack = {
  code: "SA",
  aliases: ["SA", "SAU", "KSA", "Saudi", "السعودية", "المملكة العربية السعودية"],
  name: { ar: "المملكة العربية السعودية", en: "Kingdom of Saudi Arabia" },
  currency: { code: "SAR", symbol: "ر.س" },
  workWeek: { ar: "الأحد–الخميس غالباً، عطلة الجمعة والسبت", en: "Sunday–Thursday for most employers; Fri–Sat weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Zakat, Tax and Customs Authority (ZATCA)", url: "https://zatca.gov.sa" },
    { label: "General Organization for Social Insurance (GOSI) — contributory wage limits SAR 1,500–45,000", url: "https://www.gosi.gov.sa" },
    { label: "Saudi Labour Law — Ministry of Human Resources and Social Development", url: "https://www.hrsd.gov.sa" },
    { label: "SOCPA — Saudi Organization for Chartered and Professional Accountants", url: "https://socpa.org.sa" },
  ],
  coaNotes: [
    { ar: "قوائم مالية وفق IFRS المعتمدة من SOCPA مع تعديلات محلية؛ دليل حسابات الشركة متوافق معها، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "Financial statements under IFRS as endorsed by SOCPA with local amendments; company COA aligned to it. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لضريبة القيمة المضافة والزكاة وضريبة الدخل والتأمينات الاجتماعية ومكافأة نهاية الخدمة.", en: "Separate accounts for VAT, zakat, income tax, GOSI contributions and end-of-service benefits." },
    { ar: "الفوترة الإلكترونية (فاتورة) إلزامية على مراحل ربط وتكامل مع ZATCA؛ الفاتورة الضريبية تحمل الرقم الضريبي للطرفين.", en: "E-invoicing (Fatoora) is mandatory in integration phases with ZATCA; tax invoices carry both parties' VAT numbers." },
  ],
  simulation: {
    vatRatePercent: 15, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 20,
    corporateTaxNote: { ar: "ضريبة دخل 20% على حصة الأجنبي؛ زكاة 2.5% للسعودي/الخليجي", en: "20% income tax on foreign share; 2.5% zakat for Saudi/GCC" },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 15% على معظم السلع والخدمات، مع إعفاءات ونسبة صفر لقطاعات محددة.", en: "Standard rate 15% on most goods/services, with exemptions and zero-rating for specific sectors." },
        { ar: "التسجيل إلزامي عند تجاوز التوريدات الخاضعة 375,000 ريال خلال 12 شهراً، واختياري من 187,500 ريال.", en: "Mandatory registration above SAR 375,000 taxable supplies in 12 months; voluntary from SAR 187,500." },
        { ar: "الفترة الضريبية شهرية إن تجاوزت التوريدات السنوية 40,000,000 ريال وربع سنوية لغيرها، والإقرار والسداد عبر بوابة ZATCA بنهاية الشهر التالي للفترة.", en: "The tax period is monthly where annual supplies exceed SAR 40,000,000 and quarterly otherwise; the return is filed and paid via ZATCA by the end of the month after the period." },
        { ar: "فواتير إلكترونية متوافقة مع متطلبات ZATCA وحفظ السجلات 6 سنوات على الأقل.", en: "ZATCA-compliant e-invoices and records retained at least 6 years." },
      ],
    },
    {
      id: "zakat-income-tax",
      title: { ar: "الزكاة وضريبة الدخل", en: "Zakat & Income Tax" },
      points: [
        { ar: "الزكاة 2.5% على الوعاء الزكوي للمنشآت السعودية والخليجية المملوكة لمواطنين، وفق لائحة ZATCA.", en: "Zakat at 2.5% on the zakat base for Saudi/GCC-owned entities under ZATCA rules." },
        { ar: "ضريبة دخل 20% على حصة الشريك الأجنبي في الأرباح الخاضعة، مع قواعد خاصة لقطاعات محددة.", en: "Income tax at 20% on the foreign partner's share of taxable profit, with sector-specific rules." },
        { ar: "إقرار سنوي خلال 120 يوماً من نهاية السنة المالية، وقوائم مالية مدققة ترفع عبر منصة قوائم.", en: "Annual return within 120 days of financial year-end; audited statements filed via the Qawaem platform." },
        { ar: "الوعاء الزكوي مقياس صافي أموال لا ربح: حقوق الملكية والالتزامات طويلة الأجل وتعديلات نظامية ناقص الحسميات المقررة، والربح الصافي المعدل حد أدنى للوعاء، والنسبة 2.5% للسنة الهجرية وتعدل بأيام السنة إن اختلفت؛ الملكية المختلطة تخضع للزكاة على حصة السعودي/الخليجي ولضريبة الدخل على حصة الأجنبي بنسبة الملكية معاً.", en: "The zakat base is a net-funds measure, not profit: equity, long-term liabilities and statutory adjustments less prescribed deductions, with adjusted net profit as a floor; the rate is 2.5% for a Hijri year, prorated by days otherwise. Mixed ownership bears zakat on the Saudi/GCC share and income tax on the foreign share pro rata, both at once." },
        { ar: "ضريبة استقطاع على مدفوعات من مصدر سعودي لغير مقيمين: أتعاب إدارة 20%، إتاوات 15%، خدمات فنية واستشارية وأرباح موزعة وإيجارات وفوائد قروض وتأمين 5%، ومدفوعات أخرى 15%، وتورد خلال الأيام العشرة الأولى من الشهر التالي للدفع.", en: "Withholding tax on Saudi-source payments to non-residents: management fees 20%, royalties 15%, technical/consulting services, dividends, rent, loan charges and insurance 5%, other payments 15%, remitted within the first ten days of the month after payment." },
      ],
    },
    {
      id: "payroll-gosi",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, GOSI & End of Service" },
      points: [
        { ar: "التأمينات GOSI على أجر الاشتراك (أساسي + سكن، بحد أدنى 1,500 ريال وحد أقصى 45,000 ريال شهرياً للسعودي، فيقف اشتراك صاحب العمل عند 5,287.50 ريال والموظف عند 4,387.50 ريال في النظام السابق مهما ارتفع الأجر): سعودي قبل 3 يوليو 2024 يدفع 9.75% وصاحب العمل 11.75%؛ الداخل الجديد من ذلك التاريخ 10.75%/12.75% من يوليو 2026 وترتفع حتى 2028؛ غير السعودي أخطار مهنية 2% على صاحب العمل فقط.", en: "GOSI on the contribution wage (basic + housing, SAR 1,500 minimum to SAR 45,000 maximum per month for Saudis, so on the legacy system the employer share caps at SAR 5,287.50 and the employee share at SAR 4,387.50 however high the wage): Saudis insured before 3 Jul 2024 pay 9.75% with employer 11.75%; new entrants from that date pay 10.75%/12.75% from Jul 2026, rising to 2028; non-Saudis are occupational-hazards only at 2% on the employer." },
        { ar: "فروع GOSI: معاشات وساند 0.75% على كل طرف للسعودي وأخطار مهنية 2% على صاحب العمل للجميع؛ تسدد الاشتراكات خلال الأيام الخمسة عشر الأولى من الشهر التالي، وغرامة التأخير 2% من الاشتراك المستحق عن كل شهر تأخير أو جزء منه.", en: "GOSI branches: annuities and SANED at 0.75% per side for Saudis, occupational hazards at 2% on the employer for everyone; contributions are paid within the first fifteen days of the following month, with a late penalty of 2% of the contribution due per month or part of a month." },
        { ar: "نظام حماية الأجور يلزم تحويل الرواتب عبر البنوك ورفع ملفات الأجور على منصة مدد.", en: "Wage Protection System requires bank salary transfers and wage-file uploads via Mudad." },
        { ar: "مكافأة نهاية الخدمة: أجر نصف شهر عن كل سنة من أول 5 سنوات، وأجر شهر عما زاد، بشروط نظام العمل وحالات الاستقالة.", en: "End-of-service award: half a month's wage per year for the first 5 years, one month thereafter, per Labour Law and resignation rules." },
        { ar: "عند الاستقالة تستحق المكافأة بنسب: ثلثها بعد سنتين إلى 5 سنوات، وثلثاها بعد 5 إلى 10، وكاملة بعد 10 سنوات.", en: "On resignation the award is fractional: one-third after 2–5 years, two-thirds after 5–10, full after 10 years." },
        { ar: "إجازة سنوية 21 يوماً ترتفع إلى 30 بعد 5 سنوات، وساعات عمل 8 يومياً / 48 أسبوعياً.", en: "Annual leave 21 days rising to 30 after 5 years; 8h/day and 48h/week standard hours." },
      ],
    },
    {
      id: "e-invoicing-zatca",
      title: { ar: "الفوترة الإلكترونية ZATCA (فاتورة)", en: "ZATCA E-Invoicing (Fatoora)" },
      points: [
        { ar: "مرحلة الإصدار والحفظ: فواتير إلكترونية بصيغة منظمة مع QR وختم/توقيع، وحفظ السجلات 6 سنوات على الأقل.", en: "Generation phase: structured e-invoices with QR and stamp/signature, records retained at least 6 years." },
        { ar: "مرحلة الربط والتكامل: ربط أنظمة الفوترة بمنصة ZATCA على موجات حسب الإيرادات؛ فواتير B2B تعتمد/تختم قبل الإصدار وفواتير B2C تبلغ خلال 24 ساعة.", en: "Integration phase: invoicing systems connect to ZATCA in revenue-based waves; B2B invoices are cleared/stamped before issue and B2C invoices reported within 24 hours." },
        { ar: "الفاتورة الضريبية تحمل الرقم الضريبي للبائع والمشتري في B2B، وأي تعديل بإشعار دائن/مدين إلكتروني مرتبط بالأصل يصدر في موعد أقصاه اليوم الخامس عشر من الشهر التالي لشهر واقعة التعديل، والفاتورة الصادرة لا تعدل ولا تحذف.", en: "B2B tax invoices carry seller and buyer VAT numbers; adjustments use linked electronic credit/debit notes issued no later than the 15th day of the month after the adjustment event, and an issued invoice is never edited or deleted." },
        { ar: "موجات الربط تنخفض بعتبة الإيرادات: الموجة 24 لمن تجاوزت إيراداته الخاضعة 375,000 ريال حتى 30 يونيو 2026، والموجة 25 لمن تجاوزت 187,500 ريال في أي من 2022 إلى 2025 للربط بحلول 1 فبراير 2027، وتخطر ZATCA المستهدفين قبل موعدهم بستة أشهر على الأقل.", en: "Integration waves descend by revenue threshold: wave 24 above SAR 375,000 VAT-subject revenue by 30 June 2026, wave 25 above SAR 187,500 in any of 2022-2025 to integrate by 1 February 2027; ZATCA notifies targeted taxpayers at least six months ahead." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT", en: "VAT return" }, cadence: { ar: "شهري أو ربع سنوي حسب الحجم", en: "Monthly or quarterly by size" }, note: { ar: "بنهاية الشهر التالي للفترة", en: "By end of month after period" } },
    { item: { ar: "إقرار الزكاة/ضريبة الدخل", en: "Zakat / income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 120 يوماً من نهاية السنة المالية", en: "Within 120 days of year-end" } },
    { item: { ar: "اشتراكات GOSI", en: "GOSI contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "خلال الأيام الخمسة عشر الأولى من الشهر التالي", en: "Within the first fifteen days of the following month" } },
    { item: { ar: "ضريبة الاستقطاع", en: "Withholding tax" }, cadence: { ar: "عند الدفع لغير مقيم", en: "On payment to a non-resident" }, note: { ar: "تورد خلال الأيام العشرة الأولى من الشهر التالي للدفع", en: "Remitted within the first ten days of the month after payment" } },
    { item: { ar: "رواتب وحماية أجور", en: "Payroll & WPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تحويل بنكي وملف مدد", en: "Bank transfer and Mudad wage file" } },
    { item: { ar: "فوترة إلكترونية ZATCA", en: "ZATCA e-invoicing" }, cadence: { ar: "عند كل فاتورة", en: "Per invoice" }, note: { ar: "اعتماد B2B وإبلاغ B2C خلال 24 ساعة حسب الموجة", en: "B2B clearance, B2C reporting within 24h by wave" } },
  ],
};


const EGYPT_PACK_BASE: CountryPack = {
  code: "EG",
  aliases: ["EG", "EGY", "Egypt", "مصر", "جمهورية مصر العربية"],
  name: { ar: "جمهورية مصر العربية", en: "Arab Republic of Egypt" },
  currency: { code: "EGP", symbol: "ج.م" },
  workWeek: { ar: "الأحد–الخميس غالباً في القطاع الخاص والبنوك، والجمعة والسبت عطلة أسبوعية شائعة", en: "Sunday–Thursday for most private sector and banks; Fri–Sat is the common weekend" },
  reviewedAt: "2026-12-16",
  sources: [
    { label: "Egyptian Tax Authority (ETA) — مصلحة الضرائب المصرية", url: "https://www.eta.gov.eg" },
    { label: "Egypt Ministry of Finance — وزارة المالية", url: "https://www.mof.gov.eg" },
    { label: "National Organization for Social Insurance (NOSI) — التأمينات الاجتماعية: حدود الأجر التأميني 2026", url: "https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx" },
    { label: "Egypt Ministry of Labour — وزارة العمل", url: "https://www.manpower.gov.eg" },
  ],
  coaNotes: [
    { ar: "القوائم المالية وفق معايير المحاسبة المصرية (EAS) المتقاربة مع IFRS؛ لا دليل حسابات موحد إلزامي لكل الشركات، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).", en: "Financial statements under Egyptian Accounting Standards (EAS), converged with IFRS; no single mandatory COA for all companies. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100)." },
    { ar: "حسابات مستقلة لضريبة القيمة المضافة (مدخلات/مخرجات)، وضريبة الدخل على المرتبات، والتأمينات الاجتماعية (حصة الشركة/الموظف)، والخصم والتحصيل تحت حساب الضريبة.", en: "Separate accounts for VAT (input/output), salary income tax, social insurance (employer/employee shares) and withholding tax collected at source." },
    { ar: "كل فاتورة B2B إلكترونية عبر منظومة ETA برقم تسجيل ضريبي للطرفين وتكويد أصناف GS1/EGS؛ احتفظ برقم/UUID الفاتورة الإلكترونية مع القيد لدعم خصم المدخلات.", en: "Every B2B invoice is electronic via the ETA system with both parties' tax registration numbers and GS1/EGS item codes; keep the e-invoice UUID with the journal to support input-VAT deduction." },
  ],
  simulation: {
    vatRatePercent: 14, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 22.5,
    corporateTaxNote: { ar: "22.5% سعر عام لضريبة الشركات", en: "22.5% general corporate tax rate" },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        { ar: "النسبة القياسية 14% على معظم السلع والخدمات (قانون 67 لسنة 2016)، مع 5% لآلات ومعدات خطوط الإنتاج، وصفر للصادرات، وضريبة جدول على سلع وخدمات محددة.", en: "Standard rate 14% on most goods/services (Law 67/2016), 5% for production-line machinery/equipment, zero-rating for exports, plus schedule tax on specified goods/services." },
        { ar: "التسجيل إلزامي عند بلوغ المبيعات 500,000 جنيه خلال 12 شهراً، وبلا حد أدنى للمستوردين بغرض الاتجار والمصدرين ووكلاء التوزيع.", en: "Mandatory registration once sales reach EGP 500,000 in 12 months; no threshold for importers for trade, exporters and distribution agents." },
        { ar: "إقرار شهري (نموذج 10) إلكترونياً عبر بوابة ETA خلال الشهر التالي للفترة، والسداد مع الإقرار.", en: "Monthly return (Form 10) filed electronically via the ETA portal within the month after the period, with payment on filing." },
        { ar: "خصم ضريبة المدخلات مشروط بفاتورة إلكترونية صحيحة من مورد مسجل مرتبطة بالنشاط الخاضع.", en: "Input-VAT deduction requires a valid e-invoice from a registered supplier linked to taxable activity." },
      ],
    },
    {
      id: "income-corporate-tax",
      title: { ar: "ضريبة الدخل والشركات", en: "Income & Corporate Tax" },
      points: [
        { ar: "ضريبة شركات 22.5% على صافي الربح الخاضع كسعر عام، مع أسعار/أنظمة خاصة لقطاعات ومناطق محددة.", en: "Corporate tax at a general rate of 22.5% on net taxable profit, with special rates/regimes for specified sectors and zones." },
        { ar: "ضريبة مرتبات تصاعدية بعد إعفاء شخصي 20,000 جنيه سنوياً؛ شرائح صافي الدخل السنوي بعد الإعفاء حتى 600,000 جنيه: 0% حتى 40,000، و10% حتى 55,000، و15% حتى 70,000، و20% حتى 200,000، و22.5% حتى 400,000، و25% ما زاد (قانون 7 لسنة 2024 معدّلاً قانون 91 لسنة 2005)، وفوق 600,000 تسقط الشرائح الدنيا تدريجياً حتى 27.5%.", en: "Progressive salary tax after a EGP 20,000 annual personal exemption; annual net-income bands after the exemption up to EGP 600,000: 0% to 40,000, 10% to 55,000, 15% to 70,000, 20% to 200,000, 22.5% to 400,000 and 25% above (Law 7/2024 amending Law 91/2005); above EGP 600,000 the lower bands phase out up to 27.5%." },
        { ar: "صاحب العمل يخصم ضريبة المرتبات شهرياً من المنبع ويوردها، مع تسوية سنوية لكل موظف.", en: "Employers withhold salary tax monthly at source and remit it, with an annual settlement per employee." },
        { ar: "خصم من المنبع على مدفوعات محددة (مثلاً 20% على فوائد/إتاوات/خدمات لغير مقيمين ما لم تخفضها اتفاقية)، ونظام مبسط اختياري للمنشآت حتى 20 مليون جنيه إيرادات (قانون 6 لسنة 2025).", en: "Withholding on specified payments (e.g. 20% on interest/royalties/services to non-residents unless a treaty reduces it), and an optional simplified regime for businesses up to EGP 20m turnover (Law 6/2025)." },
      ],
    },
    {
      id: "payroll-social-insurance",
      title: { ar: "الرواتب والتأمينات ونهاية الخدمة", en: "Payroll, Social Insurance & End of Service" },
      points: [
        { ar: "التأمينات الاجتماعية (قانون 148 لسنة 2019): حصة صاحب العمل 18.75% وحصة الموظف 11% من الأجر التأميني (إجمالي 29.75%)، بحد أدنى للأجر التأميني 2,700 جنيه وحد أقصى 16,700 جنيه شهرياً من 1 يناير 2026 وفق إعلان NOSI الرسمي، فيقف اشتراك صاحب العمل عند 3,131.25 جنيه والموظف عند 1,837 جنيهاً مهما ارتفع الراتب.", en: "Social insurance (Law 148/2019): employer 18.75% and employee 11% of the insurable wage (29.75% total), within the 2026 insurable-wage band of EGP 2,700 minimum to EGP 16,700 maximum per month per NOSI's official announcement, so the employer share caps at EGP 3,131.25 and the employee share at EGP 1,837 however high the salary." },
        { ar: "داخل النسب: شيخوخة وعجز ووفاة، ومكافأة نهاية خدمة (1% + 1%)، وإصابة عمل، ومرض، وبطالة — لذلك لا توجد مكافأة نهاية خدمة خليجية منفصلة كقاعدة عامة.", en: "The rates bundle old-age/disability/death, an end-of-service reward scheme (1% + 1%), work injury, sickness and unemployment — so there is no separate Gulf-style gratuity as a general rule." },
        { ar: "قانون العمل 14 لسنة 2025 (سارٍ من سبتمبر 2025): ساعات عمل 8 يومياً / 48 أسبوعياً، فترة اختبار حتى 3 أشهر مرة واحدة، وإجازة سنوية 15 يوماً في السنة الأولى ثم 21 و30 بعد 10 سنوات أو سن 50.", en: "Labour Law 14/2025 (in force from September 2025): 8h/day and 48h/week, probation up to 3 months once, annual leave 15 days in year one, then 21, and 30 after 10 years or age 50." },
        { ar: "إنهاء العقد غير محدد المدة بإخطار كتابي 3 أشهر كقاعدة، وتعويضات نهاية الخدمة تعتمد على سبب الإنهاء (فصل تعسفي/أسباب اقتصادية/تقاعد/عقد محدد طويل) ورصيد الإجازات يصرف عند الانتهاء.", en: "Open-ended contracts generally end with 3 months' written notice; end-of-service compensation depends on the reason (unlawful dismissal, economic reasons, retirement, long fixed-term) and unused leave is paid out on exit." },
      ],
    },
    {
      id: "e-invoicing-eta",
      title: { ar: "الفوترة الإلكترونية ETA", en: "ETA E-Invoicing & E-Receipt" },
      points: [
        { ar: "الفاتورة الإلكترونية إلزامية لمعاملات B2B/B2G عبر منظومة مصلحة الضرائب (ETA) على مراحل اكتملت للمكلفين المسجلين، بتوقيع/ختم إلكتروني وتكويد أصناف.", en: "E-invoicing is mandatory for B2B/B2G through the Egyptian Tax Authority (ETA) system, phased in for registered taxpayers, with electronic signature/seal and item coding." },
        { ar: "الإيصال الإلكتروني لمبيعات المستهلك النهائي B2C يطبق على مراحل بقرارات ETA للمكلفين المدرجين؛ تحقق من إدراج رقمك التسجيلي قبل الاعتماد على تاريخ عام.", en: "E-receipts for B2C consumer sales roll out in ETA-decision phases for listed taxpayers; check whether your tax number is listed rather than relying on a general date." },
        { ar: "منذ يوليو 2023 لا تعد إلا الفواتير الإلكترونية دليلاً معتمداً لخصم التكاليف وضريبة المدخلات للمكلفين داخل المنظومة.", en: "Since July 2023 only e-invoices count as evidence for deductible costs and input-VAT deduction for taxpayers inside the system." },
        { ar: "تكامل ERP/POS مع ETA عبر API، ورفض/إلغاء الفاتورة له نوافذ زمنية محددة داخل المنظومة — وثّق الحالة مع القيد المحاسبي.", en: "ERP/POS integration with ETA via API; invoice rejection/cancellation has defined windows inside the system — document the status with the accounting entry." },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT (نموذج 10)", en: "VAT return (Form 10)" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "خلال الشهر التالي للفترة مع السداد", en: "Within the month after the period, with payment" } },
    { item: { ar: "ضريبة المرتبات", en: "Salary tax" }, cadence: { ar: "خصم وتوريد شهري + تسوية سنوية", en: "Monthly withholding/remittance + annual settlement" }, note: { ar: "من المنبع بواسطة صاحب العمل", en: "Withheld at source by the employer" } },
    { item: { ar: "اشتراكات التأمينات الاجتماعية", en: "Social insurance contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تستحق أول الشهر التالي ومهلة سداد دون مبلغ إضافي 15 يوماً", en: "Due on the 1st of the following month, 15-day grace without additional amount" } },
    { item: { ar: "إقرار ضريبة دخل الشركات", en: "Corporate income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 4 أشهر من نهاية السنة المالية", en: "Within 4 months of financial year-end" } },
    { item: { ar: "إقرار ضريبة دخل الأفراد", en: "Individual income-tax return" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "حتى 31 مارس عن السنة السابقة لمن يلزمه الإقرار", en: "By 31 March for the prior year where a return is required" } },
    { item: { ar: "فواتير/إيصالات إلكترونية ETA", en: "ETA e-invoices / e-receipts" }, cadence: { ar: "عند كل عملية بيع", en: "Per sale" }, note: { ar: "إرسال لحظي/فوري عبر المنظومة حسب النوع", en: "Submitted through the system at sale, by type" } },
  ],
};

export const UAE_PACK: CountryPack = deepenArabGulfPack(UAE_PACK_BASE);
export const SAUDI_PACK: CountryPack = deepenArabGulfPack(SAUDI_PACK_BASE);
export const EGYPT_PACK: CountryPack = deepenArabGulfPack(EGYPT_PACK_BASE);

/**
 * Rollout order (owner decision): Egypt, Saudi, UAE, rest of Gulf
 * (Kuwait/Qatar/Oman/Bahrain), remaining Arab, Europe, USA, Canada.
 * New packs slot into this order; onboarding lists countries the same way.
 */
export const COUNTRY_PACK_ORDER = [
  "EG", "SA", "AE", "KW", "QA", "OM", "BH",
  "JO", "LB", "SY", "IQ", "YE", "PS", "LY", "TN", "DZ", "MA", "SD",
  "DE", "GB", "FR", "NL", "ES", "IT", "IE",
] as const;

export const COUNTRY_PACKS: CountryPack[] = [EGYPT_PACK, SAUDI_PACK, UAE_PACK, ...GULF_PACKS, ...REMAINING_ARAB_PACKS, ...EUROPE_PACKS];

/** Sort country rows by pack rollout order; unknown codes keep name order after. */
export function sortByCountryPackOrder<T extends { code: string; name_en?: string }>(
  rows: T[],
): T[] {
  const rank = (code: string) => {
    const i = (COUNTRY_PACK_ORDER as readonly string[]).indexOf(code.toUpperCase());
    return i === -1 ? COUNTRY_PACK_ORDER.length : i;
  };
  return [...rows].sort(
    (a, b) =>
      rank(a.code) - rank(b.code) ||
      (a.name_en ?? a.code).localeCompare(b.name_en ?? b.code),
  );
}

export function getCountryPack(codeOrName: string | null | undefined): CountryPack | null {
  if (!codeOrName) return null;
  const needle = codeOrName.trim().toLowerCase();
  return COUNTRY_PACKS.find((p) => p.aliases.some((a) => a.toLowerCase() === needle)) ?? null;
}

export const COUNTRY_PACK_DISCLAIMER: Bilingual = {
  ar: "محتوى تعليمي ملخص بمصادر رسمية وتاريخ مراجعة، وليس استشارة ضريبية أو قانونية. تحقق من المصدر الرسمي قبل التطبيق العملي.",
  en: "Educational summary with official sources and a review date — not tax or legal advice. Verify with the official source before applying in practice.",
};

/** Simulation profile for a country code/name, or null when no deep pack. */
export function getCountrySimulationProfile(
  codeOrName: string | null | undefined,
): CountrySimulationProfile | null {
  return getCountryPack(codeOrName)?.simulation ?? null;
}

/**
 * Tax on a net invoice amount under the country's simulation profile.
 * Countries without VAT in force (KW, QA, SY, IQ, LY) return zero tax and null VAT
 * accounts, so simulators never post tax to 1150/2050 there.
 */
export function simulationTaxForInvoice(
  codeOrName: string | null | undefined,
  net: number,
): { ratePercent: number; tax: number; gross: number; inputVatAccount: string | null; outputVatAccount: string | null } | null {
  const profile = getCountrySimulationProfile(codeOrName);
  if (!profile) return null;
  const factor = 10 ** profile.currencyDecimals;
  const tax = Math.round(net * (profile.vatRatePercent / 100) * factor) / factor;
  return {
    ratePercent: profile.vatRatePercent,
    tax,
    gross: Math.round((net + tax) * factor) / factor,
    inputVatAccount: profile.inputVatAccount,
    outputVatAccount: profile.outputVatAccount,
  };
}
