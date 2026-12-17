/**
 * Spain country pack — fifth Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany, the United Kingdom, France and the Netherlands.
 * Educational summary with official sources and a review date, not tax
 * advice. Figures reviewed 2026-12-17 for mainland Spain and the Balearics;
 * the Canary Islands apply IGIC and Ceuta/Melilla apply IPSI instead of IVA.
 */
import type { CountryPack } from "../country-packs";

export const SPAIN_PACK: CountryPack = {
  code: "ES",
  aliases: ["ES", "ESP", "Spain", "España", "إسبانيا", "مملكة إسبانيا"],
  name: { ar: "إسبانيا", en: "Spain" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ الحد الأقصى للدوام 40 ساعة أسبوعياً في المتوسط السنوي، والدوام المنقسم jornada partida شائع، وإجازات أغسطس واسعة الانتشار",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with a statutory maximum of 40 hours a week averaged over the year, split shifts (jornada partida) common, and August holidays widespread",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "Agencia Tributaria (AEAT) — وكالة الضرائب الإسبانية", url: "https://sede.agenciatributaria.gob.es" },
    { label: "Seguridad Social — الضمان الاجتماعي وأقساط الرواتب", url: "https://www.seg-social.gob.es" },
    { label: "BOE — الجريدة الرسمية للدولة", url: "https://www.boe.es" },
    { label: "Ministerio de Trabajo y Economía Social — قانون العمل والحد الأدنى للأجور", url: "https://www.mites.gob.es" },
    { label: "ICAC — معهد المحاسبة وتدقيق الحسابات وخطة المحاسبة العامة", url: "https://www.icac.gob.es" },
  ],
  coaNotes: [
    {
      ar: "خطة المحاسبة العامة Plan General de Contabilidad (PGC) إطار إلزامي بمجموعات حسابات من 1 إلى 9، مع خطة مختصرة للمنشآت الصغيرة؛ والمنصة تستخدم دليلها النموذجي في المحاكاة (IVA مدخلات 1150 / مخرجات 2050 / ذمم 1100) مع إظهار المقابل الإسباني عند الشرح.",
      en: "The Plan General de Contabilidad (PGC) is a mandatory framework with account groups 1 to 9, plus an abbreviated plan for small entities. BMK uses its model chart in simulation (input IVA 1150 / output IVA 2050 / receivables 1100) and shows the Spanish equivalent when explaining.",
    },
    {
      ar: "حسابات PGC الأساسية للضريبة: 472 Hacienda Pública, IVA soportado لضريبة المدخلات القابلة للخصم، و477 IVA repercutido لضريبة المخرجات، وتسوى الفروق في 4700 عند الاسترداد أو 4750 عند السداد بعد إقرار modelo 303.",
      en: "Core PGC tax accounts: 472 (Hacienda Pública, IVA soportado) for deductible input IVA and 477 (IVA repercutido) for output IVA, with the difference settled to 4700 when refundable or 4750 when payable after the modelo 303 return.",
    },
    {
      ar: "دفاتر إلزامية: دفتر اليومية libro diario ودفتر الجرد والحسابات السنوية، تصدق إلكترونياً لدى السجل التجاري Registro Mercantil، وتودع الحسابات السنوية خلال شهر من اعتمادها (خلال ستة أشهر من نهاية السنة)، وتحفظ السجلات ست سنوات على الأقل.",
      en: "Mandatory books are the journal (libro diario) and the inventory and annual-accounts book, legalised electronically at the Registro Mercantil; annual accounts are deposited within one month of approval (approval within six months of year-end), and records are kept at least six years.",
    },
  ],
  simulation: {
    vatRatePercent: 21, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 25,
    corporateTaxNote: {
      ar: "النسبة العامة 25%؛ والمنشآت الصغيرة دون 10 ملايين يورو رقم أعمال 23% في 2026، والمتناهية الصغر دون مليون يورو 19% على أول 50,000 يورو و21% على ما زاد",
      en: "General rate 25%; small entities under EUR 10 million turnover pay 23% in 2026, and micro-entities under EUR 1 million pay 19% on the first EUR 50,000 and 21% on the excess",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة IVA", en: "Value Added Tax (IVA)" },
      points: [
        {
          ar: "النسبة العامة 21% على معظم السلع والخدمات، ونسبة مخفضة 10% للضيافة والمطاعم ونقل الركاب ومعظم الأغذية والمساكن الجديدة، ونسبة فائقة التخفيض 4% للخبز والحليب والبيض والفواكه والخضار والكتب والصحف والأدوية البشرية وزيت الزيتون؛ والصادرات والتوريدات داخل الاتحاد الأوروبي لعملاء مسجلين بنسبة صفر.",
          en: "Standard rate 21% on most goods and services; reduced 10% for hospitality, restaurants, passenger transport, most food and new housing; super-reduced 4% for bread, milk, eggs, fruit, vegetables, books, newspapers, human medicines and olive oil; exports and intra-EU supplies to registered customers are zero-rated.",
        },
        {
          ar: "لا حد تسجيل عاماً ولا إعفاء منشآت صغيرة مطبقاً في إسبانيا حتى مراجعة 2026، فكل نشاط اقتصادي خاضع يسجل ويحصّل IVA ويقدم إقراراً مهما صغر رقم أعماله، وهذا فرق جوهري عن بريطانيا وهولندا وفرنسا يجب شرحه للخريج قبل بدء أي نشاط حر.",
          en: "Spain has no general registration threshold and no small-business exemption in force as reviewed in 2026, so every taxable economic activity registers, charges IVA and files a return however small its turnover — a key difference from the United Kingdom, the Netherlands and France to explain before any freelance activity.",
        },
        {
          ar: "إقرار IVA نموذج modelo 303 ربع سنوي غالباً: بحلول 20 أبريل و20 يوليو و20 أكتوبر، والربع الرابع بحلول 30 يناير، مع ملخص سنوي modelo 390 في يناير؛ والمنشآت الكبيرة التي يتجاوز رقم أعمالها 6,010,121.04 يورو تقدم شهرياً وتخضع للإبلاغ الفوري SII عن دفاتر الفواتير.",
          en: "The IVA return (modelo 303) is usually quarterly: by 20 April, 20 July and 20 October, with the fourth quarter by 30 January, plus an annual summary (modelo 390) in January. Large businesses over EUR 6,010,121.04 turnover file monthly and report invoice ledgers in near-real time under SII.",
        },
        {
          ar: "خصم ضريبة المدخلات IVA soportado مشروط بفاتورة مطابقة تحمل الرقم الضريبي NIF للمورد والعميل، والضريبة على نفقات الضيافة والترفيه مقيدة الخصم غالباً، والخدمات المعفاة كالطبية والمالية والتعليمية لا تمنح حق الخصم.",
          en: "Input-IVA deduction (IVA soportado) requires a compliant invoice with supplier and customer tax numbers (NIF); IVA on hospitality and entertainment is largely blocked, and exempt supplies such as medical, financial and education services give no deduction right.",
        },
        {
          ar: "إسبانيا داخل السوق الأوروبية: التوريدات بين الشركات إلى دول الاتحاد بنسبة صفر برقم IVA صالح للعميل وإقرار تلخيصي modelo 349، والخدمات بين الشركات تخضع غالباً لقاعدة مكان العميل مع آلية الاحتساب العكسي inversión del sujeto pasivo؛ وجزر الكناري تطبق ضريبة IGIC وسبتة ومليلية IPSI بدل IVA.",
          en: "Spain is inside the EU market: B2B supplies to other EU states are zero-rated with a valid customer IVA number and a recapitulative statement (modelo 349), and B2B services generally follow the customer-location rule with reverse charge (inversión del sujeto pasivo). The Canary Islands apply IGIC and Ceuta and Melilla apply IPSI instead of IVA.",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax (IS) & Income Tax (IRPF)" },
      points: [
        {
          ar: "ضريبة الشركات Impuesto sobre Sociedades بنسبة عامة 25%، وبنسب متناقصة مرحلياً للصغيرة: 23% في 2026 لمن رقم أعماله دون 10 ملايين يورو، وللمتناهية الصغر دون مليون يورو 19% على أول 50,000 يورو من الوعاء و21% على ما زاد في 2026، و15% للشركات الجديدة في أول فترتين ربحيتين بشروط.",
          en: "Corporation tax (Impuesto sobre Sociedades) is 25% generally, with phased lower rates for smaller companies: 23% in 2026 under EUR 10 million turnover; micro-entities under EUR 1 million pay 19% on the first EUR 50,000 of the base and 21% on the excess in 2026; new companies pay 15% in their first two profitable periods subject to conditions.",
        },
        {
          ar: "يقدم إقرار ضريبة الشركات modelo 200 خلال 25 يوماً تقويمياً بعد ستة أشهر من نهاية السنة المالية (يوليو للسنة المنتهية في 31 ديسمبر)، وتسدد دفعات مقدمة pagos fraccionados بنموذج modelo 202 في أول 20 يوماً من أبريل وأكتوبر وديسمبر ثم تسوى في الإقرار السنوي.",
          en: "The corporation-tax return (modelo 200) is filed within 25 calendar days after six months from the financial year-end (July for a 31 December year-end), with advance payments (pagos fraccionados, modelo 202) in the first 20 days of April, October and December, settled in the annual return.",
        },
        {
          ar: "ضريبة دخل الأفراد IRPF تصاعدية بسلم دولة وسلم إقليم ذاتي الحكم مجتمعين، تبدأ حول 19% وتصل إلى نحو 47% وقد تتجاوزها في بعض الأقاليم، ويحجزها صاحب العمل من الراتب بنسبة شخصية محسوبة ويوردها ربع سنوياً بنموذج modelo 111 مع ملخص سنوي modelo 190.",
          en: "Personal income tax (IRPF) is progressive under a combined state and autonomous-community scale, starting around 19% and reaching about 47% (higher in some regions); the employer withholds it from pay at a calculated personal rate and remits it quarterly on modelo 111 with an annual summary on modelo 190.",
        },
        {
          ar: "للوافدين المؤهلين نظام خاص régimen especial المعروف بنظام بيكهام: ضريبة ثابتة 24% على دخل العمل حتى 600,000 يورو في سنة الانتقال والسنوات الخمس التالية بشروط إقامة وسبب انتقال، وهو من أهم ما يجب شرحه للخريج الأجنبي قبل قبول عرض عمل.",
          en: "Qualifying incomers may use the special regime (régimen especial, the Beckham regime): a flat 24% on employment income up to EUR 600,000 in the year of relocation and the five following years, subject to residence and relocation conditions — essential for a foreign graduate to understand before accepting an offer.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب والضمان الاجتماعي", en: "Payroll & Social Security" },
      points: [
        {
          ar: "أقساط الضمان الاجتماعي Seguridad Social في النظام العام: صاحب العمل 30.65% من قاعدة الاشتراك (احتمالات عامة 23.60% وبطالة 5.50% للعقد الدائم وصندوق ضمان الأجور FOGASA ‏0.20% وتدريب مهني 0.60% وآلية الإنصاف بين الأجيال MEI ‏0.75%) إضافة إلى قسط حوادث العمل AT/EP بحسب النشاط (نحو 1.50% للأعمال المكتبية كنسبة تدريبية).",
          en: "Social Security (Seguridad Social) in the general regime: the employer pays 30.65% of the contribution base (common contingencies 23.60%, unemployment 5.50% on a permanent contract, wage-guarantee fund FOGASA 0.20%, vocational training 0.60%, intergenerational equity mechanism MEI 0.75%), plus the occupational-accident premium (AT/EP) by activity, about 1.50% for office work as a training rate.",
        },
        {
          ar: "حصة الموظف 6.50% تحجز من الراتب (احتمالات عامة 4.70% وبطالة 1.55% وتدريب 0.10% وMEI ‏0.15%)، وقاعدة الاشتراك القصوى 5,101.20 يورو شهرياً في 2026 مع اشتراك تضامن إضافي على ما فوقها، ويسجل الموظف alta قبل بدء العمل وتسدد الأقساط للخزانة TGSS في الشهر التالي.",
          en: "The employee share is 6.50% withheld from pay (common contingencies 4.70%, unemployment 1.55%, training 0.10%, MEI 0.15%), with a maximum contribution base of EUR 5,101.20 a month in 2026 and an additional solidarity contribution above it. The worker is registered (alta) before starting work and premiums are paid to the TGSS in the following month.",
        },
        {
          ar: "الأجر يدفع غالباً في 14 دفعة سنوياً: اثنتا عشرة شهرية ودفعتان إضافيتان pagas extraordinarias في الصيف وعيد الميلاد، أو توزع الإضافيتان على 12 دفعة باتفاق، ويجب إظهار مستحق الدفعات الإضافية شهرياً في الحسابات لا مصروفاً عند الدفع فقط.",
          en: "Pay is commonly made in 14 annual payments: twelve monthly salaries plus two extra payments (pagas extraordinarias) in summer and at Christmas, or the extras are spread over 12 payments by agreement; the extra payments must be accrued monthly in the accounts, not expensed only when paid.",
        },
        {
          ar: "الحد الأدنى للأجور SMI في 2026: ‏1,221 يورو شهرياً في 14 دفعة، أي 17,094 يورو سنوياً، ويحدث سنوياً بمرسوم ملكي بعد مشاورة الشركاء الاجتماعيين.",
          en: "The statutory minimum wage (SMI) in 2026 is EUR 1,221 a month in 14 payments, EUR 17,094 a year, updated annually by royal decree after consulting the social partners.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل ونهاية الخدمة", en: "Labour Law & End of Service" },
      points: [
        {
          ar: "لا مكافأة نهاية خدمة عامة على النمط الخليجي؛ الحماية تأتي من العقد الدائم contrato indefinido وهو الأصل بعد إصلاح 2022 الذي قيد العقود المؤقتة بشدة، ومن تعويضات الفصل وإعانات البطالة prestación por desempleo.",
          en: "There is no general Gulf-style end-of-service gratuity; protection comes from the permanent contract (contrato indefinido), the norm since the 2022 reform sharply restricted temporary contracts, from dismissal compensation, and from unemployment benefits (prestación por desempleo).",
        },
        {
          ar: "الفصل غير المبرر despido improcedente تعويضه 33 يوم أجر عن كل سنة خدمة بسقف 24 دفعة شهرية، والفصل الموضوعي despido objetivo لأسباب اقتصادية أو تنظيمية تعويضه 20 يوماً عن كل سنة بسقف 12 دفعة شهرية مع إخطار قبل 15 يوماً.",
          en: "Unfair dismissal (despido improcedente) compensation is 33 days' pay per year of service capped at 24 monthly payments; objective dismissal (despido objetivo) for economic or organisational reasons is 20 days per year capped at 12 monthly payments, with 15 days' notice.",
        },
        {
          ar: "عند انتهاء العقد يقدم صاحب العمل تسوية finiquito تشمل الأجر المستحق والدفعات الإضافية النسبية والإجازات غير المستخدمة، ويوقعها الموظف مع حق التحفظ no conforme قبل الطعن، وهي وثيقة محاسبية أساسية يجب فحص بنودها بنداً بنداً.",
          en: "When the contract ends the employer issues a settlement (finiquito) covering accrued pay, pro-rata extra payments and unused leave; the employee may sign it as not agreed (no conforme) to preserve a challenge, and each line must be checked item by item.",
        },
        {
          ar: "إجازة سنوية مدفوعة لا تقل عن 30 يوماً تقويمياً، ولا تعوض نقداً أثناء استمرار العقد، فتدار أرصدتها ومستحقاتها محاسبياً بدقة عند إقفال السنة.",
          en: "Paid annual leave is at least 30 calendar days and cannot be replaced by cash while the contract continues, so leave balances and accruals need precise accounting at year-end.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية والإبلاغ الإلكتروني", en: "E-Invoicing & E-Reporting" },
      points: [
        {
          ar: "الفوترة الإلكترونية بين الشركات B2B إلزامية تدريجياً بموجب قانون Crea y Crece ومرسومه التنفيذي: من 6 أكتوبر 2027 لمن يتجاوز رقم أعماله 8 ملايين يورو، ومن 6 أكتوبر 2028 لباقي الشركات والمهنيين، بصيغ منظمة عبر منصات خاصة أو الحل العام لوكالة الضرائب مع إبلاغ حالة الفاتورة وسدادها.",
          en: "B2B e-invoicing becomes mandatory in phases under the Crea y Crece law and its implementing decree: from 6 October 2027 for turnover above EUR 8 million, and from 6 October 2028 for all other businesses and professionals, in structured formats through private platforms or the tax agency's public solution, with invoice and payment status reporting.",
        },
        {
          ar: "نظام VeriFactu ينظم برامج الفوترة ذاتها: سجلات فوترة غير قابلة للتلاعب وسلسلة تجزئة وإرسال طوعي أو إلزامي لوكالة الضرائب، وقد أجل موعد تكييف الأنظمة إلى 6 أكتوبر 2028 بمرسوم قانون ينتظر مصادقة البرلمان عند مراجعة 2026، فتتابع المحاسبة التاريخ الرسمي قبل الاعتماد عليه.",
          en: "VeriFactu regulates the invoicing software itself: tamper-proof billing records, hash chaining and reporting to the tax agency. The deadline to adapt systems was postponed to 6 October 2028 by a decree-law awaiting parliamentary validation at the 2026 review, so accounting must track the official date before relying on it.",
        },
        {
          ar: "فواتير الجهات العامة B2G إلكترونية إلزامياً عبر منصة FACe منذ 2015، وكل فاتورة IVA يجب أن تحمل الرقم التسلسلي والتاريخ والرقم الضريبي NIF للمورد والعميل ونسبة الضريبة ومبلغها، وتصدر بحلول اليوم السادس عشر من الشهر التالي للتوريد بين الشركات.",
          en: "Invoices to public bodies (B2G) have been mandatorily electronic through the FACe platform since 2015. Every IVA invoice must carry a sequential number, date, supplier and customer tax numbers (NIF), the rate and the tax amount, and be issued by the sixteenth day of the month after the B2B supply.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الإسبانية لغة العقود والإقرارات والمراسلات الرسمية، مع لغات إقليمية رسمية مشاركة في بعض الأقاليم كالكتالونية والباسكية والجاليكية تؤثر في النماذج واللافتات، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الإسباني عند أول ورود.",
          en: "Spanish is the language of contracts, returns and official correspondence, with co-official regional languages such as Catalan, Basque and Galician affecting forms and signage in some regions. Your smart assistant addresses you in formal Arabic and explains each Spanish term on first use.",
        },
        {
          ar: "المخاطبة المهنية تبدأ رسمية بصيغة usted ولقب señor أو señora مع الاسم العائلي، وتنتقل غالباً إلى tú والاسم الأول داخل فرق العمل؛ ومسميات محاسبية شائعة: contable وasesor fiscal وdirector financiero، والمؤهلان المهنيان economista colegiado ومدقق الحسابات المسجل في ROAC.",
          en: "Professional address starts formally with usted and señor or señora plus surname, and often moves to tú and first names inside work teams; common roles are contable, asesor fiscal and director financiero, and the professional qualifications are the colegiado economist and the ROAC-registered auditor.",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار IVA نموذج modelo 303", en: "IVA return (modelo 303)" }, cadence: { ar: "ربع سنوي غالباً", en: "Usually quarterly" }, note: { ar: "بحلول 20 أبريل ويوليو وأكتوبر، والربع الرابع بحلول 30 يناير مع الملخص السنوي modelo 390", en: "By 20 April, July and October; fourth quarter by 30 January with the annual summary modelo 390" } },
    { item: { ar: "حجز ضريبة الدخل modelo 111 وملخصها modelo 190", en: "IRPF withholding modelo 111 and summary modelo 190" }, cadence: { ar: "ربع سنوي وسنوي", en: "Quarterly and annual" }, note: { ar: "أول 20 يوماً من الشهر التالي للربع، والملخص السنوي في يناير", en: "First 20 days of the month after the quarter; annual summary in January" } },
    { item: { ar: "أقساط الضمان الاجتماعي لدى TGSS", en: "Social Security premiums to the TGSS" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تسدد في الشهر التالي لشهر الأجر بعد تسجيل alta قبل بدء العمل", en: "Paid in the month after the pay month; worker registered (alta) before starting" } },
    { item: { ar: "دفعات ضريبة الشركات المقدمة modelo 202", en: "Corporation-tax advance payments (modelo 202)" }, cadence: { ar: "ثلاث مرات سنوياً", en: "Three times a year" }, note: { ar: "أول 20 يوماً من أبريل وأكتوبر وديسمبر", en: "First 20 days of April, October and December" } },
    { item: { ar: "إقرار ضريبة الشركات modelo 200", en: "Corporation-tax return (modelo 200)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 25 يوماً تقويمياً بعد ستة أشهر من نهاية السنة المالية", en: "Within 25 calendar days after six months from the financial year-end" } },
    { item: { ar: "إيداع الحسابات السنوية لدى Registro Mercantil", en: "Annual accounts deposit at the Registro Mercantil" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "اعتماد خلال ستة أشهر من نهاية السنة وإيداع خلال شهر من الاعتماد", en: "Approved within six months of year-end and deposited within one month of approval" } },
  ],
};
