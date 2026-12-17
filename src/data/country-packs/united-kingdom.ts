/**
 * United Kingdom country pack — second Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany. Educational summary with official sources and a review
 * date, not tax advice. Figures reviewed 2026-12-17 for the 2026/27 tax
 * year (6 April 2026 – 5 April 2027); Scotland sets its own income-tax
 * rates, noted where it matters.
 */
import type { CountryPack } from "../country-packs";

export const UNITED_KINGDOM_PACK: CountryPack = {
  code: "GB",
  aliases: ["GB", "GBR", "UK", "United Kingdom", "Britain", "بريطانيا", "المملكة المتحدة", "المملكة المتحدة لبريطانيا العظمى وأيرلندا الشمالية"],
  name: { ar: "المملكة المتحدة", en: "United Kingdom" },
  currency: { code: "GBP", symbol: "£" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ لا يوم راحة أسبوعي إلزامي عام، والعمل يوم الأحد شائع في التجزئة والضيافة",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with no general mandatory weekly rest day and Sunday working common in retail and hospitality",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "GOV.UK — HM Revenue & Customs (HMRC)", url: "https://www.gov.uk/government/organisations/hm-revenue-customs" },
    { label: "GOV.UK — VAT rates and registration thresholds", url: "https://www.gov.uk/vat-rates" },
    { label: "GOV.UK — Corporation Tax rates and reliefs", url: "https://www.gov.uk/corporation-tax-rates" },
    { label: "GOV.UK — Rates and thresholds for employers", url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027" },
    { label: "Companies House — سجل الشركات", url: "https://www.gov.uk/government/organisations/companies-house" },
    { label: "Financial Reporting Council (FRC) — معايير FRS 102", url: "https://www.frc.org.uk" },
    { label: "ACAS — إرشادات علاقات العمل", url: "https://www.acas.org.uk" },
  ],
  coaNotes: [
    {
      ar: "القوائم المالية وفق UK GAAP (معيار FRS 102 غالباً للشركات الخاصة) أو IFRS المعتمدة بريطانياً للشركات المدرجة؛ لا دليل حسابات إلزامي موحد، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).",
      en: "Financial statements under UK GAAP (usually FRS 102 for private companies) or UK-adopted IFRS for listed companies. No single mandatory COA; BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100).",
    },
    {
      ar: "حسابات مستقلة لضريبة القيمة المضافة مدخلات/مخرجات وحساب تحكم VAT، وضريبة الشركات، وPAYE والتأمين الوطني NICs بحصتي صاحب العمل والموظف، ومعاش الالتحاق التلقائي auto-enrolment.",
      en: "Separate accounts for input/output VAT with a VAT control account, corporation tax, PAYE and National Insurance (NICs) split employer/employee, and auto-enrolment pension contributions.",
    },
    {
      ar: "سجلات VAT رقمية إلزامية ضمن Making Tax Digital، وتحفظ سجلات VAT ست سنوات وسجلات الشركات ست سنوات من نهاية السنة المالية كقاعدة؛ وترفع الحسابات إلى Companies House بصيغة iXBRL.",
      en: "Digital VAT records are mandatory under Making Tax Digital; VAT records are kept six years and company records six years from the financial year-end as a rule, and accounts are filed at Companies House in iXBRL.",
    },
  ],
  simulation: {
    vatRatePercent: 20, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 25,
    corporateTaxNote: {
      ar: "نسبة رئيسة 25% على الأرباح فوق 250,000 جنيه، ونسبة أرباح صغيرة 19% حتى 50,000 جنيه، وإعفاء حدّي marginal relief بينهما",
      en: "Main rate 25% on profits above GBP 250,000, small profits rate 19% up to GBP 50,000, with marginal relief between the two",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        {
          ar: "النسبة القياسية 20% على معظم السلع والخدمات، ونسبة مخفضة 5% لأصناف كطاقة المنازل، ونسبة صفر لأصناف كمعظم المواد الغذائية والكتب وملابس الأطفال والصادرات، مع إعفاءات كالخدمات المالية والصحية.",
          en: "Standard rate 20% on most goods/services; reduced 5% for items such as domestic energy; zero-rating for items such as most food, books, children's clothing and exports; exemptions for areas such as finance and health.",
        },
        {
          ar: "التسجيل إلزامي عند تجاوز المبيعات الخاضعة 90,000 جنيه خلال 12 شهراً متدحرجة أو توقع تجاوزها خلال 30 يوماً وحدها، وإلغاء التسجيل عند النزول دون 88,000 جنيه؛ ولا حد أدنى للمنشآت غير المقيمة.",
          en: "Registration is mandatory when taxable turnover exceeds GBP 90,000 in a rolling 12 months, or is expected to pass it in the next 30 days alone; deregistration below GBP 88,000, and no threshold for non-established businesses.",
        },
        {
          ar: "الإقرار ربع سنوي غالباً عبر Making Tax Digital ببرنامج متوافق، ويقدم ويسدد خلال شهر و7 أيام من نهاية الفترة؛ والدفع الشهري المباشر يمدد المهلة 3 أيام عمل إضافية.",
          en: "Returns are usually quarterly through Making Tax Digital compatible software, filed and paid within one month and 7 days of period end; paying by Direct Debit adds 3 working days.",
        },
        {
          ar: "خصم ضريبة المدخلات مشروط بفاتورة VAT صحيحة برقم تسجيل المورد، والضريبة على النفقات المعفاة أو الترفيهية تقيد الخصم جزئياً أو كلياً (partial exemption).",
          en: "Input-VAT recovery requires a valid VAT invoice showing the supplier's VAT number, and VAT on exempt or entertainment costs is partly or wholly blocked (partial exemption).",
        },
        {
          ar: "بريطانيا خارج الاتحاد الأوروبي جمركياً وضريبياً: الصادرات إلى الاتحاد تعامل كتصدير بنسبة صفر بإثبات خروج، والواردات تخضع لضريبة استيراد تحاسب غالباً بنظام postponed VAT accounting في الإقرار.",
          en: "The UK is outside the EU customs and VAT area: exports to the EU are zero-rated with evidence of exit, and imports carry import VAT usually accounted for on the return under postponed VAT accounting.",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax & Income Tax" },
      points: [
        {
          ar: "ضريبة شركات: 19% على الأرباح حتى 50,000 جنيه، و25% فوق 250,000 جنيه، وإعفاء حدّي بكسر 3/200 بينهما يرفع النسبة الحدية الفعلية إلى 26.5%؛ والحدود تقسم بين الشركات المرتبطة.",
          en: "Corporation tax: 19% on profits up to GBP 50,000, 25% above GBP 250,000, and marginal relief at a 3/200 fraction between them, giving a 26.5% effective marginal rate; limits are shared between associated companies.",
        },
        {
          ar: "إقرار ضريبة الشركات CT600 خلال 12 شهراً من نهاية الفترة المحاسبية، والسداد بعد 9 أشهر ويوم واحد من نهايتها (والشركات الكبيرة تدفع على أقساط ربع سنوية مقدماً)، والحسابات لدى Companies House خلال 9 أشهر للشركات الخاصة.",
          en: "The CT600 return is due within 12 months of the accounting period end and payment 9 months and 1 day after it (large companies pay quarterly in advance); private-company accounts go to Companies House within 9 months.",
        },
        {
          ar: "ضريبة دخل الأفراد (إنجلترا وويلز وأيرلندا الشمالية): إعفاء شخصي 12,570 جنيهاً، ثم 20% حتى 50,270 و40% حتى 125,140 و45% فوق ذلك؛ واسكتلندا تضع شرائحها الخاصة.",
          en: "Personal income tax (England, Wales and Northern Ireland): personal allowance GBP 12,570, then 20% to GBP 50,270, 40% to GBP 125,140 and 45% above; Scotland sets its own bands.",
        },
        {
          ar: "صاحب العمل يخصم ضريبة الدخل والتأمين الوطني عبر PAYE في كل فترة دفع ويرسل بيانات RTI إلى HMRC في يوم الدفع أو قبله، ويسدد شهرياً بحلول 22 من الشهر التالي إلكترونياً.",
          en: "Employers deduct income tax and NICs through PAYE each pay period, send RTI data to HMRC on or before payday, and pay monthly by the 22nd of the following month electronically.",
        },
      ],
    },
    {
      id: "payroll-nics",
      title: { ar: "الرواتب والتأمين الوطني والمعاش", en: "Payroll, National Insurance & Pension" },
      points: [
        {
          ar: "تأمين وطني لصاحب العمل (Class 1 secondary) بنسبة 15% على الأجر فوق عتبة 5,000 جنيه سنوياً (417 جنيهاً شهرياً) بلا سقف، منذ أبريل 2025؛ وبدل توظيف Employment Allowance حتى 10,500 جنيه سنوياً للمنشآت المؤهلة.",
          en: "Employer National Insurance (Class 1 secondary) at 15% on pay above the GBP 5,000/year secondary threshold (GBP 417/month) with no upper limit, since April 2025; Employment Allowance up to GBP 10,500/year for eligible employers.",
        },
        {
          ar: "تأمين وطني للموظف بنسبة 8% على الأجر بين 12,570 و50,270 جنيهاً سنوياً (عتبة أولية 1,048 جنيهاً شهرياً)، و2% فوق حد الأرباح الأعلى 4,189 جنيهاً شهرياً.",
          en: "Employee NICs at 8% on pay between GBP 12,570 and GBP 50,270 a year (primary threshold GBP 1,048/month), and 2% above the upper earnings limit of GBP 4,189/month.",
        },
        {
          ar: "معاش الالتحاق التلقائي auto-enrolment: مساهمة إجمالية دنيا 8% من الأجر المؤهل، منها 3% على الأقل من صاحب العمل، للموظفين المؤهلين مع حق الانسحاب.",
          en: "Auto-enrolment pension: minimum total contribution 8% of qualifying earnings, at least 3% from the employer, for eligible staff who may opt out.",
        },
        {
          ar: "الحد الأدنى الوطني للأجور National Living Wage لمن هم 21 فأكثر 12.71 جنيهاً للساعة من أبريل 2026، وأجر مرض قانوني SSP ‏123.25 جنيهاً أسبوعياً من اليوم الأول منذ أبريل 2026.",
          en: "National Living Wage for ages 21+ is GBP 12.71/hour from April 2026, and Statutory Sick Pay is GBP 123.25/week payable from day one since April 2026.",
        },
      ],
    },
    {
      id: "labour-redundancy",
      title: { ar: "قانون العمل ونهاية الخدمة", en: "Labour Law & End of Service" },
      points: [
        {
          ar: "لا توجد مكافأة نهاية خدمة عامة على النمط الخليجي؛ الحماية تأتي من مهل الإخطار وحقوق الفصل وتعويض التسريح القانوني statutory redundancy عند إلغاء الوظيفة بعد سنتين خدمة.",
          en: "There is no general Gulf-style end-of-service gratuity; protection comes from notice periods, dismissal rights and statutory redundancy pay when a role is eliminated after two years' service.",
        },
        {
          ar: "تعويض التسريح القانوني: نصف أجر أسبوع عن كل سنة خدمة قبل سن 22، وأجر أسبوع بين 22 و40، وأجر أسبوع ونصف من 41، بحد أقصى 20 سنة وسقف أجر أسبوعي 751 جنيهاً من أبريل 2026 (حد أقصى 22,530 جنيهاً).",
          en: "Statutory redundancy pay: half a week's pay per year of service under age 22, one week aged 22–40, and one and a half weeks from 41, capped at 20 years and a weekly-pay cap of GBP 751 from April 2026 (maximum GBP 22,530).",
        },
        {
          ar: "مهلة إخطار قانونية دنيا من صاحب العمل: أسبوع بعد شهر خدمة ثم أسبوع عن كل سنة حتى 12 أسبوعاً؛ ومن الموظف أسبوع واحد كحد أدنى بعد شهر، والعقد قد يطيلها.",
          en: "Statutory minimum notice from the employer: one week after one month, then one week per year up to 12 weeks; from the employee, one week after one month, and the contract may lengthen both.",
        },
        {
          ar: "إجازة سنوية قانونية 5.6 أسبوع (28 يوماً لدوام 5 أيام) شاملة العطل الرسمية إن نص العقد، وساعات عمل قصوى 48 أسبوعياً في المتوسط مع حق الانسحاب الفردي كتابة.",
          en: "Statutory annual leave is 5.6 weeks (28 days for five-day workers), which may include bank holidays if the contract says so; working time averages at most 48 hours/week with an individual written opt-out.",
        },
      ],
    },
    {
      id: "e-invoicing-mtd",
      title: { ar: "الفوترة الإلكترونية وMaking Tax Digital", en: "E-Invoicing & Making Tax Digital" },
      points: [
        {
          ar: "حالياً لا إلزام عام بالفوترة الإلكترونية المنظمة بين الشركات، وPDF ما يزال فاتورة VAT صالحة؛ لكن سجلات VAT الرقمية وإرسال الإقرار ببرنامج متوافق إلزاميان ضمن Making Tax Digital لكل مسجل.",
          en: "There is currently no general structured B2B e-invoicing mandate and a PDF remains a valid VAT invoice, but digital VAT records and software filing are mandatory for every VAT-registered business under Making Tax Digital.",
        },
        {
          ar: "أعلنت الحكومة إلزام فواتير VAT إلكترونياً من 1 أبريل 2029 لإصدارها واستلامها بين الشركات والجهات العامة، بشبكة Peppol إطاراً أساسياً، والتفاصيل التشريعية تكتمل قبل ذلك.",
          en: "The government has announced mandatory e-invoicing for VAT invoices from 1 April 2029, to issue and receive between businesses and public bodies, with Peppol as the core framework and legislation completing before then.",
        },
        {
          ar: "Making Tax Digital لضريبة الدخل بدأ أبريل 2026 لأصحاب العمل الحر والملاك بدخل مؤهل فوق 50,000 جنيه، ويمتد إلى 30,000 في 2027 و20,000 في 2028 بتحديثات ربع سنوية رقمية.",
          en: "Making Tax Digital for Income Tax began in April 2026 for sole traders and landlords with qualifying income over GBP 50,000, extending to GBP 30,000 in 2027 and GBP 20,000 in 2028 with quarterly digital updates.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الإنجليزية هي لغة العقود والدفاتر والمراسلات الرسمية، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الإنجليزي عند أول ورود.",
          en: "English is the language of contracts, books and official correspondence. Your smart assistant addresses you in formal Arabic and explains each English term on first use.",
        },
        {
          ar: "المخاطبة المهنية بالاسم الأول شائعة سريعاً حتى مع المديرين، واللقب والاسم العائلي (Mr/Ms) للمراسلات الرسمية الأولى؛ ومسميات محاسبية شائعة: bookkeeper وmanagement accountant وfinancial controller، والمؤهلات المهنية ACA وACCA وCIMA.",
          en: "First names are used quickly at work, even with managers, with title and surname (Mr/Ms) for first formal correspondence; common roles are bookkeeper, management accountant and financial controller, and professional qualifications include ACA, ACCA and CIMA.",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT عبر Making Tax Digital", en: "VAT return via Making Tax Digital" }, cadence: { ar: "ربع سنوي غالباً", en: "Usually quarterly" }, note: { ar: "تقديم وسداد خلال شهر و7 أيام من نهاية الفترة", en: "File and pay within one month and 7 days of period end" } },
    { item: { ar: "بيانات رواتب RTI إلى HMRC", en: "RTI payroll submissions to HMRC" }, cadence: { ar: "عند كل دفع", en: "Every payday" }, note: { ar: "في يوم الدفع أو قبله", en: "On or before payday" } },
    { item: { ar: "سداد PAYE والتأمين الوطني", en: "PAYE and NICs payment" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول 22 من الشهر التالي إلكترونياً", en: "By the 22nd of the following month electronically" } },
    { item: { ar: "سداد ضريبة الشركات", en: "Corporation tax payment" }, cadence: { ar: "سنوي (أقساط للكبيرة)", en: "Annual (instalments for large companies)" }, note: { ar: "بعد 9 أشهر ويوم واحد من نهاية الفترة المحاسبية", en: "9 months and 1 day after the accounting period end" } },
    { item: { ar: "إقرار ضريبة الشركات CT600", en: "Corporation tax return CT600" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 12 شهراً من نهاية الفترة المحاسبية", en: "Within 12 months of the accounting period end" } },
    { item: { ar: "حسابات Companies House وبيان التأكيد", en: "Companies House accounts and confirmation statement" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "الحسابات خلال 9 أشهر من نهاية السنة المالية للشركات الخاصة", en: "Accounts within 9 months of year-end for private companies" } },
    { item: { ar: "تحديثات MTD لضريبة الدخل", en: "MTD for Income Tax updates" }, cadence: { ar: "ربع سنوي", en: "Quarterly" }, note: { ar: "لأصحاب الدخل المؤهل فوق الحدود المرحلية من أبريل 2026", en: "For qualifying income above the phased thresholds from April 2026" } },
  ],
};
