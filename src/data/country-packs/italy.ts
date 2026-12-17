/**
 * Italy country pack — sixth Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany, the United Kingdom, France, the Netherlands and Spain.
 * Educational summary with official sources and a review date, not tax
 * advice. Figures reviewed 2026-12-17.
 */
import type { CountryPack } from "../country-packs";

export const ITALY_PACK: CountryPack = {
  code: "IT",
  aliases: ["IT", "ITA", "Italy", "Italia", "إيطاليا", "الجمهورية الإيطالية"],
  name: { ar: "إيطاليا", en: "Italy" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ الدوام العادي 40 ساعة أسبوعياً بحد أقصى 48 ساعة في المتوسط شاملاً الإضافي، وإغلاق أغسطس ferie شائع في الصناعة والمكاتب",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with a normal 40-hour week and a maximum of 48 hours averaged including overtime, and August closures (ferie) common in industry and offices",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "Agenzia delle Entrate — وكالة الإيرادات الإيطالية", url: "https://www.agenziaentrate.gov.it" },
    { label: "INPS — المعهد الوطني للضمان الاجتماعي", url: "https://www.inps.it" },
    { label: "INAIL — المعهد الوطني للتأمين ضد حوادث العمل", url: "https://www.inail.it" },
    { label: "Ministero del Lavoro e delle Politiche Sociali — وزارة العمل", url: "https://www.lavoro.gov.it" },
    { label: "OIC — هيئة المحاسبة الإيطالية ومعاييرها", url: "https://www.fondazioneoic.eu" },
  ],
  coaNotes: [
    {
      ar: "لا خطة حسابات إلزامية موحدة على النمط الإسباني؛ القوائم وفق القانون المدني ومعايير OIC (أو IFRS للشركات المدرجة والمجموعات الكبيرة)، والمنصة تستخدم دليلها النموذجي في المحاكاة (IVA مدخلات 1150 / مخرجات 2050 / ذمم 1100) مع إظهار المصطلح الإيطالي عند الشرح.",
      en: "There is no single mandatory chart of accounts as in Spain; statements follow the Civil Code and OIC standards (or IFRS for listed and large groups). BMK uses its model chart in simulation (input IVA 1150 / output IVA 2050 / receivables 1100) and shows the Italian term when explaining.",
    },
    {
      ar: "حسابات IVA الأساسية: IVA a credito لضريبة المدخلات القابلة للخصم وIVA a debito لضريبة المخرجات، وتسوى الفروق شهرياً أو ربع سنوياً في تصفية liquidazione IVA وتسدد بنموذج F24، مع حساب مستقل لمخصص مكافأة نهاية الخدمة fondo TFR.",
      en: "Core IVA accounts are IVA a credito for deductible input tax and IVA a debito for output tax, settled monthly or quarterly in the liquidazione IVA and paid with form F24, with a separate provision account for the severance fund (fondo TFR).",
    },
    {
      ar: "دفاتر إلزامية: دفتر اليومية libro giornale ودفتر الجرد libro inventari، وتحفظ السجلات المحاسبية عشر سنوات، وتودع القوائم السنوية لدى سجل الشركات Registro delle Imprese خلال 30 يوماً من اعتمادها.",
      en: "Mandatory books are the journal (libro giornale) and the inventory book (libro inventari); accounting records are kept ten years, and annual accounts are filed with the companies register (Registro delle Imprese) within 30 days of approval.",
    },
  ],
  simulation: {
    vatRatePercent: 22, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 24,
    corporateTaxNote: {
      ar: "ضريبة شركات IRES ‏24%، تضاف إليها ضريبة إقليمية IRAP ‏3.9% عادة على صافي قيمة الإنتاج لا على الربح",
      en: "IRES corporation tax 24%, plus the regional IRAP usually at 3.9% on net value of production, not on profit",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة IVA", en: "Value Added Tax (IVA)" },
      points: [
        {
          ar: "النسبة العادية 22% على معظم السلع والخدمات، ونسبة مخفضة 10% للفنادق والمطاعم ونقل الركاب وكثير من الأغذية والأدوية وترميم المباني، و5% لقائمة ضيقة من الخدمات الاجتماعية والصحية وبعض الأغذية، و4% للخبز والمعكرونة والحليب والفواكه والخضار والكتب والصحف والمسكن الأول بشروطه؛ والصادرات والتوريدات داخل الاتحاد الأوروبي لعملاء مسجلين بنسبة صفر.",
          en: "Ordinary rate 22% on most goods and services; reduced 10% for hotels, restaurants, passenger transport, many foods, medicines and building renovation; 5% for a narrow list of social and health services and some foods; 4% for bread, pasta, milk, fruit, vegetables, books, newspapers and a first home under its conditions; exports and intra-EU supplies to registered customers are zero-rated.",
        },
        {
          ar: "لا حد تسجيل عاماً؛ كل نشاط اقتصادي يحمل رقماً ضريبياً partita IVA ويحصّل الضريبة، لكن نظام المبلغ المقطوع regime forfettario للمهنيين والمنشآت الفردية حتى 85,000 يورو إيرادات سنوية يعفي من تحصيل IVA ومن الخصم مقابل ضريبة بديلة، وهو بوابة الخريج الحر الأولى في إيطاليا.",
          en: "There is no general registration threshold; every economic activity holds a VAT number (partita IVA) and charges the tax, but the flat-rate regime (regime forfettario) for professionals and sole traders up to EUR 85,000 of annual revenue exempts them from charging IVA and from deduction in exchange for a substitute tax — the first gateway for a freelance graduate in Italy.",
        },
        {
          ar: "تصفية IVA دورية liquidazione: شهرية غالباً أو ربع سنوية للمنشآت الصغيرة ضمن حدود إيرادات، تسدد بنموذج F24 بحلول 16 من الشهر التالي (أو 16 مايو وأغسطس ونوفمبر و16 مارس للربع الرابع مع فائدة 1%)، مع إقرار سنوي dichiarazione IVA بين فبراير وأبريل وإبلاغ تصفيات ربع سنوي إلكتروني.",
          en: "Periodic IVA settlement (liquidazione) is usually monthly, or quarterly for smaller businesses within revenue limits, paid with form F24 by the 16th of the following month (or 16 May, August, November and 16 March for the fourth quarter with 1% interest), plus an annual return (dichiarazione IVA) between February and April and quarterly electronic settlement reporting.",
        },
        {
          ar: "خصم ضريبة المدخلات IVA a credito مشروط بفاتورة إلكترونية مطابقة، والضريبة على السيارات والهواتف والضيافة مقيدة الخصم بنسب، والخدمات المعفاة كالطبية والمالية والتعليمية لا تمنح حق الخصم وتؤثر في نسبة الخصم pro-rata.",
          en: "Input-IVA deduction (IVA a credito) requires a compliant electronic invoice; IVA on cars, phones and hospitality is deductible only in part, and exempt supplies such as medical, financial and education services give no deduction and affect the pro-rata deduction percentage.",
        },
        {
          ar: "إيطاليا داخل السوق الأوروبية: التوريدات بين الشركات إلى دول الاتحاد بنسبة صفر برقم IVA صالح للعميل وقائمة تلخيصية Intrastat، والخدمات بين الشركات تخضع غالباً لقاعدة مكان العميل مع آلية الاحتساب العكسي inversione contabile.",
          en: "Italy is inside the EU market: B2B supplies to other EU states are zero-rated with a valid customer IVA number and an Intrastat recapitulative list, and B2B services generally follow the customer-location rule with reverse charge (inversione contabile).",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax (IRES/IRAP) & Income Tax (IRPEF)" },
      points: [
        {
          ar: "ضريبة الشركات IRES بنسبة 24% على الدخل الخاضع، وتضاف ضريبة إقليمية على الأنشطة الإنتاجية IRAP بنسبة عادية 3.9% على صافي قيمة الإنتاج valore della produzione netta لا على الربح، مع إمكان تعديل الأقاليم لها حتى 0.92 نقطة، فلا تجمع النسبتان على وعاء واحد عند حساب العبء.",
          en: "Corporation tax (IRES) is 24% on taxable income, plus the regional tax on productive activities (IRAP) at an ordinary 3.9% on the net value of production (valore della produzione netta), not on profit, with regions able to vary it by up to 0.92 points — so the two rates must never be added on a single base when computing the burden.",
        },
        {
          ar: "يقدم إقرار الدخل نموذج Redditi SC وإقرار IRAP إلكترونياً بحلول آخر يوم من الشهر الحادي عشر بعد نهاية السنة المالية، وتسدد دفعات مقدمة acconti في يونيو ونوفمبر ثم تسوى في الرصيد saldo، وكل السداد بنموذج F24.",
          en: "The income return (Redditi SC) and the IRAP return are filed electronically by the last day of the eleventh month after the financial year-end, with advance payments (acconti) in June and November settled against the balance (saldo), all paid with form F24.",
        },
        {
          ar: "ضريبة دخل الأفراد IRPEF تصاعدية بثلاث شرائح في 2026: ‏23% حتى 28,000 يورو، و33% من 28,000 إلى 50,000 يورو (خفضت من 35% بقانون موازنة 2026)، و43% فوق 50,000 يورو، تضاف إليها إضافات إقليمية وبلدية، ويحجزها صاحب العمل sostituto d'imposta من الراتب ويوردها بنموذج F24 بحلول 16 من الشهر التالي.",
          en: "Personal income tax (IRPEF) is progressive in three bands in 2026: 23% up to EUR 28,000, 33% from EUR 28,000 to EUR 50,000 (cut from 35% by the 2026 Budget Law), and 43% above EUR 50,000, plus regional and municipal surcharges; the employer as withholding agent (sostituto d'imposta) deducts it from pay and remits it with form F24 by the 16th of the following month.",
        },
        {
          ar: "للوافدين المؤهلين نظام العائدين regime impatriati: إعفاء 50% من دخل العمل حتى 600,000 يورو لخمس سنوات بشروط إقامة سابقة ومؤهل، وهو من أهم ما يجب شرحه للخريج الأجنبي قبل قبول عرض عمل.",
          en: "Qualifying incomers may use the impatriati regime: a 50% exemption on employment income up to EUR 600,000 for five years, subject to prior-residence and qualification conditions — essential for a foreign graduate to understand before accepting an offer.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب والضمان الاجتماعي INPS", en: "Payroll & Social Security (INPS)" },
      points: [
        {
          ar: "اشتراك المعاش IVS لدى INPS إجماله 33% من الأجر الخاضع: صاحب العمل 23.81% والموظف 9.19% تحجز من الراتب، وتضاف على صاحب العمل اشتراكات بحسب القطاع والحجم (بطالة NASpI ‏1.31% وتدريب 0.30% وصندوق ضمان مكافأة نهاية الخدمة 0.20% وبدلات عائلية ومرض وأمومة وصناديق تكامل الأجور)، فيبلغ إجمالي صاحب العمل نحو 30.11% كنسبة تدريبية لتجارة وخدمات فوق 15 موظفاً قبل قسط حوادث العمل INAIL بحسب المخاطر.",
          en: "The INPS pension contribution (IVS) totals 33% of contributory pay: employer 23.81% and employee 9.19% withheld from salary. The employer also pays sector- and size-based items (NASpI unemployment 1.31%, training 0.30%, severance guarantee fund 0.20%, family allowances, sickness, maternity and wage-integration funds), bringing the employer total to about 30.11% as a training rate for commerce and services above 15 staff, before the risk-based INAIL accident premium.",
        },
        {
          ar: "لا حد أدنى وطنياً قانونياً للأجور؛ الحد الأدنى تحدده الاتفاقية الجماعية الوطنية CCNL لقطاع العمل ودرجة الوظيفة، والأجر السنوي الإجمالي RAL يقسم غالباً على 13 دفعة مع شهر ثالث عشر tredicesima في ديسمبر، وبعض الاتفاقيات كالتجارة تضيف شهراً رابع عشر quattordicesima في يونيو أو يوليو، فيستحقان شهرياً في الحسابات.",
          en: "There is no statutory national minimum wage; the floor is set by the national collective agreement (CCNL) for the sector and job level. Gross annual pay (RAL) is usually split into 13 payments with a thirteenth month (tredicesima) in December, and some agreements such as commerce add a fourteenth (quattordicesima) in June or July, both accrued monthly in the accounts.",
        },
        {
          ar: "يسجل التعيين إلكترونياً قبل بدء العمل، ويسدد صاحب العمل اشتراكات INPS وحجز IRPEF بنموذج F24 بحلول 16 من الشهر التالي، ويرسل إقرار الرواتب الشهري Uniemens إلى INPS، ويصدر كشف راتب busta paga يبين بنود الأجر والخصومات وصافي المستحق.",
          en: "Hiring is notified electronically before work starts; the employer pays INPS contributions and IRPEF withholding with form F24 by the 16th of the following month, sends the monthly Uniemens payroll return to INPS, and issues a payslip (busta paga) showing pay items, deductions and net pay.",
        },
        {
          ar: "سقف قاعدة اشتراك المعاش 122,295 يورو سنوياً في 2026 لمن بدأ التأمين عليهم بعد 1995، واشتراك إضافي 1% على الموظف فوق 56,224 يورو سنوياً، فيراعى السقف عند حساب كلفة الرواتب العالية.",
          en: "The pension contribution base is capped at EUR 122,295 a year in 2026 for workers first insured after 1995, with an additional 1% employee contribution above EUR 56,224 a year, so the cap matters when costing higher salaries.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل ومكافأة نهاية الخدمة TFR", en: "Labour Law & Severance (TFR)" },
      points: [
        {
          ar: "مكافأة نهاية الخدمة trattamento di fine rapporto (TFR) حق لكل موظف عند انتهاء العلاقة لأي سبب: تستحق سنوياً بقسمة الأجر السنوي على 13.5 (نحو 7.41%)، والمخصص الصافي نحو 6.91% بعد اشتراك 0.50%، وتعيد تقييمها سنوياً بنسبة 1.5% زائد 75% من التضخم، وتدفع عند الانتهاء أو توجه لصندوق تقاعد أو لخزانة INPS للمنشآت الكبيرة.",
          en: "Severance pay (trattamento di fine rapporto, TFR) is due to every employee when employment ends for any reason: it accrues each year at annual pay divided by 13.5 (about 7.41%), a net provision of about 6.91% after the 0.50% contribution, revalued yearly at 1.5% plus 75% of inflation, and is paid on exit or directed to a pension fund or the INPS treasury fund for larger employers.",
        },
        {
          ar: "العقد الدائم contratto a tempo indeterminato هو الأصل، والعقود محددة المدة مقيدة بحد 24 شهراً غالباً مع اشتراك إضافي 1.40%، والفصل يخضع لقواعد مبرر عادل أو سبب مشروع مع تعويضات تتوقف على تاريخ التعيين وحجم المنشأة، فتفحص كل حالة بمرجعها لا بقاعدة واحدة.",
          en: "The permanent contract (contratto a tempo indeterminato) is the norm; fixed-term contracts are generally capped at 24 months with an additional 1.40% contribution, and dismissal requires just cause or a justified reason with compensation depending on hiring date and employer size, so each case is checked against its own rules rather than one formula.",
        },
        {
          ar: "إجازة سنوية مدفوعة لا تقل عن أربعة أسابيع، يؤخذ أسبوعان منها في سنة الاستحقاق والباقي خلال 18 شهراً، ولا تعوض نقداً أثناء استمرار العقد، فتدار أرصدتها ومستحقاتها محاسبياً بدقة عند إقفال السنة.",
          en: "Paid annual leave is at least four weeks: two weeks taken in the accrual year and the rest within 18 months, and it cannot be replaced by cash while the contract continues, so leave balances and accruals need precise accounting at year-end.",
        },
        {
          ar: "عند انتهاء العقد يقدم صاحب العمل تسوية تشمل الأجر المستحق والشهر الثالث عشر النسبي والإجازات غير المستخدمة ومكافأة TFR مع ضريبتها المنفصلة tassazione separata، وهي وثيقة محاسبية أساسية يجب فحص بنودها بنداً بنداً.",
          en: "When the contract ends the employer issues a settlement covering accrued pay, pro-rata thirteenth month, unused leave and the TFR with its separate taxation (tassazione separata); each line must be checked item by item.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية SdI والإبلاغ الإلكتروني", en: "E-Invoicing (SdI) & E-Reporting" },
      points: [
        {
          ar: "إيطاليا أسبق أوروبا في الفوترة الإلكترونية الإلزامية: فاتورة إلكترونية منظمة بصيغة FatturaPA XML تمر عبر نظام التبادل Sistema di Interscambio (SdI) لوكالة الإيرادات، إلزامية للجهات العامة منذ 2015 ولجميع معاملات B2B وB2C المحلية منذ 1 يناير 2019، وشملت نظام المبلغ المقطوع بالكامل منذ 1 يناير 2024، فلا فاتورة ورقية ولا PDF بالبريد يقوم مقامها.",
          en: "Italy led Europe on mandatory e-invoicing: a structured electronic invoice in FatturaPA XML passes through the Revenue Agency's exchange system (Sistema di Interscambio, SdI), mandatory for public bodies since 2015 and for all domestic B2B and B2C transactions since 1 January 2019, extending to the flat-rate regime in full from 1 January 2024 — neither paper nor a PDF by email substitutes for it.",
        },
        {
          ar: "ترسل الفاتورة عبر SdI برمز مستلم codice destinatario أو بريد إلكتروني معتمد PEC، ويتحقق النظام شكلياً ويسلمها، وتصدر خلال 12 يوماً من التوريد، وتحفظ إلكترونياً عشر سنوات conservazione sostitutiva، وفاتورة بلا IVA فوق 77.47 يورو تحمل طابعاً imposta di bollo بقيمة 2 يورو.",
          en: "The invoice is sent through SdI with a recipient code (codice destinatario) or certified email (PEC); the system formally validates and delivers it. It is issued within 12 days of supply, stored electronically for ten years (conservazione sostitutiva), and an invoice without IVA above EUR 77.47 carries EUR 2 stamp duty (imposta di bollo).",
        },
        {
          ar: "مبيعات التجزئة تسجل بإيصالات إلكترونية corrispettivi telematici ترسل يومياً لوكالة الإيرادات، والمعاملات العابرة للحدود تبلغ عبر SdI ذاته، فتتكامل دورة الفاتورة والتصفية والإقرار في منظومة رقمية واحدة يجب أن يعمل عليها المحاسب يومياً.",
          en: "Retail sales are recorded with electronic receipts (corrispettivi telematici) transmitted daily to the Revenue Agency, and cross-border transactions are reported through SdI itself, so invoicing, settlement and returns form one digital system the accountant works in daily.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الإيطالية لغة العقود والإقرارات والمراسلات الرسمية، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الإيطالي عند أول ورود.",
          en: "Italian is the language of contracts, returns and official correspondence. Your smart assistant addresses you in formal Arabic and explains each Italian term on first use.",
        },
        {
          ar: "المخاطبة المهنية تبدأ رسمية بصيغة Lei ولقب signore أو signora مع الاسم العائلي، وتنتقل غالباً إلى tu والاسم الأول داخل فرق العمل؛ ومسميات محاسبية شائعة: contabile وcommercialista وdirettore finanziario، والمؤهل المهني dottore commercialista المسجل في النقابة المهنية albo.",
          en: "Professional address starts formally with Lei and signore or signora plus surname, and often moves to tu and first names inside work teams; common roles are contabile, commercialista and direttore finanziario, and the professional qualification is the dottore commercialista registered in the professional register (albo).",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "سداد اشتراكات INPS وحجز IRPEF بنموذج F24", en: "INPS contributions and IRPEF withholding via F24" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول 16 من الشهر التالي لشهر الأجر", en: "By the 16th of the month after the pay month" } },
    { item: { ar: "تصفية IVA الدورية liquidazione وسدادها F24", en: "Periodic IVA settlement (liquidazione) paid via F24" }, cadence: { ar: "شهري أو ربع سنوي", en: "Monthly or quarterly" }, note: { ar: "بحلول 16 من الشهر التالي، وللربع الرابع 16 مارس مع فائدة 1%", en: "By the 16th of the following month; fourth quarter by 16 March with 1% interest" } },
    { item: { ar: "إقرار الرواتب الشهري Uniemens لدى INPS", en: "Monthly Uniemens payroll return to INPS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول آخر يوم من الشهر التالي", en: "By the last day of the following month" } },
    { item: { ar: "دفعات IRES وIRAP المقدمة acconti", en: "IRES and IRAP advance payments (acconti)" }, cadence: { ar: "مرتان سنوياً", en: "Twice a year" }, note: { ar: "يونيو ونوفمبر بنموذج F24 ثم تسوى في الرصيد", en: "June and November via F24, settled against the balance" } },
    { item: { ar: "إقرارا Redditi SC وIRAP", en: "Redditi SC and IRAP returns" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "بحلول آخر يوم من الشهر الحادي عشر بعد نهاية السنة المالية", en: "By the last day of the eleventh month after the financial year-end" } },
    { item: { ar: "إيداع القوائم السنوية لدى Registro delle Imprese", en: "Annual accounts filing at the Registro delle Imprese" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 30 يوماً من اعتماد القوائم", en: "Within 30 days of approving the accounts" } },
  ],
};
