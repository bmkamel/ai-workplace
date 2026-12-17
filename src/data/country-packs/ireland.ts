/**
 * Ireland country pack — seventh Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany, the United Kingdom, France, the Netherlands, Spain and
 * Italy. Educational summary with official sources and a review date, not
 * tax advice. Figures reviewed 2026-12-17.
 */
import type { CountryPack } from "../country-packs";

export const IRELAND_PACK: CountryPack = {
  code: "IE",
  aliases: ["IE", "IRL", "Ireland", "Éire", "Eire", "أيرلندا", "جمهورية أيرلندا"],
  name: { ar: "أيرلندا", en: "Ireland" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ الحد الأقصى لمتوسط ساعات العمل 48 ساعة أسبوعياً، وعشرة أيام عطل رسمية public holidays في السنة",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with a maximum average working week of 48 hours and ten public holidays a year",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "Revenue — مصلحة الإيرادات الأيرلندية", url: "https://www.revenue.ie" },
    { label: "Department of Social Protection — وزارة الحماية الاجتماعية (PRSI)", url: "https://www.gov.ie/en/department-of-social-protection/" },
    { label: "Workplace Relations Commission — لجنة علاقات العمل", url: "https://www.workplacerelations.ie" },
    { label: "Companies Registration Office — مكتب تسجيل الشركات", url: "https://www.cro.ie" },
    { label: "MyFutureFund — نظام التقاعد بالتسجيل التلقائي", url: "https://www.myfuturefund.ie" },
  ],
  coaNotes: [
    {
      ar: "لا خطة حسابات إلزامية موحدة؛ القوائم وفق FRS 102 (معيار المملكة المتحدة وأيرلندا) أو IFRS للشركات المدرجة والمجموعات الكبيرة، والمنصة تستخدم دليلها النموذجي في المحاكاة (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100) مع إظهار المصطلح الأيرلندي عند الشرح.",
      en: "There is no single mandatory chart of accounts; statements follow FRS 102 (the UK and Ireland standard) or IFRS for listed and large groups. BMK uses its model chart in simulation (input VAT 1150 / output VAT 2050 / receivables 1100) and shows the Irish term when explaining.",
    },
    {
      ar: "حسابا VAT منفصلان للمدخلات والمخرجات يرحلان إلى حساب رقابة VAT control account يطابق إقرار VAT3، وحسابات مستقلة لالتزامات PAYE وPRSI وUSC واشتراكات MyFutureFund لأن كلاً منها يورد لجهة وموعد مختلفين.",
      en: "Separate input and output VAT accounts clear to a VAT control account that reconciles to the VAT3 return, with distinct liability accounts for PAYE, PRSI, USC and MyFutureFund contributions because each is remitted to a different body on a different date.",
    },
    {
      ar: "تحفظ السجلات المحاسبية ست سنوات على الأقل، وتودع القوائم السنوية والإقرار السنوي annual return لدى مكتب تسجيل الشركات CRO خلال 56 يوماً من تاريخ الإقرار السنوي ARD، وفواتها تلغي إعفاء التدقيق للشركات الصغيرة.",
      en: "Accounting records are kept at least six years, and annual accounts with the annual return are filed at the Companies Registration Office (CRO) within 56 days of the annual return date (ARD); missing it loses the small-company audit exemption.",
    },
  ],
  simulation: {
    vatRatePercent: 23, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 12.5,
    corporateTaxNote: {
      ar: "ضريبة شركات 12.5% على دخل التجارة، و25% على الدخل غير التجاري كالإيجارات والاستثمار، وحد أدنى 15% للمجموعات الكبيرة الخاضعة للركيزة الثانية",
      en: "Corporation tax 12.5% on trading income and 25% on non-trading income such as rents and investment, with a 15% minimum for large groups under Pillar Two",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة VAT", en: "Value Added Tax (VAT)" },
      points: [
        {
          ar: "النسبة القياسية 23% على معظم السلع والخدمات، ونسبة مخفضة 13.5% للمطاعم والفنادق وبناء المساكن والوقود المنزلي وخدمات كثيرة، ونسبة ثانية 9% للصحف والدوريات والكتب الإلكترونية، ونسبة مواشي 4.8%، وصفر لكثير من الأغذية الأساسية وملابس الأطفال والأدوية الفموية والكتب المطبوعة؛ والصادرات والتوريدات داخل الاتحاد الأوروبي لعملاء مسجلين بنسبة صفر.",
          en: "Standard rate 23% on most goods and services; reduced 13.5% for restaurants, hotels, residential construction, domestic fuel and many services; a second reduced 9% for newspapers, periodicals and e-books; a livestock rate of 4.8%; and zero for many basic foods, children's clothing, oral medicines and printed books. Exports and intra-EU supplies to registered customers are zero-rated.",
        },
        {
          ar: "حدود التسجيل منذ يناير 2025: ‏42,500 يورو سنوياً لمن يقدم خدمات فقط، و85,000 يورو لمن يبيع سلعاً، فيسجل الخريج الحر عند تجاوز حده أو اختيارياً قبل ذلك لخصم ضريبة مدخلاته، ويحصل على رقم VAT يبدأ بـIE.",
          en: "Registration thresholds since January 2025 are EUR 42,500 a year for services only and EUR 85,000 for goods, so a freelance graduate registers on crossing the threshold, or voluntarily before it to deduct input VAT, receiving a VAT number starting with IE.",
        },
        {
          ar: "إقرار VAT3 كل شهرين عادة (يناير/فبراير، مارس/أبريل...) يقدم ويسدد بحلول 19 من الشهر التالي لنهاية الفترة، ويمتد إلى 23 لمن يقدم ويسدد عبر خدمة Revenue Online Service (ROS)، مع إقرار سنوي بتفاصيل التجارة Return of Trading Details.",
          en: "The VAT3 return is usually bi-monthly (January/February, March/April and so on), filed and paid by the 19th of the month after the period end, extended to the 23rd for those who file and pay through the Revenue Online Service (ROS), plus an annual Return of Trading Details.",
        },
        {
          ar: "خصم ضريبة المدخلات مشروط بفاتورة VAT مطابقة وباستخدام المشتريات في توريدات خاضعة؛ لا خصم لضريبة سيارات الركاب والضيافة والترفيه، والخدمات المعفاة كالمالية والطبية والتعليمية لا تمنح حق الخصم وتقتضي توزيعاً نسبياً.",
          en: "Input-VAT deduction requires a compliant VAT invoice and use of the purchases in taxable supplies; there is no deduction for VAT on passenger cars, hospitality or entertainment, and exempt supplies such as financial, medical and education services give no deduction and require apportionment.",
        },
        {
          ar: "أيرلندا داخل السوق الأوروبية: التوريدات بين الشركات إلى دول الاتحاد بنسبة صفر برقم VAT صالح للعميل وقائمة مبيعات EC Sales List، والخدمات بين الشركات تخضع غالباً لقاعدة مكان العميل مع آلية الاحتساب العكسي reverse charge، وحركة السلع توثق بإقرارات Intrastat عند تجاوز الحدود.",
          en: "Ireland is inside the EU market: B2B supplies to other EU states are zero-rated with a valid customer VAT number and an EC Sales List, B2B services generally follow the customer-location rule with reverse charge, and goods movements are reported on Intrastat returns above the thresholds.",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax & Income Tax" },
      points: [
        {
          ar: "ضريبة الشركات 12.5% على دخل التجارة trading income و25% على الدخل غير التجاري كالإيجارات والفوائد والاستثمار، وحد أدنى فعلي 15% للمجموعات الكبيرة بإيرادات 750 مليون يورو فأكثر تحت قواعد الركيزة الثانية، فتصنيف الدخل تجارياً أو غير تجاري هو أول قرار محاسبي.",
          en: "Corporation tax is 12.5% on trading income and 25% on non-trading income such as rents, interest and investment, with a 15% effective minimum for large groups with revenue of EUR 750 million or more under Pillar Two — so classifying income as trading or non-trading is the first accounting decision.",
        },
        {
          ar: "يقدم إقرار ضريبة الشركات CT1 إلكترونياً عبر ROS بحلول 23 من الشهر التاسع بعد نهاية الفترة المحاسبية، وتسدد دفعات مقدمة preliminary tax على دفعتين للشركات الكبيرة (الشهر السادس والحادي عشر) أو دفعة واحدة للصغيرة، ثم تسوى في الرصيد.",
          en: "The corporation-tax return (CT1) is filed electronically through ROS by the 23rd of the ninth month after the accounting period ends, with preliminary tax in two instalments for large companies (months six and eleven) or one for small companies, settled against the balance.",
        },
        {
          ar: "ضريبة دخل الأفراد بنسبتين 20% و40% فوق حد يختلف بالحالة الاجتماعية، تحجز من الراتب بنظام PAYE وفق إشعار Revenue Payroll Notification، وتضاف رسوم اجتماعية شاملة USC بنسب 0.5% و2% و3% و8% على شرائح 2026 (أول 12,012 ثم 16,688 ثم 41,344 يورو) لمن تجاوز دخله 13,000 يورو سنوياً.",
          en: "Personal income tax has two rates, 20% and 40% above a cut-off that varies by marital status, withheld from pay under PAYE using the Revenue Payroll Notification. The Universal Social Charge (USC) adds 0.5%, 2%, 3% and 8% on the 2026 bands (first EUR 12,012, then EUR 16,688, then EUR 41,344) for anyone earning over EUR 13,000 a year.",
        },
        {
          ar: "للوافدين المؤهلين إعفاء مهمة خاصة SARP: تخفيض 30% من دخل العمل فوق 100,000 يورو حتى 1,000,000 يورو لخمس سنوات بشروط انتقال صاحب العمل، وهو من أهم ما يجب شرحه للخريج الأجنبي قبل قبول عرض عمل.",
          en: "Qualifying incomers may use the Special Assignee Relief Programme (SARP): a 30% deduction on employment income above EUR 100,000 up to EUR 1,000,000 for five years, subject to employer-relocation conditions — essential for a foreign graduate to understand before accepting an offer.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب وPRSI والتقاعد التلقائي", en: "Payroll, PRSI & Auto-Enrolment" },
      points: [
        {
          ar: "اشتراك التأمين الاجتماعي المرتبط بالأجر PRSI للفئة A الأكثر شيوعاً منذ أكتوبر 2026: صاحب العمل 11.40% على الأجر الأسبوعي فوق 552 يورو (9.15% حتى هذا الحد)، والموظف 4.35% فوق 352 يورو أسبوعياً مع ائتمان متناقص حتى 424 يورو، وبلا سقف للأجر الخاضع، فيراجع جدول الفئات قبل أي حساب.",
          en: "Pay Related Social Insurance (PRSI) for the most common Class A since October 2026 is employer 11.40% on weekly pay above EUR 552 (9.15% up to that level) and employee 4.35% above EUR 352 a week with a tapered credit up to EUR 424, with no ceiling on contributory pay — so the class table is checked before any calculation.",
        },
        {
          ar: "منذ 1 يناير 2026 نظام تقاعد بالتسجيل التلقائي MyFutureFund لمن عمره 23–60 ودخله فوق 20,000 يورو ولا يدفع في معاش مؤهل عبر الرواتب: الموظف 1.5% وصاحب العمل 1.5% والدولة 0.5% في 2026–2028 على أجر حتى 80,000 يورو، وترتفع النسب تدريجياً حتى 6%/6%/2% من 2035، فيضيف صاحب العمل 1.5% إلى كلفة الأجر التدريبية.",
          en: "Since 1 January 2026 the MyFutureFund auto-enrolment pension covers employees aged 23–60 earning over EUR 20,000 who are not paying into a qualifying pension through payroll: employee 1.5%, employer 1.5% and State 0.5% in 2026–2028 on pay up to EUR 80,000, rising gradually to 6%/6%/2% from 2035 — so the employer adds 1.5% to the training cost of pay.",
        },
        {
          ar: "الحد الأدنى الوطني للأجر 14.15 يورو في الساعة في 2026 لمن بلغ 20 عاماً، مع نسب مخفضة لمن دون ذلك، ويدفع الأجر غالباً شهرياً بلا شهر ثالث عشر إلزامي، فتحدد المكافآت والإضافي بالعقد وسياسة المنشأة.",
          en: "The national minimum wage is EUR 14.15 an hour in 2026 for workers aged 20 and over, with reduced rates below that age. Pay is usually monthly with no mandatory thirteenth month, so bonuses and overtime are set by contract and employer policy.",
        },
        {
          ar: "يرسل صاحب العمل إقرار رواتب payroll submission إلى Revenue عند كل دفعة أجر أو قبلها، ويصدر بيان شهري يصبح إقراره بحلول 14 من الشهر التالي، ويسدد PAYE وPRSI وUSC بحلول 14 أو 23 عبر ROS، ويصدر للموظف كشف راتب payslip يبين بنود الأجر والخصومات وصافي المستحق.",
          en: "The employer sends a payroll submission to Revenue on or before each payday; a monthly statement becomes the statutory return by the 14th of the following month, and PAYE, PRSI and USC are paid by the 14th, or the 23rd through ROS. The employee receives a payslip showing pay items, deductions and net pay.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل وتعويض التسريح القانوني", en: "Labour Law & Statutory Redundancy" },
      points: [
        {
          ar: "لا مكافأة نهاية خدمة عامة في أيرلندا؛ عند إلغاء الوظيفة redundancy يستحق الموظف المؤهل بعد 104 أسابيع خدمة متصلة تعويض تسريح قانوني statutory redundancy: أجر أسبوعين عن كل سنة خدمة زائد أجر أسبوع إضافي، بسقف 600 يورو للأجر الأسبوعي، وهو معفى من الضريبة، فيحسب بسقف الأسبوع لا بالراتب الكامل.",
          en: "Ireland has no general end-of-service gratuity; when a job is made redundant, an eligible employee with 104 weeks of continuous service is entitled to statutory redundancy pay of two weeks' pay for every year of service plus one additional week, capped at EUR 600 of weekly pay and tax-free — so it is computed on the capped week, not full salary.",
        },
        {
          ar: "الحد الأدنى القانوني للإشعار من صاحب العمل يتدرج بالخدمة: أسبوع بعد 13 أسبوعاً، وأسبوعان من سنتين إلى خمس، وأربعة أسابيع من خمس إلى عشر، وستة من عشر إلى خمس عشرة، وثمانية بعد خمس عشرة سنة، ويجوز للعقد أن يزيد ولا أن ينقص.",
          en: "Statutory minimum notice from the employer rises with service: one week after 13 weeks, two weeks from two to five years, four weeks from five to ten, six from ten to fifteen, and eight after fifteen years; a contract may give more, never less.",
        },
        {
          ar: "إجازة سنوية مدفوعة لا تقل عن أربعة أسابيع عمل، زائد عشرة أيام عطل رسمية public holidays يستحق عنها أجر يوم أو يوم إجازة بديل، فتدار أرصدتها ومستحقاتها محاسبياً بدقة عند إقفال السنة.",
          en: "Paid annual leave is at least four working weeks, plus ten public holidays carrying a day's pay or a substitute day off, so leave balances and accruals need precise accounting at year-end.",
        },
        {
          ar: "الفصل غير العادل unfair dismissal يعوض غالباً حتى أجر سنتين بحسب الخسارة، وتفصل فيه لجنة علاقات العمل WRC، فتفحص كل حالة إنهاء بمرجعها لا بقاعدة واحدة، وتوثق التسوية النهائية بنداً بنداً.",
          en: "Unfair dismissal is generally compensated up to two years' pay based on loss, adjudicated by the Workplace Relations Commission (WRC), so each termination is checked against its own rules rather than one formula, and the final settlement is documented line by line.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية وتحديث VAT", en: "E-Invoicing & VAT Modernisation" },
      points: [
        {
          ar: "لا إلزام عاماً بعد بالفاتورة الإلكترونية المنظمة في المعاملات المحلية، لكن خطة Revenue لتحديث VAT على مراحل: من 1 نوفمبر 2028 تلزم الشركات الكبيرة المسجلة بإصدار فواتير إلكترونية منظمة B2B محلياً وإبلاغ بياناتها لحظياً ويلزم كل منشأة أن تكون قادرة على الاستلام، ومن 1 نوفمبر 2029 يمتد الإلزام لمن يتعامل داخل الاتحاد الأوروبي، ومن 1 يوليو 2030 تطبق قواعد ViDA الأوروبية على المعاملات العابرة للحدود.",
          en: "There is no general domestic mandate yet for structured e-invoicing, but Revenue's VAT Modernisation plan is phased: from 1 November 2028 large VAT-registered corporates must issue structured domestic B2B e-invoices and report their data in real time, and every business must be able to receive them; from 1 November 2029 the obligation extends to businesses trading within the EU; and from 1 July 2030 the EU ViDA rules apply to cross-border transactions.",
        },
        {
          ar: "شبكة Peppol هي قناة الإرسال الافتراضية والإبلاغ الإلزامية إلى Revenue بصيغة EN 16931، وهي مستخدمة أصلاً في فواتير القطاع العام، فيهيئ المحاسب نظام الفوترة لاستلام Peppol قبل 2028 لا عند حلول الإلزام.",
          en: "The Peppol network is the default transmission channel and the mandated reporting route to Revenue in EN 16931 format, already used for public-sector invoices, so the accountant prepares the invoicing system to receive Peppol before 2028, not when the mandate lands.",
        },
        {
          ar: "حتى حلول الإلزام، فاتورة VAT الصحيحة تحمل رقم VAT للمورد وتاريخ الإصدار ورقماً متسلسلاً ووصف التوريد ونسبته ومبلغ الضريبة، وتحفظ السجلات إلكترونياً ست سنوات، وغياب فاتورة مطابقة يفقد حق خصم ضريبة المدخلات.",
          en: "Until the mandate arrives, a valid VAT invoice carries the supplier's VAT number, issue date, sequential number, description of the supply, its rate and the tax amount; records are kept electronically for six years, and a missing compliant invoice loses the input-VAT deduction.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الإنجليزية لغة العقود والإقرارات والمراسلات الرسمية، والأيرلندية لغة رسمية تظهر في أسماء الجهات، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الأيرلندي عند أول ورود.",
          en: "English is the language of contracts, returns and official correspondence, with Irish as an official language appearing in agency names. Your smart assistant addresses you in formal Arabic and explains each Irish term on first use.",
        },
        {
          ar: "المخاطبة المهنية تبدأ بالاسم الأول غالباً حتى مع المديرين، وتبقى الألقاب Mr أو Ms مع الاسم العائلي في المراسلات الأولى والرسمية؛ ومسميات محاسبية شائعة: accountant وfinancial controller وfinance director، والمؤهلات المهنية ACA وACCA وCIMA وCPA Ireland.",
          en: "Professional address usually starts with first names, even with managers, while Mr or Ms with surname remains for first and formal correspondence; common roles are accountant, financial controller and finance director, and the professional qualifications are ACA, ACCA, CIMA and CPA Ireland.",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار رواتب payroll submission لدى Revenue", en: "Payroll submission to Revenue" }, cadence: { ar: "عند كل دفعة أجر", en: "Every payday" }, note: { ar: "يرسل عند الدفع أو قبله، والبيان الشهري يصبح الإقرار بحلول 14 من الشهر التالي", en: "Sent on or before payment; the monthly statement becomes the return by the 14th of the following month" } },
    { item: { ar: "سداد PAYE وPRSI وUSC", en: "PAYE, PRSI and USC payment" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول 14 من الشهر التالي، أو 23 عبر ROS", en: "By the 14th of the following month, or the 23rd through ROS" } },
    { item: { ar: "إقرار VAT3 وسداده", en: "VAT3 return and payment" }, cadence: { ar: "كل شهرين غالباً", en: "Usually bi-monthly" }, note: { ar: "بحلول 19 من الشهر التالي لنهاية الفترة، أو 23 عبر ROS", en: "By the 19th of the month after the period end, or the 23rd through ROS" } },
    { item: { ar: "دفعات ضريبة الشركات المقدمة preliminary tax", en: "Corporation-tax preliminary payments" }, cadence: { ar: "دفعة أو دفعتان سنوياً", en: "One or two a year" }, note: { ar: "الشهر الحادي عشر للصغيرة، والسادس والحادي عشر للكبيرة", en: "Month eleven for small companies; months six and eleven for large" } },
    { item: { ar: "إقرار ضريبة الشركات CT1 عبر ROS", en: "Corporation-tax return CT1 via ROS" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "بحلول 23 من الشهر التاسع بعد نهاية الفترة المحاسبية", en: "By the 23rd of the ninth month after the accounting period ends" } },
    { item: { ar: "القوائم السنوية والإقرار السنوي لدى CRO", en: "Annual accounts and annual return at the CRO" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 56 يوماً من تاريخ الإقرار السنوي ARD", en: "Within 56 days of the annual return date (ARD)" } },
  ],
};
