/**
 * Netherlands country pack — fourth Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany, the United Kingdom and France. Educational summary with
 * official sources and a review date, not tax advice. Figures reviewed
 * 2026-12-17 for the European Netherlands; Bonaire, Sint Eustatius and Saba
 * apply a different tax system.
 */
import type { CountryPack } from "../country-packs";

export const NETHERLANDS_PACK: CountryPack = {
  code: "NL",
  aliases: ["NL", "NLD", "Netherlands", "Holland", "هولندا", "مملكة هولندا", "الأراضي المنخفضة"],
  name: { ar: "هولندا", en: "Netherlands" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ الدوام الكامل الشائع 36–40 ساعة أسبوعياً والعمل الجزئي واسع الانتشار ومحمي قانوناً",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with full-time work commonly 36–40 hours a week and part-time work widespread and legally protected",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "Belastingdienst — إدارة الضرائب والجمارك الهولندية", url: "https://www.belastingdienst.nl" },
    { label: "business.gov.nl — بوابة الحكومة للأعمال", url: "https://business.gov.nl" },
    { label: "KVK — غرفة التجارة والسجل التجاري", url: "https://www.kvk.nl" },
    { label: "Rijksoverheid — الحد الأدنى للأجور وتعويض الانتقال", url: "https://www.rijksoverheid.nl" },
    { label: "UWV — تأمينات الموظفين وإعانات البطالة", url: "https://www.uwv.nl" },
    { label: "Raad voor de Jaarverslaggeving (RJ) — إرشادات التقارير السنوية", url: "https://www.rjnet.nl" },
  ],
  coaNotes: [
    {
      ar: "لا مخطط حسابات إلزامي موحد؛ الدفاتر وفق القانون المدني الهولندي وإرشادات RJ أو IFRS للمجموعات المدرجة، مع مخطط مرجعي قطاعي RGS تستخدمه برامج المحاسبة لربط الحسابات بالإقرارات؛ والمنصة تستخدم دليلها النموذجي في المحاكاة (btw مدخلات 1150 / مخرجات 2050 / ذمم 1100).",
      en: "No single mandatory chart of accounts; books follow the Dutch Civil Code with RJ guidelines or IFRS for listed groups, and accounting software maps accounts to returns through the RGS reference chart. BMK uses its model chart in simulation (input btw 1150 / output btw 2050 / receivables 1100).",
    },
    {
      ar: "حسابات مستقلة لضريبة القيمة المضافة btw المحصلة والقابلة للخصم voorbelasting، وضريبة الشركات vennootschapsbelasting، وضرائب الرواتب loonheffingen المحتجزة من الموظفين، وبدل الإجازة vakantiegeld المستحق بنسبة 8% غالباً.",
      en: "Separate accounts for output btw and deductible input btw (voorbelasting), corporation tax (vennootschapsbelasting), payroll taxes withheld from employees (loonheffingen), and the holiday allowance (vakantiegeld) accrued at usually 8%.",
    },
    {
      ar: "تحفظ السجلات المحاسبية سبع سنوات على الأقل، ويجب أن تتيح المحاسبة الرقمية ملف تدقيق XML Auditfile Financieel (XAF) عند طلب إدارة الضرائب، وتودع الحسابات السنوية لدى السجل التجاري KVK خلال اثني عشر شهراً كحد أقصى من نهاية السنة المالية.",
      en: "Accounting records are kept at least seven years, digital bookkeeping must be able to produce the XML Auditfile Financieel (XAF) when the tax administration asks, and annual accounts are deposited with the KVK trade register within twelve months at most of the financial year-end.",
    },
  ],
  simulation: {
    vatRatePercent: 21, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 25.8,
    corporateTaxNote: {
      ar: "نسبة 19% على أول 200,000 يورو من الربح الخاضع، و25.8% على ما زاد عليها",
      en: "19% on the first EUR 200,000 of taxable profit and 25.8% on the excess",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة btw", en: "Value Added Tax (btw)" },
      points: [
        {
          ar: "النسبة العامة 21% على معظم السلع والخدمات، ونسبة مخفضة 9% للمواد الغذائية والأدوية والكتب والصحف ونقل الركاب والمطاعم والثقافة والرياضة، ونسبة صفر للصادرات والتوريدات داخل الاتحاد الأوروبي لعملاء مسجلين؛ ومن 1 يناير 2026 انتقلت الإقامة الفندقية قصيرة الأجل من 9% إلى 21% وبقيت مواقع التخييم عند 9%.",
          en: "Standard rate 21% on most goods and services; reduced 9% for food, medicines, books, newspapers, passenger transport, restaurants, culture and sport; zero rate for exports and intra-EU supplies to registered customers. Since 1 January 2026 short-stay hotel accommodation moved from 9% to 21%, while camping pitches stayed at 9%.",
        },
        {
          ar: "نظام المنشآت الصغيرة kleineondernemersregeling (KOR) اختياري: من لا يتجاوز رقم أعماله في هولندا 20,000 يورو سنوياً يعفى من تحصيل btw ومن الإقرار ولا يخصم ضريبة المدخلات، ويقدم الطلب قبل أربعة أسابيع على الأقل من بداية فترة الإقرار، وتجاوز السقف ينهي الإعفاء فوراً.",
          en: "The small-business scheme (kleineondernemersregeling, KOR) is optional: turnover in the Netherlands of at most EUR 20,000 a year exempts the business from charging btw and filing returns, with no input-btw deduction; application is at least four weeks before the return period starts, and exceeding the ceiling ends the exemption immediately.",
        },
        {
          ar: "إقرار btw ربع سنوي غالباً، ويقدم ويسدد إلكترونياً بحلول آخر يوم من الشهر التالي للربع (30 أبريل و31 يوليو و31 أكتوبر و31 يناير)، وقد تفرض الإدارة الإقرار الشهري عند كبر المبالغ أو التأخر المتكرر.",
          en: "The btw return is usually quarterly, filed and paid online by the last day of the month after the quarter (30 April, 31 July, 31 October, 31 January); the administration may impose monthly filing for large amounts or repeated lateness.",
        },
        {
          ar: "خصم ضريبة المدخلات voorbelasting مشروط بفاتورة مطابقة تحمل رقم btw للمورد والعميل، وضريبة نفقات الطعام والشراب في المطاعم والضيافة مقيدة الخصم غالباً، والتوريدات المعفاة كالخدمات المالية والصحية لا تمنح حق الخصم.",
          en: "Input-btw deduction (voorbelasting) requires a compliant invoice with supplier and customer btw numbers; btw on restaurant food, drink and hospitality is largely blocked, and exempt supplies such as financial and healthcare services give no deduction right.",
        },
        {
          ar: "هولندا داخل السوق الأوروبية: التوريدات بين الشركات إلى دول الاتحاد بنسبة صفر برقم btw صالح للعميل وقائمة مبيعات أوروبية opgaaf ICP، والخدمات بين الشركات تخضع غالباً لقاعدة مكان العميل مع آلية الاحتساب العكسي verleggingsregeling.",
          en: "The Netherlands is inside the EU market: B2B supplies to other EU states are zero-rated with a valid customer btw number and an EU sales listing (opgaaf ICP), and B2B services generally follow the customer-location rule with reverse charge (verleggingsregeling).",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax (Vpb) & Income Tax" },
      points: [
        {
          ar: "ضريبة الشركات vennootschapsbelasting بشريحتين: 19% على أول 200,000 يورو من الربح الخاضع، و25.8% على ما زاد عليها، وهي شريحة لا عتبة، فالجزء الأول يبقى عند 19% مهما كبر الربح.",
          en: "Corporation tax (vennootschapsbelasting) has two brackets: 19% on the first EUR 200,000 of taxable profit and 25.8% on the excess — a bracket, not a threshold, so the first part stays at 19% however large the profit.",
        },
        {
          ar: "يقدم إقرار ضريبة الشركات إلكترونياً خلال خمسة أشهر من نهاية السنة المالية (1 يونيو للسنة المنتهية في 31 ديسمبر) ما لم يمنح تأجيل، وتسدد دفعات مقدمة على أساس تقييم مؤقت voorlopige aanslag ثم يسوى الرصيد.",
          en: "The corporation-tax return is filed online within five months of the financial year-end (1 June for a 31 December year-end) unless deferral is granted, with advance payments under a provisional assessment (voorlopige aanslag) and the balance settled afterwards.",
        },
        {
          ar: "ضريبة دخل الأفراد على الأجر والعمل في الصندوق الأول box 1 تصاعدية: 35.75% حتى 38,883 يورو و37.56% حتى 78,426 يورو و49.5% فوقها في 2026، وتشمل الشريحة الأولى أقساط التأمينات الوطنية، ويحجزها صاحب العمل شهرياً ضمن ضرائب الرواتب.",
          en: "Personal income tax on wages and work in box 1 is progressive: 35.75% up to EUR 38,883, 37.56% up to EUR 78,426 and 49.5% above in 2026, with the first bracket including national-insurance premiums, withheld monthly by the employer within payroll taxes.",
        },
        {
          ar: "للموظفين الوافدين المؤهلين نظام 30% ruling يمنح بدلاً معفى من الضريبة حتى 30% من الأجر في 2026 (27% من 2027) بشروط راتب وخبرة، وهو من أهم ما يجب شرحه للخريج الأجنبي قبل قبول عرض عمل.",
          en: "Qualifying incoming employees may use the 30% ruling, a tax-free allowance of up to 30% of pay in 2026 (27% from 2027) subject to salary and expertise conditions — essential for a foreign graduate to understand before accepting an offer.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب والتأمينات الاجتماعية", en: "Payroll & Social Insurance" },
      points: [
        {
          ar: "أقساط تأمينات الموظفين werknemersverzekeringen على صاحب العمل أساساً: بطالة WW وعجز WIA ومساهمة قانون الرعاية الصحية Zvw، وتقارب مجتمعة نحو 20% من الأجر الخاضع كنسبة تدريبية قبل التقاعد القطاعي، ويسددها مع ضرائب الرواتب loonheffingen بإقرار شهري loonaangifte.",
          en: "Employee-insurance premiums (werknemersverzekeringen) fall mainly on the employer — unemployment (WW), disability (WIA) and the healthcare contribution (Zvw) — together roughly 20% of contributory pay as a training rate before sector pension, paid with payroll taxes (loonheffingen) through the monthly payroll return (loonaangifte).",
        },
        {
          ar: "لا قسط اجتماعي منفصلاً يخصم من الموظف كما في فرنسا وألمانيا؛ أقساط التأمينات الوطنية AOW وANW وWlz مدمجة في الشريحة الأولى لضريبة الدخل، فيظهر في قسيمة الراتب خصم واحد لضرائب الرواتب غالباً.",
          en: "There is no separate employee social premium as in France or Germany; national-insurance premiums (AOW, ANW, Wlz) are built into the first income-tax bracket, so the payslip usually shows one payroll-tax deduction.",
        },
        {
          ar: "بدل الإجازة vakantiegeld حق قانوني لا يقل عن 8% من الأجر السنوي، يستحق شهرياً ويدفع غالباً في مايو، ويجب إظهاره مستحقاً في الحسابات لا مصروفاً عند الدفع فقط.",
          en: "The holiday allowance (vakantiegeld) is a statutory entitlement of at least 8% of annual pay, accruing monthly and usually paid in May, and must be accrued in the accounts rather than expensed only when paid.",
        },
        {
          ar: "الحد الأدنى القانوني للأجور بالساعة لمن بلغ 21 عاماً: 14.99 يورو إجمالياً من 1 يوليو 2026، ولا حد شهرياً موحداً لأن الأجر الشهري يتبع ساعات العقد، ويحدث الحد مرتين سنوياً في يناير ويوليو.",
          en: "The statutory hourly minimum wage for workers aged 21 and over is EUR 14.99 gross from 1 July 2026, with no single monthly minimum because monthly pay follows contracted hours; the rate is indexed twice a year, in January and July.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل ونهاية الخدمة", en: "Labour Law & End of Service" },
      points: [
        {
          ar: "لا مكافأة نهاية خدمة عامة على النمط الخليجي؛ الحماية تأتي من عقد دائم vast contract وإجراءات فصل صارمة عبر UWV أو المحكمة، وتعويض الانتقال transitievergoeding، وإعانات البطالة WW.",
          en: "There is no general Gulf-style end-of-service gratuity; protection comes from the permanent contract (vast contract), strict dismissal routes through UWV or the court, the transition payment (transitievergoeding), and WW unemployment benefits.",
        },
        {
          ar: "تعويض الانتقال transitievergoeding يستحق من أول يوم عمل عند إنهاء صاحب العمل للعقد: ثلث أجر شهري عن كل سنة خدمة، بسقف 102,000 يورو في 2026 أو أجر سنة كاملة إن كان أعلى.",
          en: "The transition payment (transitievergoeding) accrues from the first day of work when the employer ends the contract: one third of a month's pay per year of service, capped at EUR 102,000 in 2026 or one annual salary if higher.",
        },
        {
          ar: "مهلة إخطار صاحب العمل القانونية تتدرج مع الأقدمية: شهر واحد لأقل من 5 سنوات، وشهران من 5 إلى 10، وثلاثة من 10 إلى 15، وأربعة أشهر من 15 سنة فأكثر، والاتفاقية الجماعية CAO قد تعدلها.",
          en: "The employer's statutory notice period rises with service: one month under 5 years, two months from 5 to 10, three from 10 to 15, and four months from 15 years, and the collective agreement (CAO) may vary it.",
        },
        {
          ar: "إجازة سنوية مدفوعة لا تقل عن أربعة أمثال ساعات العمل الأسبوعية (20 يوماً لدوام كامل من خمسة أيام)، وتتقادم الإجازة القانونية بعد ستة أشهر من نهاية سنة الاستحقاق ما لم يتعذر أخذها، فتدار أرصدة الإجازات محاسبياً بدقة.",
          en: "Paid annual leave is at least four times the weekly working hours (20 days for a five-day full-time week), and statutory leave expires six months after the accrual year unless taking it was not reasonably possible, so leave balances need precise accounting.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية والإبلاغ الإلكتروني", en: "E-Invoicing & E-Reporting" },
      points: [
        {
          ar: "الفوترة الإلكترونية المنظمة إلزامية في التعامل مع الحكومة المركزية عبر شبكة Peppol بصيغة UBL، بينما لا إلزام عاماً بعد بين الشركات الخاصة، ويقبل PDF بالبريد فاتورة إلكترونية بالمعنى القانوني الحالي متى حفظت أصالتها وسلامتها.",
          en: "Structured e-invoicing is mandatory for supplies to central government through the Peppol network in UBL format, while there is no general B2B mandate yet, and an emailed PDF counts as an electronic invoice under current law if authenticity and integrity are preserved.",
        },
        {
          ar: "حزمة الاتحاد الأوروبي VAT in the Digital Age (ViDA) ستفرض الفوترة الإلكترونية المنظمة والإبلاغ الرقمي للمعاملات داخل الاتحاد من 2030، فتبنى الأنظمة من الآن على Peppol وUBL لا على PDF وحده.",
          en: "The EU VAT in the Digital Age (ViDA) package will require structured e-invoicing and digital reporting for intra-EU transactions from 2030, so systems should be built on Peppol and UBL now rather than PDF alone.",
        },
        {
          ar: "كل فاتورة btw يجب أن تحمل رقم الفاتورة التسلسلي وتاريخها ورقمي btw للمورد والعميل ونسبة الضريبة ومبلغها، وتصدر بحلول اليوم الخامس عشر من الشهر التالي للتوريد.",
          en: "Every btw invoice must carry a sequential invoice number, date, supplier and customer btw numbers, the rate and the tax amount, and be issued by the fifteenth day of the month after the supply.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الهولندية لغة العقود والإقرارات والمراسلات الرسمية، والإنجليزية منتشرة جداً في الشركات الدولية، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الهولندي عند أول ورود.",
          en: "Dutch is the language of contracts, returns and official correspondence, and English is very widespread in international companies. Your smart assistant addresses you in formal Arabic and explains each Dutch term on first use.",
        },
        {
          ar: "المخاطبة المهنية مباشرة وصريحة: تبدأ رسمية بصيغة u ولقب meneer أو mevrouw مع الاسم العائلي، وتنتقل سريعاً غالباً إلى je والاسم الأول باتفاق ضمني؛ ومسميات محاسبية شائعة: boekhouder وassistent-accountant وcontroller، والمؤهلان المهنيان AA وRA.",
          en: "Professional address is direct: it starts formally with u and meneer or mevrouw plus surname, and often moves quickly to je and first names by implicit agreement; common roles are boekhouder, assistent-accountant and controller, and the professional qualifications are AA and RA.",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار btw وقائمة المبيعات الأوروبية ICP", en: "btw return and EU sales listing (ICP)" }, cadence: { ar: "ربع سنوي غالباً", en: "Usually quarterly" }, note: { ar: "تقديم وسداد بحلول آخر يوم من الشهر التالي للربع", en: "Filed and paid by the last day of the month after the quarter" } },
    { item: { ar: "إقرار ضرائب الرواتب loonaangifte", en: "Payroll tax return (loonaangifte)" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول آخر يوم من الشهر التالي لفترة الراتب مع السداد", en: "By the last day of the month after the pay period, with payment" } },
    { item: { ar: "دفعات ضريبة الشركات المقدمة", en: "Corporation-tax advance payments" }, cadence: { ar: "شهري غالباً", en: "Usually monthly" }, note: { ar: "على أساس التقييم المؤقت ثم تسوية الرصيد", en: "Under the provisional assessment, balance settled afterwards" } },
    { item: { ar: "إقرار ضريبة الشركات vennootschapsbelasting", en: "Corporation-tax return (vennootschapsbelasting)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال خمسة أشهر من نهاية السنة المالية ما لم يمنح تأجيل", en: "Within five months of the financial year-end unless deferral is granted" } },
    { item: { ar: "إيداع الحسابات السنوية لدى KVK", en: "Annual accounts deposit at KVK" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال اثني عشر شهراً كحد أقصى من نهاية السنة المالية", en: "Within twelve months at most of the financial year-end" } },
    { item: { ar: "دفع بدل الإجازة vakantiegeld", en: "Holiday allowance payment (vakantiegeld)" }, cadence: { ar: "سنوي غالباً", en: "Usually annual" }, note: { ar: "يستحق 8% شهرياً ويدفع في مايو غالباً", en: "Accrues at 8% monthly, usually paid in May" } },
  ],
};
