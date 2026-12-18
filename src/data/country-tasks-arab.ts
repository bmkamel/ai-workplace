/**
 * Remaining-Arab equal-depth graded tasks (owner order 2026-12-19):
 * Oman, Bahrain, Jordan, Lebanon, Syria, Iraq, Yemen, Palestine, Libya,
 * Tunisia, Algeria, Morocco and Sudan each rise from 4 to 12 graded tasks,
 * matching Saudi/UAE/Kuwait/Qatar depth (Egypt 11). Figures are stated in
 * each scenario; conflict/transition caveats stay in the scenario text and
 * SME sign-off remains PENDING in the proof matrix. No Europe/foreign pack
 * work (owner gate), subscriptions remain OFF.
 */
import type { CountryTask } from "./country-tasks";

type ArabTaskSeed = Omit<CountryTask, "reviewAfterDays" | "xp">;

const SEEDS: ArabTaskSeed[] = [
  {
    "id": "country-om-payroll-spf-branches-2400",
    "countryCode": "OM",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراكات الحماية الاجتماعية لموظف عُماني",
      "en": "Social protection contributions for an Omani employee"
    },
    "scenario": {
      "ar": "موظف عُماني في القطاع الخاص أجره الشهري الخاضع للاشتراك 2,400 ريال عُماني، وهو دون سقف 3,000 ريال. نسب الفروع السارية في الحالة: الشيخوخة والعجز والوفاة 7.5% على الموظف و11% على صاحب العمل، وإصابات العمل 1% على صاحب العمل، والأمان الوظيفي 0.5% على كل منهما، والأمومة والأبوة 1% على صاحب العمل، والإجازات المرضية وغيرها 1% على صاحب العمل. احسب إجمالي الاشتراكات الشهرية المستحقة عن الموظف وصاحب العمل معاً.",
      "en": "An Omani private-sector employee has a contributory monthly wage of OMR 2,400, below the OMR 3,000 ceiling. Branch rates in this case: old-age/disability/death 7.5% employee and 11% employer, work injury 1% employer, job security 0.5% each, maternity/paternity 1% employer, and sick/other leave 1% employer. Calculate total monthly contributions for employee and employer combined."
    },
    "expectedAnswer": 540,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "حصة الموظف 8% وحصة صاحب العمل 14.5%، والمجموع 22.5% × 2,400 = 540 ريالاً عُمانياً.",
      "en": "Employee 8% plus employer 14.5% equals 22.5% × 2,400 = OMR 540."
    },
    "sourceSectionId": "OM-social-protection"
  },
  {
    "id": "country-om-vat-invoice-discount-input",
    "countryCode": "OM",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي ضريبة القيمة المضافة بعد خصم تجاري وضريبة مدخلات",
      "en": "Net VAT after a trade discount and input tax"
    },
    "scenario": {
      "ar": "باعت منشأة مسجلة في ضريبة القيمة المضافة بضاعة خاضعة للنسبة الأساسية 5% بقيمة 18,400 ريال عُماني قبل الضريبة، ومنحت خصماً تجارياً فورياً موثقاً في الفاتورة بنسبة 10%. بلغت ضريبة المدخلات القابلة للخصم في الفترة ذاتها 312 ريالاً. احسب صافي ضريبة القيمة المضافة المستحقة عن هذه العملية والفترة.",
      "en": "A VAT-registered business sold standard-rated (5%) goods for OMR 18,400 before tax and gave a documented immediate trade discount of 10% on the invoice. Deductible input tax for the same period was OMR 312. Calculate net VAT payable for this transaction and period."
    },
    "expectedAnswer": 516,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة بعد الخصم 16,560، وضريبة المخرجات 5% × 16,560 = 828، والصافي 828 − 312 = 516 ريالاً.",
      "en": "Value after discount is 16,560; output tax is 5% × 16,560 = 828; net is 828 − 312 = OMR 516."
    },
    "sourceSectionId": "OM-vat"
  },
  {
    "id": "country-om-end-service-post-2023",
    "countryCode": "OM",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة لخدمة بعد أغسطس 2023",
      "en": "End-of-service gratuity for service after August 2023"
    },
    "scenario": {
      "ar": "موظف غير عُماني أجره الأساسي الأخير 900 ريال عُماني شهرياً، وخدمته المحتسبة كلها بعد 1 أغسطس 2023 ومدتها 6 سنوات و4 أشهر. وفق القاعدة المعطاة في الحالة يستحق أجراً أساسياً عن كل سنة خدمة، ويُحتسب الجزء من السنة تناسبياً، وبحد أقصى 24 شهراً. احسب مكافأة نهاية الخدمة.",
      "en": "A non-Omani employee's final basic wage is OMR 900 per month and all counted service, 6 years and 4 months, falls after 1 August 2023. Under the rule given, entitlement is one basic month per year of service, pro-rated for part years, capped at 24 months. Calculate the gratuity."
    },
    "expectedAnswer": 5700,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الخدمة 76 شهراً؛ الاستحقاق 76 ÷ 12 = 6.333 شهراً، و900 × 76 ÷ 12 = 5,700 ريال، وهو دون الحد الأقصى.",
      "en": "Service is 76 months; entitlement is 76/12 months, so 900 × 76/12 = OMR 5,700, below the cap."
    },
    "sourceSectionId": "OM-labour-end-service"
  },
  {
    "id": "country-om-withholding-filing-14-days",
    "countryCode": "OM",
    "kind": "filing-deadline",
    "title": {
      "ar": "مهلة توريد الضريبة المستقطعة من المنبع",
      "en": "Deadline to remit withholding tax"
    },
    "scenario": {
      "ar": "دفعت شركة عُمانية في 12 مارس 2026 أتعاب إدارة لشخص أجنبي لا منشأة دائمة له في عُمان واستقطعت الضريبة. القاعدة المعطاة: تُورَّد الضريبة المستقطعة خلال 14 يوماً من نهاية شهر الدفع. إذا أُنجز التوريد في 5 أبريل 2026، فكم يوماً تبقّى قبل انتهاء المهلة؟",
      "en": "On 12 March 2026 an Omani company paid management fees to a foreign person with no permanent establishment in Oman and withheld tax. Given rule: withheld tax is remitted within 14 days after the end of the payment month. If remittance was completed on 5 April 2026, how many days remained before the deadline?"
    },
    "expectedAnswer": 9,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "نهاية مارس 31 مارس، والمهلة تنتهي في 14 أبريل؛ ومن 5 أبريل إلى 14 أبريل تبقّى 9 أيام.",
      "en": "Month-end is 31 March and the deadline is 14 April; from 5 April to 14 April, 9 days remained."
    },
    "sourceSectionId": "OM-withholding"
  },
  {
    "id": "country-om-corporate-tax-adjustments",
    "countryCode": "OM",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة الدخل على الشركات بعد التسويات الضريبية",
      "en": "Corporate income tax after tax adjustments"
    },
    "scenario": {
      "ar": "شركة عُمانية لا تستوفي شروط المنشأة الصغيرة، ربحها المحاسبي 520,000 ريال عُماني. أُضيفت مصروفات غير قابلة للخصم قدرها 35,000 ريال، وخُصم دخل معفى قدره 15,000 ريال، فأصبح الربح الخاضع للضريبة معلوماً من هذين التعديلين فقط. النسبة الأساسية 15%، وسددت الشركة دفعات مقدمة قدرها 50,000 ريال. احسب الرصيد المستحق عند تقديم الإقرار.",
      "en": "An Omani company that does not meet the small-establishment conditions has accounting profit of OMR 520,000. Non-deductible expenses of OMR 35,000 are added back and exempt income of OMR 15,000 is deducted; these are the only adjustments. The standard rate is 15% and advance payments were OMR 50,000. Calculate the balance payable on filing."
    },
    "expectedAnswer": 31000,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الربح الخاضع 520,000 + 35,000 − 15,000 = 540,000؛ والضريبة 15% = 81,000؛ والرصيد 81,000 − 50,000 = 31,000 ريال.",
      "en": "Taxable profit is 520,000 + 35,000 − 15,000 = 540,000; tax at 15% is 81,000; balance is 81,000 − 50,000 = OMR 31,000."
    },
    "sourceSectionId": "OM-corporate-tax"
  },
  {
    "id": "country-om-excise-energy-vat",
    "countryCode": "OM",
    "kind": "excise-tax",
    "title": {
      "ar": "الضريبة الانتقائية على مشروبات الطاقة وضريبة القيمة المضافة",
      "en": "Excise tax on energy drinks and VAT"
    },
    "scenario": {
      "ar": "مورّد في عُمان يبيع مشروبات طاقة خاضعة للضريبة الانتقائية بنسبة 100%، وقيمتها الخاضعة للضريبة الانتقائية 12,000 ريال عُماني. في هذه الحالة تُحتسب ضريبة القيمة المضافة بنسبة 5% على القيمة شاملة الضريبة الانتقائية. احسب مجموع الضريبتين المستحقتين على التوريد.",
      "en": "A supplier in Oman sells energy drinks subject to excise tax at 100%, with an excise-taxable value of OMR 12,000. In this case VAT at 5% is charged on the excise-inclusive value. Calculate the two taxes combined on the supply."
    },
    "expectedAnswer": 13200,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة الانتقائية 12,000، وقيمة ضريبة القيمة المضافة 24,000 × 5% = 1,200، والمجموع 13,200 ريال.",
      "en": "Excise is 12,000; VAT is 24,000 × 5% = 1,200; combined tax is OMR 13,200."
    },
    "sourceSectionId": "OM-excise"
  },
  {
    "id": "country-om-withholding-gross-up",
    "countryCode": "OM",
    "kind": "withholding-tax",
    "title": {
      "ar": "الاستقطاع من المنبع مع شرط تحمّل الضريبة",
      "en": "Withholding tax with a gross-up clause"
    },
    "scenario": {
      "ar": "اتفقت شركة عُمانية مع مقدّم خدمات أجنبي لا منشأة دائمة له في عُمان على أن يستلم صافياً 72,000 ريال عُماني بعد استقطاع ضريبة بنسبة 10% من المبلغ الإجمالي، وتتحمل الشركة عبء الاستقطاع تعاقدياً. لا توجد معاهدة مخفّضة في الحالة. احسب مبلغ الضريبة المستقطعة الذي تورّده الشركة.",
      "en": "An Omani company agreed with a foreign service provider with no permanent establishment in Oman that the provider receives OMR 72,000 net after 10% withholding on the gross amount, with the company bearing the withholding contractually. No treaty reduction applies. Calculate the withholding tax the company remits."
    },
    "expectedAnswer": 8000,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المبلغ الإجمالي 72,000 ÷ 0.90 = 80,000، والضريبة 10% × 80,000 = 8,000 ريال.",
      "en": "Gross amount is 72,000 / 0.90 = 80,000; tax is 10% × 80,000 = OMR 8,000."
    },
    "sourceSectionId": "OM-withholding"
  },
  {
    "id": "country-om-credit-note-vat-return",
    "countryCode": "OM",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن لمرتجعات خاضعة لضريبة القيمة المضافة",
      "en": "Credit note for VATable returns"
    },
    "scenario": {
      "ar": "أصدرت منشأة عُمانية فاتورة بيع بقيمة 20,000 ريال عُماني قبل ضريبة القيمة المضافة بنسبة 5%. أعاد العميل لاحقاً بضاعة تمثل 25% من قيمة الفاتورة قبل الضريبة، وأصدرت المنشأة إشعاراً دائناً صحيحاً. احسب مبلغ ضريبة القيمة المضافة الواجب تخفيضه من ضريبة المخرجات.",
      "en": "An Omani business issued a sales invoice of OMR 20,000 before 5% VAT. The customer later returned goods representing 25% of the pre-tax invoice value and the business issued a valid credit note. Calculate the VAT amount to reduce output tax by."
    },
    "expectedAnswer": 250,
    "unit": {
      "ar": "OMR",
      "en": "OMR"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "قيمة المرتجعات قبل الضريبة 5,000، وضريبتها 5% × 5,000 = 250 ريالاً.",
      "en": "Returned value before tax is 5,000; its VAT is 5% × 5,000 = OMR 250."
    },
    "sourceSectionId": "OM-vat-credit-note"
  },
  {
    "id": "country-bh-payroll-sio-bahraini-2026",
    "countryCode": "BH",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراكات التأمين الاجتماعي لموظف بحريني",
      "en": "Social insurance contributions for a Bahraini employee"
    },
    "scenario": {
      "ar": "موظف بحريني في القطاع الخاص أجره الشهري الخاضع للاشتراك 1,200 دينار بحريني في عام 2026، وهو دون سقف 4,000 دينار. في الحالة: صاحب العمل يدفع 15% لفرع الشيخوخة والعجز والوفاة و3% لإصابات العمل، والموظف يدفع 7% للفرع الأول و1% للتأمين ضد التعطل، ولا تُحتسب حصص الحكومة أو صندوق العمل. احسب إجمالي الاشتراكات الشهرية المحسوبة على الطرفين.",
      "en": "A Bahraini private-sector employee has a contributory monthly wage of BHD 1,200 in 2026, below the BHD 4,000 ceiling. In this case the employer pays 15% for old-age/disability/death and 3% for work injury, and the employee pays 7% for the first branch and 1% for unemployment insurance; government/Labour Fund shares are excluded. Calculate total monthly contributions for both parties."
    },
    "expectedAnswer": 312,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "صاحب العمل 18% والموظف 8%، والمجموع 26% × 1,200 = 312 ديناراً.",
      "en": "Employer 18% plus employee 8% equals 26% × 1,200 = BHD 312."
    },
    "sourceSectionId": "BH-social-insurance"
  },
  {
    "id": "country-bh-vat-invoice-discount-input",
    "countryCode": "BH",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي ضريبة القيمة المضافة في البحرين",
      "en": "Net VAT in Bahrain"
    },
    "scenario": {
      "ar": "باعت منشأة بحرينية مسجلة خدمات خاضعة للنسبة الأساسية لضريبة القيمة المضافة 10% بقيمة 45,000 دينار بحريني قبل الضريبة، مع خصم فوري موثق بنسبة 20% في الفاتورة. ضريبة المدخلات القابلة للخصم في الفترة 950 ديناراً. احسب صافي ضريبة القيمة المضافة المستحقة.",
      "en": "A registered Bahraini business sold standard-rated (10% VAT) services for BHD 45,000 before tax, with a documented immediate invoice discount of 20%. Deductible input tax for the period is BHD 950. Calculate net VAT payable."
    },
    "expectedAnswer": 2650,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة بعد الخصم 36,000، وضريبة المخرجات 3,600، والصافي 3,600 − 950 = 2,650 ديناراً.",
      "en": "Value after discount is 36,000; output tax is 3,600; net is 3,600 − 950 = BHD 2,650."
    },
    "sourceSectionId": "BH-vat"
  },
  {
    "id": "country-bh-end-service-non-bahraini",
    "countryCode": "BH",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة لعامل غير بحريني",
      "en": "End-of-service indemnity for a non-Bahraini worker"
    },
    "scenario": {
      "ar": "عامل غير بحريني أجره الشهري الأخير المحتسب للمكافأة 800 دينار بحريني وخدمته 5 سنوات كاملة. القاعدة المعطاة: نصف شهر عن كل سنة من السنوات الثلاث الأولى، وشهر كامل عن كل سنة بعد ذلك. احسب إجمالي مكافأة نهاية الخدمة المستحقة عن مدة الخدمة، بصرف النظر عن جهة الصرف.",
      "en": "A non-Bahraini worker's final monthly wage for indemnity purposes is BHD 800 and service is exactly 5 years. Given rule: half a month for each of the first three years and one month for each later year. Calculate total end-of-service indemnity for the service period, regardless of who pays it."
    },
    "expectedAnswer": 2800,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "السنوات الثلاث الأولى 1.5 شهر، والسنتان التاليتان شهران، والمجموع 3.5 × 800 = 2,800 دينار.",
      "en": "First three years give 1.5 months and the next two give 2 months; total 3.5 × 800 = BHD 2,800."
    },
    "sourceSectionId": "BH-end-service"
  },
  {
    "id": "country-bh-vat-filing-month-end",
    "countryCode": "BH",
    "kind": "filing-deadline",
    "title": {
      "ar": "مهلة إقرار ضريبة القيمة المضافة الشهري",
      "en": "Monthly VAT return deadline"
    },
    "scenario": {
      "ar": "منشأة بحرينية تقدّم إقرار ضريبة القيمة المضافة شهرياً عن فترة يناير 2026. القاعدة المعطاة في الحالة: يُقدَّم الإقرار ويُسدَّد المستحق بنهاية الشهر التالي للفترة الضريبية. إذا جهّز المحاسب الإقرار في 10 فبراير 2026، فكم يوماً تبقّى حتى آخر يوم في المهلة؟",
      "en": "A Bahraini business files monthly VAT returns for the January 2026 period. Given rule: the return is filed and tax paid by the end of the month following the tax period. If the accountant prepared the return on 10 February 2026, how many days remained until the last day of the deadline?"
    },
    "expectedAnswer": 18,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "المهلة تنتهي في 28 فبراير 2026 لأن السنة غير كبيسة، ومن 10 فبراير تبقّى 18 يوماً.",
      "en": "The deadline is 28 February 2026, a non-leap year; from 10 February, 18 days remained."
    },
    "sourceSectionId": "BH-vat-filing"
  },
  {
    "id": "country-bh-dmtt-top-up",
    "countryCode": "BH",
    "kind": "corporate-tax",
    "title": {
      "ar": "الضريبة التكميلية المحلية الدنيا لمجموعة متعددة الجنسيات",
      "en": "Domestic minimum top-up tax for a multinational group"
    },
    "scenario": {
      "ar": "كيان بحريني ضمن مجموعة متعددة الجنسيات خاضعة للضريبة التكميلية المحلية الدنيا بنسبة 15%. ربحه المؤهل في البحرين 2,000,000 دينار بحريني، والضرائب المشمولة المحسوبة عليه 180,000 دينار، ولا توجد استبعادات على أساس الجوهر الاقتصادي في الحالة. احسب مبلغ الضريبة التكميلية المستحقة.",
      "en": "A Bahraini entity in a multinational group is subject to the 15% domestic minimum top-up tax. Its qualifying profit in Bahrain is BHD 2,000,000 and covered taxes are BHD 180,000, with no substance-based exclusion in this case. Calculate the top-up tax payable."
    },
    "expectedAnswer": 120000,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المعدل الفعلي 180,000 ÷ 2,000,000 = 9%، ونسبة التكميل 15% − 9% = 6%، والمبلغ 6% × 2,000,000 = 120,000 دينار.",
      "en": "Effective rate is 180,000/2,000,000 = 9%; top-up percentage is 15% − 9% = 6%; amount is 6% × 2,000,000 = BHD 120,000."
    },
    "sourceSectionId": "BH-dmtt"
  },
  {
    "id": "country-bh-excise-carbonated-vat",
    "countryCode": "BH",
    "kind": "excise-tax",
    "title": {
      "ar": "الضريبة الانتقائية على المشروبات الغازية وضريبة القيمة المضافة",
      "en": "Excise tax on carbonated drinks and VAT"
    },
    "scenario": {
      "ar": "يبيع مورّد بحريني مشروبات غازية خاضعة للضريبة الانتقائية بنسبة 50%، وقيمتها الخاضعة للضريبة الانتقائية 6,000 دينار بحريني. تُحتسب ضريبة القيمة المضافة بنسبة 10% في الحالة على القيمة شاملة الضريبة الانتقائية. احسب مجموع الضريبتين.",
      "en": "A Bahraini supplier sells carbonated drinks subject to excise tax at 50%, with an excise-taxable value of BHD 6,000. VAT at 10% is charged in this case on the excise-inclusive value. Calculate the two taxes combined."
    },
    "expectedAnswer": 3900,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة الانتقائية 3,000، وقيمة ضريبة القيمة المضافة 9,000 × 10% = 900، والمجموع 3,900 دينار.",
      "en": "Excise is 3,000; VAT is 9,000 × 10% = 900; combined tax is BHD 3,900."
    },
    "sourceSectionId": "BH-excise"
  },
  {
    "id": "country-bh-withholding-no-general-wht",
    "countryCode": "BH",
    "kind": "withholding-tax",
    "title": {
      "ar": "دفعة لغير مقيم في غياب استقطاع عام من المنبع",
      "en": "Payment to a non-resident with no general withholding tax"
    },
    "scenario": {
      "ar": "دفعت شركة بحرينية عادية، ليست شركة نفط وغاز وليست ضمن مجموعة خاضعة للضريبة التكميلية، مبلغ 90,000 دينار بحريني مقابل خدمات استشارية من مقدّم غير مقيم. القاعدة المعطاة في الحالة: لا تفرض البحرين ضريبة استقطاع عامة من المنبع على هذه الدفعة. احسب مبلغ الاستقطاع من المنبع الواجب خصمه من الدفعة.",
      "en": "An ordinary Bahraini company, neither an oil and gas company nor in a top-up-tax group, paid BHD 90,000 for consultancy services from a non-resident provider. Given rule: Bahrain imposes no general withholding tax on this payment. Calculate the withholding tax to deduct from the payment."
    },
    "expectedAnswer": 0,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "لعدم وجود ضريبة استقطاع عامة منطبقة على الدفعة في الحالة، يكون الاستقطاع صفراً رغم أن مبلغ الدفعة 90,000 دينار.",
      "en": "Because no general withholding tax applies to the payment in this case, withholding is zero despite the BHD 90,000 payment."
    },
    "sourceSectionId": "BH-withholding"
  },
  {
    "id": "country-bh-credit-note-vat",
    "countryCode": "BH",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن بعد إرجاع جزئي في البحرين",
      "en": "Credit note after a partial return in Bahrain"
    },
    "scenario": {
      "ar": "أصدرت منشأة بحرينية فاتورة بقيمة 11,000 دينار بحريني شاملة ضريبة القيمة المضافة بنسبة 10%. أعاد العميل ربع البضاعة من حيث القيمة، وأصدرت المنشأة إشعاراً دائناً صحيحاً. احسب مبلغ ضريبة القيمة المضافة في الإشعار الدائن.",
      "en": "A Bahraini business issued an invoice for BHD 11,000 including 10% VAT. The customer returned one quarter of the goods by value and the business issued a valid credit note. Calculate the VAT amount in the credit note."
    },
    "expectedAnswer": 250,
    "unit": {
      "ar": "BHD",
      "en": "BHD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "قيمة الفاتورة قبل الضريبة 10,000 وضريبتها 1,000؛ وربع الضريبة 250 ديناراً.",
      "en": "Pre-tax invoice value is 10,000 and VAT is 1,000; one quarter of the VAT is BHD 250."
    },
    "sourceSectionId": "BH-vat-credit-note"
  },
  {
    "id": "country-jo-payroll-ssc-branches",
    "countryCode": "JO",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراكات الضمان الاجتماعي في الأردن",
      "en": "Social security contributions in Jordan"
    },
    "scenario": {
      "ar": "موظف في القطاع الخاص الأردني أجره الشهري الخاضع للضمان 1,800 دينار أردني، وهو دون الحد الأعلى للأجر الخاضع. حصة المؤمن عليه 7.5% (6.5% شيخوخة وعجز ووفاة و1% تعطل عن العمل)، وحصة المنشأة 14.25% (11% و2% إصابات عمل و0.75% أمومة و0.5% تعطل). احسب إجمالي الاشتراك الشهري للطرفين.",
      "en": "A Jordanian private-sector employee has a contributory monthly wage of JOD 1,800, below the insurable-wage ceiling. The insured person's share is 7.5% (6.5% old-age/disability/death and 1% unemployment) and the establishment's share is 14.25% (11%, 2% work injury, 0.75% maternity, 0.5% unemployment). Calculate total monthly contributions for both parties."
    },
    "expectedAnswer": 391.5,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المجموع 21.75% × 1,800 = 391.5 ديناراً.",
      "en": "Combined rate is 21.75% × 1,800 = JOD 391.5."
    },
    "sourceSectionId": "JO-social-security"
  },
  {
    "id": "country-jo-gst-invoice-discount-input",
    "countryCode": "JO",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي الضريبة العامة على المبيعات في الأردن",
      "en": "Net general sales tax in Jordan"
    },
    "scenario": {
      "ar": "باعت منشأة أردنية مسجلة سلعاً خاضعة للضريبة العامة على المبيعات بنسبة 16% بقيمة 25,000 دينار أردني قبل الضريبة، مع خصم فوري موثق بنسبة 8% في الفاتورة. ضريبة المدخلات القابلة للخصم في الفترة 1,700 دينار. احسب صافي الضريبة المستحقة.",
      "en": "A registered Jordanian business sold goods subject to 16% general sales tax for JOD 25,000 before tax, with a documented immediate invoice discount of 8%. Deductible input tax for the period is JOD 1,700. Calculate net tax payable."
    },
    "expectedAnswer": 1980,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة بعد الخصم 23,000، وضريبة المخرجات 16% × 23,000 = 3,680، والصافي 3,680 − 1,700 = 1,980 ديناراً.",
      "en": "Value after discount is 23,000; output tax is 16% × 23,000 = 3,680; net is 3,680 − 1,700 = JOD 1,980."
    },
    "sourceSectionId": "JO-sales-tax"
  },
  {
    "id": "country-jo-end-service-not-ssc",
    "countryCode": "JO",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة لعامل غير خاضع للضمان",
      "en": "End-of-service award for a worker not under social security"
    },
    "scenario": {
      "ar": "عامل أردني غير خاضع لأحكام قانون الضمان الاجتماعي في هذه الحالة، أجره الشهري الأخير 700 دينار أردني وخدمته 4 سنوات و6 أشهر. القاعدة المعطاة: يستحق أجر شهر عن كل سنة خدمة، ويُحتسب الجزء من السنة تناسبياً. احسب مكافأة نهاية الخدمة.",
      "en": "A Jordanian worker not subject to the Social Security Law in this case has a final monthly wage of JOD 700 and service of 4 years and 6 months. Given rule: entitlement is one month's wage per year of service, pro-rated for part years. Calculate the end-of-service award."
    },
    "expectedAnswer": 3150,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الخدمة 4.5 سنة، والمكافأة 4.5 × 700 = 3,150 ديناراً.",
      "en": "Service is 4.5 years; award is 4.5 × 700 = JOD 3,150."
    },
    "sourceSectionId": "JO-labour-end-service"
  },
  {
    "id": "country-jo-sales-tax-filing-bimonthly",
    "countryCode": "JO",
    "kind": "filing-deadline",
    "title": {
      "ar": "مهلة إقرار الضريبة العامة على المبيعات",
      "en": "General sales tax return deadline"
    },
    "scenario": {
      "ar": "منشأة أردنية تقدّم إقرار الضريبة العامة على المبيعات عن فترة شهرين هي يناير وفبراير 2026. القاعدة المعطاة في الحالة: يُقدَّم الإقرار خلال الشهر التالي لانتهاء الفترة، وآخر يوم هو نهاية ذلك الشهر. إذا أُعدّ الإقرار في 12 مارس 2026، فكم يوماً تبقّى حتى آخر يوم في المهلة؟",
      "en": "A Jordanian business files its general sales tax return for the two-month period of January and February 2026. Given rule: the return is filed during the month following the period, with the last day being that month's end. If the return was prepared on 12 March 2026, how many days remained until the deadline's last day?"
    },
    "expectedAnswer": 19,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "المهلة تنتهي في 31 مارس، ومن 12 مارس تبقّى 19 يوماً.",
      "en": "The deadline ends on 31 March; from 12 March, 19 days remained."
    },
    "sourceSectionId": "JO-sales-tax-filing"
  },
  {
    "id": "country-jo-corporate-tax-national-contribution",
    "countryCode": "JO",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة الدخل والمساهمة الوطنية على شركة أردنية",
      "en": "Income tax and national contribution for a Jordanian company"
    },
    "scenario": {
      "ar": "شركة أردنية عادية ليست بنكاً ولا من القطاعات ذات النسبة الأعلى، دخلها الخاضع للضريبة 300,000 دينار أردني. نسبة ضريبة الدخل 20%، وتُضاف مساهمة وطنية بنسبة 1% من الدخل الخاضع ذاته، وقد سددت الشركة دفعات على الحساب قدرها 18,000 دينار. احسب الرصيد المستحق.",
      "en": "An ordinary Jordanian company, not a bank or higher-rate sector company, has taxable income of JOD 300,000. Income tax is 20% and a national contribution of 1% of the same taxable income is added; payments on account were JOD 18,000. Calculate the balance payable."
    },
    "expectedAnswer": 45000,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة والمساهمة 21% × 300,000 = 63,000، والرصيد 63,000 − 18,000 = 45,000 دينار.",
      "en": "Tax plus contribution is 21% × 300,000 = 63,000; balance is 63,000 − 18,000 = JOD 45,000."
    },
    "sourceSectionId": "JO-corporate-tax"
  },
  {
    "id": "country-jo-special-sales-tax-telecom",
    "countryCode": "JO",
    "kind": "excise-tax",
    "title": {
      "ar": "الضريبة الخاصة على خدمات اتصالات خاضعة",
      "en": "Special sales tax on taxable telecom services"
    },
    "scenario": {
      "ar": "قدّمت منشأة أردنية خدمات اتصالات خاضعة في هذه الحالة لضريبة خاصة على المبيعات بنسبة 24% بدلاً من النسبة العامة، وقيمة الخدمات قبل الضريبة 15,000 دينار أردني. منحت المنشأة خصماً فورياً موثقاً بنسبة 10% قبل احتساب الضريبة. احسب مبلغ الضريبة الخاصة المستحقة.",
      "en": "A Jordanian business supplied telecom services subject in this case to special sales tax at 24% instead of the general rate; the pre-tax value is JOD 15,000. It gave a documented immediate discount of 10% before tax. Calculate the special sales tax payable."
    },
    "expectedAnswer": 3240,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة بعد الخصم 13,500، والضريبة 24% × 13,500 = 3,240 ديناراً.",
      "en": "Value after discount is 13,500; tax is 24% × 13,500 = JOD 3,240."
    },
    "sourceSectionId": "JO-special-sales-tax"
  },
  {
    "id": "country-jo-withholding-nonresident-gross-up",
    "countryCode": "JO",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع ضريبة دخل غير المقيم مع تحمّل العبء",
      "en": "Non-resident income tax withholding with gross-up"
    },
    "scenario": {
      "ar": "اتفقت شركة أردنية مع مقدّم خدمات غير مقيم على أن يستلم صافياً 45,000 دينار أردني بعد اقتطاع ضريبة بنسبة 10% من المبلغ الإجمالي الخاضع، وتتحمل الشركة عبء الاقتطاع تعاقدياً، ولا توجد إعفاءات أو معاهدة مخفّضة في الحالة. احسب مبلغ الضريبة المقتطعة.",
      "en": "A Jordanian company agreed with a non-resident service provider that the provider receives JOD 45,000 net after 10% withholding on the gross taxable amount, with the company bearing the withholding contractually and no exemption or treaty reduction. Calculate the tax withheld."
    },
    "expectedAnswer": 5000,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المبلغ الإجمالي 45,000 ÷ 0.90 = 50,000، والضريبة 10% × 50,000 = 5,000 دينار.",
      "en": "Gross amount is 45,000 / 0.90 = 50,000; tax is 10% × 50,000 = JOD 5,000."
    },
    "sourceSectionId": "JO-withholding"
  },
  {
    "id": "country-jo-credit-note-gst",
    "countryCode": "JO",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن لمرتجعات في الأردن",
      "en": "Credit note for returns in Jordan"
    },
    "scenario": {
      "ar": "أصدرت منشأة أردنية فاتورة بقيمة 5,800 دينار أردني شاملة الضريبة العامة على المبيعات بنسبة 16%. أعاد العميل بضاعة تمثل 30% من قيمة الفاتورة، وأصدرت المنشأة إشعاراً دائناً صحيحاً. احسب مبلغ الضريبة في الإشعار الدائن.",
      "en": "A Jordanian business issued an invoice for JOD 5,800 including 16% general sales tax. The customer returned goods representing 30% of the invoice value and the business issued a valid credit note. Calculate the tax amount in the credit note."
    },
    "expectedAnswer": 240,
    "unit": {
      "ar": "JOD",
      "en": "JOD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "قيمة الفاتورة قبل الضريبة 5,000 وضريبتها 800؛ و30% من الضريبة تساوي 240 ديناراً.",
      "en": "Pre-tax value is 5,000 and tax is 800; 30% of the tax is JOD 240."
    },
    "sourceSectionId": "JO-sales-tax-credit-note"
  },
  {
    "id": "country-lb-payroll-nssf-ceilings",
    "countryCode": "LB",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراكات الضمان الاجتماعي اللبناني مع سقوف الفروع",
      "en": "Lebanese social security contributions with branch ceilings"
    },
    "scenario": {
      "ar": "موظف لبناني راتبه الشهري الخاضع 90,000,000 ليرة لبنانية. في الحالة: فرع المرض والأمومة 8% على صاحب العمل بسقف شهري 120,000,000 ليرة، وفرع التقديمات العائلية 6% على صاحب العمل بسقف 28,000,000 ليرة، وفرع تعويض نهاية الخدمة 8.5% على صاحب العمل دون سقف. احسب إجمالي اشتراكات صاحب العمل الشهرية فقط.",
      "en": "A Lebanese employee's contributory monthly salary is LBP 90,000,000. In this case: sickness/maternity is 8% employer with a monthly ceiling of LBP 120,000,000, family allowances 6% employer with a ceiling of LBP 28,000,000, and end-of-service 8.5% employer with no ceiling. Calculate total monthly employer contributions only."
    },
    "expectedAnswer": 16530000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "المرض والأمومة 7,200,000، والتقديمات العائلية 6% × 28,000,000 = 1,680,000، ونهاية الخدمة 7,650,000، والمجموع 16,530,000 ليرة.",
      "en": "Sickness/maternity is 7,200,000; family allowances are 6% × 28,000,000 = 1,680,000; end-of-service is 7,650,000; total is LBP 16,530,000."
    },
    "sourceSectionId": "LB-social-security"
  },
  {
    "id": "country-lb-vat-invoice-discount-input",
    "countryCode": "LB",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي الضريبة على القيمة المضافة في لبنان",
      "en": "Net VAT in Lebanon"
    },
    "scenario": {
      "ar": "باعت شركة لبنانية خاضعة للضريبة على القيمة المضافة بنسبة 11% خدمات بقيمة 400,000,000 ليرة لبنانية قبل الضريبة، مع خصم فوري موثق بنسبة 15% في الفاتورة. الضريبة القابلة للحسم على المشتريات في الفترة 12,000,000 ليرة. احسب صافي الضريبة المستحقة.",
      "en": "A Lebanese company subject to 11% VAT sold services for LBP 400,000,000 before tax, with a documented immediate invoice discount of 15%. Deductible input VAT for the period is LBP 12,000,000. Calculate net VAT payable."
    },
    "expectedAnswer": 25400000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "القيمة بعد الخصم 340,000,000، وضريبة المخرجات 37,400,000، والصافي 37,400,000 − 12,000,000 = 25,400,000 ليرة.",
      "en": "Value after discount is 340,000,000; output tax is 37,400,000; net is 37,400,000 − 12,000,000 = LBP 25,400,000."
    },
    "sourceSectionId": "LB-vat"
  },
  {
    "id": "country-lb-end-service-top-up",
    "countryCode": "LB",
    "kind": "end-of-service",
    "title": {
      "ar": "تسوية تعويض نهاية الخدمة مع الصندوق",
      "en": "End-of-service indemnity settlement with the fund"
    },
    "scenario": {
      "ar": "موظف لبناني راتبه الشهري الأخير المحتسب للتعويض 60,000,000 ليرة لبنانية وخدمته 12 سنة كاملة، واستحقاقه الكامل في الحالة يساوي الراتب الأخير مضروباً في سنوات الخدمة. بلغت الاشتراكات والفوائد المحتسبة له لدى الصندوق الوطني للضمان الاجتماعي 500,000,000 ليرة. احسب مبلغ التسوية الإضافي الذي يدفعه صاحب العمل للصندوق لتغطية الفرق.",
      "en": "A Lebanese employee's final monthly salary for indemnity purposes is LBP 60,000,000 with exactly 12 years of service, and full entitlement in this case equals final salary multiplied by years of service. Contributions and interest credited with the National Social Security Fund total LBP 500,000,000. Calculate the additional settlement the employer pays the fund to cover the difference."
    },
    "expectedAnswer": 220000000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "التعويض الكامل 60,000,000 × 12 = 720,000,000، والفرق 720,000,000 − 500,000,000 = 220,000,000 ليرة.",
      "en": "Full indemnity is 60,000,000 × 12 = 720,000,000; difference is 720,000,000 − 500,000,000 = LBP 220,000,000."
    },
    "sourceSectionId": "LB-end-service"
  },
  {
    "id": "country-lb-vat-filing-20-days",
    "countryCode": "LB",
    "kind": "filing-deadline",
    "title": {
      "ar": "مهلة التصريح الدوري للضريبة على القيمة المضافة",
      "en": "Periodic VAT return deadline"
    },
    "scenario": {
      "ar": "شركة لبنانية تقدّم تصريح الضريبة على القيمة المضافة عن فصل ينتهي في 31 مارس 2026. القاعدة المعطاة في الحالة: يُقدَّم التصريح الدوري وتُسدَّد الضريبة خلال 20 يوماً من انتهاء الفترة الضريبية. إذا أُعدّ التصريح في 5 أبريل 2026، فكم يوماً تبقّى حتى آخر يوم في المهلة؟",
      "en": "A Lebanese company files its VAT return for a quarter ending 31 March 2026. Given rule: the periodic return is filed and tax paid within 20 days after the tax period ends. If the return was prepared on 5 April 2026, how many days remained until the deadline's last day?"
    },
    "expectedAnswer": 15,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "المهلة تنتهي في 20 أبريل، ومن 5 أبريل تبقّى 15 يوماً.",
      "en": "The deadline ends on 20 April; from 5 April, 15 days remained."
    },
    "sourceSectionId": "LB-vat-filing"
  },
  {
    "id": "country-lb-corporate-tax-adjustments",
    "countryCode": "LB",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة دخل شركة أموال لبنانية بعد التسويات",
      "en": "Lebanese capital company income tax after adjustments"
    },
    "scenario": {
      "ar": "شركة أموال لبنانية ربحها المحاسبي 900,000,000 ليرة لبنانية. أُضيفت أعباء غير قابلة للتنزيل قدرها 60,000,000 ليرة، وخُصمت إيرادات غير خاضعة قدرها 40,000,000 ليرة، وهما التعديلان الوحيدان. نسبة الضريبة 17%، وسددت الشركة دفعات مسبقة قدرها 100,000,000 ليرة. احسب الرصيد المستحق.",
      "en": "A Lebanese capital company has accounting profit of LBP 900,000,000. Non-deductible charges of LBP 60,000,000 are added back and non-taxable income of LBP 40,000,000 is deducted; these are the only adjustments. The tax rate is 17% and advance payments were LBP 100,000,000. Calculate the balance payable."
    },
    "expectedAnswer": 56400000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "الربح الخاضع 920,000,000، والضريبة 17% = 156,400,000، والرصيد 156,400,000 − 100,000,000 = 56,400,000 ليرة.",
      "en": "Taxable profit is 920,000,000; tax at 17% is 156,400,000; balance is 156,400,000 − 100,000,000 = LBP 56,400,000."
    },
    "sourceSectionId": "LB-corporate-tax"
  },
  {
    "id": "country-lb-excise-scheduled-rate-vat",
    "countryCode": "LB",
    "kind": "excise-tax",
    "title": {
      "ar": "رسم استهلاك داخلي وفق جدول معطى وضريبة القيمة المضافة",
      "en": "Internal consumption duty at a given schedule rate and VAT"
    },
    "scenario": {
      "ar": "تبيع منشأة لبنانية سلعة خاضعة في هذه الحالة لرسم استهلاك داخلي بنسبة 15% وفق الجدول المعطى في ملف الحالة، وقيمتها قبل الرسم والضريبة 80,000,000 ليرة لبنانية. تُحتسب الضريبة على القيمة المضافة بنسبة 11% على القيمة شاملة الرسم. احسب مجموع الرسم والضريبة.",
      "en": "A Lebanese business sells a good subject in this case to internal consumption duty at 15% under the schedule given in the case file; its value before duty and tax is LBP 80,000,000. VAT at 11% is charged on the duty-inclusive value. Calculate duty and VAT combined."
    },
    "expectedAnswer": 22120000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "الرسم 12,000,000، وقيمة الضريبة على القيمة المضافة 92,000,000 × 11% = 10,120,000، والمجموع 22,120,000 ليرة.",
      "en": "Duty is 12,000,000; VAT is 92,000,000 × 11% = 10,120,000; combined amount is LBP 22,120,000."
    },
    "sourceSectionId": "LB-excise"
  },
  {
    "id": "country-lb-withholding-nonresident-services",
    "countryCode": "LB",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع الضريبة عن خدمات غير مقيم في لبنان",
      "en": "Withholding tax on non-resident services in Lebanon"
    },
    "scenario": {
      "ar": "دفعت شركة لبنانية مبلغ 200,000,000 ليرة لبنانية مقابل خدمات قُدّمت في لبنان من مقدّم غير مقيم لا منشأة دائمة له فيها. القاعدة المعطاة في الحالة: تُقتطع ضريبة بمعدل فعلي 8.5% من إجمالي المبلغ، ولا توجد معاهدة مخفّضة. احسب مبلغ الضريبة المقتطعة.",
      "en": "A Lebanese company paid LBP 200,000,000 for services performed in Lebanon by a non-resident provider with no permanent establishment there. Given rule: tax is withheld at an effective 8.5% of the gross amount, with no treaty reduction. Calculate the tax withheld."
    },
    "expectedAnswer": 17000000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "الضريبة 8.5% × 200,000,000 = 17,000,000 ليرة.",
      "en": "Tax is 8.5% × 200,000,000 = LBP 17,000,000."
    },
    "sourceSectionId": "LB-withholding"
  },
  {
    "id": "country-lb-credit-note-vat",
    "countryCode": "LB",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن لمرتجعات في لبنان",
      "en": "Credit note for returns in Lebanon"
    },
    "scenario": {
      "ar": "أصدرت شركة لبنانية فاتورة بقيمة 111,000,000 ليرة لبنانية شاملة الضريبة على القيمة المضافة بنسبة 11%. أعاد العميل بضاعة تمثل 20% من قيمة الفاتورة، وأصدرت الشركة إشعاراً دائناً صحيحاً. احسب مبلغ الضريبة على القيمة المضافة في الإشعار الدائن.",
      "en": "A Lebanese company issued an invoice for LBP 111,000,000 including 11% VAT. The customer returned goods representing 20% of the invoice value and the company issued a valid credit note. Calculate the VAT amount in the credit note."
    },
    "expectedAnswer": 2200000,
    "unit": {
      "ar": "LBP",
      "en": "LBP"
    },
    "tolerance": 1,
    "explanation": {
      "ar": "قيمة الفاتورة قبل الضريبة 100,000,000 وضريبتها 11,000,000؛ و20% من الضريبة تساوي 2,200,000 ليرة.",
      "en": "Pre-tax value is 100,000,000 and VAT is 11,000,000; 20% of the VAT is LBP 2,200,000."
    },
    "sourceSectionId": "LB-vat-credit-note"
  },
  {
    "id": "country-sy-payroll-social-total",
    "countryCode": "SY",
    "kind": "payroll-social",
    "title": {
      "ar": "إجمالي اشتراكات التأمينات الاجتماعية",
      "en": "Total social-insurance contributions"
    },
    "scenario": {
      "ar": "الأجر الخاضع الشهري 2,000,000 ليرة سورية. حصة صاحب العمل 17.1% وحصة العامل 7%. احسب إجمالي الاشتراكات الشهرية.",
      "en": "Monthly insurable wage is SYP 2,000,000. Employer share is 17.1% and employee share 7%. Calculate total monthly contributions."
    },
    "expectedAnswer": 482000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "2,000,000 × (17.1% + 7%) = 2,000,000 × 24.1% = 482,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "2,000,000 × (17.1% + 7%) = 482,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-social-insurance"
  },
  {
    "id": "country-sy-invoice-expenditure-levy",
    "countryCode": "SY",
    "kind": "invoice-tax",
    "title": {
      "ar": "فاتورة خاضعة لرسم الإنفاق الاستهلاكي",
      "en": "Invoice subject to expenditure levy"
    },
    "scenario": {
      "ar": "قيمة سلعة خاضعة لفئة رسم إنفاق استهلاكي نسبتها 10% هي 5,000,000 ليرة سورية قبل الرسم، ولا توجد ضريبة قيمة مضافة عامة في هذا السيناريو. احسب إجمالي الفاتورة.",
      "en": "A good in a 10% expenditure-levy category costs SYP 5,000,000 before levy; there is no general VAT in this scenario. Calculate the invoice total."
    },
    "expectedAnswer": 5500000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الرسم 500,000، والإجمالي 5,000,000 + 500,000 = 5,500,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "Levy is 500,000; total is 5,500,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-consumption-levy"
  },
  {
    "id": "country-sy-end-of-service-uninsured",
    "countryCode": "SY",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية خدمة لعامل غير مؤمّن",
      "en": "End-of-service for an uninsured worker"
    },
    "scenario": {
      "ar": "عامل غير مشمول بالتأمينات، وينص عقده على أجر شهر عن كل سنة خدمة متناسبة. أجره الأخير 1,800,000 ليرة سورية وخدمته 6 سنوات و6 أشهر. احسب المستحق.",
      "en": "An uninsured worker's contract grants one month's wage per year of service, pro-rated. Final wage is SYP 1,800,000 and service is 6 years 6 months. Calculate the entitlement."
    },
    "expectedAnswer": 11700000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "1,800,000 × 6.5 = 11,700,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "1,800,000 × 6.5 = 11,700,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-end-of-service"
  },
  {
    "id": "country-sy-filing-late-days",
    "countryCode": "SY",
    "kind": "filing-deadline",
    "title": {
      "ar": "أيام التأخير في تقديم الإقرار",
      "en": "Days of late filing"
    },
    "scenario": {
      "ar": "الموعد النهائي المعتمد في هذا السيناريو لإقرار شركة هو 31 أيار/مايو، وقُدّم الإقرار في 30 حزيران/يونيو من السنة نفسها دون تمديد. احسب أيام التأخير.",
      "en": "The approved deadline in this scenario for a company return is 31 May, and it was filed on 30 June of the same year with no extension. Calculate days late."
    },
    "expectedAnswer": 30,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "من 31 أيار/مايو إلى 30 حزيران/يونيو = 30 يوماً. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "31 May to 30 June is 30 days. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-filing-deadlines"
  },
  {
    "id": "country-sy-corporate-tax-advance",
    "countryCode": "SY",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة شركات بعد الدفعات المقدمة",
      "en": "Corporate tax after advance payments"
    },
    "scenario": {
      "ar": "الربح الخاضع لشركة عادية 100,000,000 ليرة سورية، والمعدل المعتمد في السيناريو 20%، وسددت دفعات مقدمة قدرها 5,000,000. احسب الرصيد المستحق.",
      "en": "A regular company's taxable profit is SYP 100,000,000, the scenario rate is 20%, and advance payments were SYP 5,000,000. Calculate the balance due."
    },
    "expectedAnswer": 15000000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة 20,000,000 ناقص 5,000,000 = 15,000,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "Tax 20,000,000 less 5,000,000 = 15,000,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-corporate-tax"
  },
  {
    "id": "country-sy-excise-levy-category",
    "countryCode": "SY",
    "kind": "excise-tax",
    "title": {
      "ar": "رسم على سلعة من فئة مرتفعة",
      "en": "Levy on a high-rate category good"
    },
    "scenario": {
      "ar": "قيمة سلعة قبل الرسم 2,500,000 ليرة سورية، وفئة رسم الإنفاق الاستهلاكي المطبقة في السيناريو 40%. احسب الرسم وحده.",
      "en": "A good costs SYP 2,500,000 before levy and the scenario expenditure-levy category is 40%. Calculate the levy alone."
    },
    "expectedAnswer": 1000000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "2,500,000 × 40% = 1,000,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "2,500,000 × 40% = 1,000,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-expenditure-levy-rates"
  },
  {
    "id": "country-sy-withholding-nonresident-services",
    "countryCode": "SY",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع من مقابل خدمات غير مقيم",
      "en": "Withholding on non-resident services"
    },
    "scenario": {
      "ar": "دُفع لغير مقيم مقابل خدمات 10,000,000 ليرة سورية، ويُقتطع 10% ضريبة أرباح و2% ضريبة رواتب. احسب إجمالي الاقتطاع.",
      "en": "A non-resident was paid SYP 10,000,000 for services, subject to 10% profits tax plus 2% salary tax withholding. Calculate total withholding."
    },
    "expectedAnswer": 1200000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "10,000,000 × 12% = 1,200,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "10,000,000 × 12% = 1,200,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-withholding"
  },
  {
    "id": "country-sy-credit-note-levy",
    "countryCode": "SY",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل الرسم",
      "en": "Credit note including levy"
    },
    "scenario": {
      "ar": "فاتورة أصلية بقيمة 4,000,000 ليرة سورية قبل رسم 10%، ثم أُعيدت بضاعة تعادل 25% من القيمة قبل الرسم. احسب إجمالي الإشعار الدائن شاملاً الرسم.",
      "en": "An original invoice was SYP 4,000,000 before a 10% levy; goods equal to 25% of the pre-levy value were returned. Calculate the total credit note including levy."
    },
    "expectedAnswer": 1100000,
    "unit": {
      "ar": "SYP",
      "en": "SYP"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة المرتجعة 1,000,000 ورسمها 100,000، فيكون الإجمالي 1,100,000. تنبيه: تختلف التطبيقات بحسب القطاع والجهة المسيطرة فعلياً وإعادة تسمية العملة، ويجب التحقق من التعليمات النافذة لدى وزارة المالية والمؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد؛ ولا يُفترض نفاذ مشروع الإصلاح الضريبي.",
      "en": "Returned value 1,000,000 plus levy 100,000 = 1,100,000. Caveat: application varies by sector, the authority actually in control and currency redenomination; verify current Ministry of Finance and social-insurance instructions, and do not assume the draft tax reform is in force."
    },
    "sourceSectionId": "SY-credit-notes"
  },
  {
    "id": "country-iq-payroll-social-total",
    "countryCode": "IQ",
    "kind": "payroll-social",
    "title": {
      "ar": "إجمالي اشتراكات الضمان الاجتماعي",
      "en": "Total social-security contributions"
    },
    "scenario": {
      "ar": "في العراق الاتحادي، الأجر الخاضع 2,000,000 دينار عراقي لعامل عراقي في قطاع غير نفطي. حصة صاحب العمل 12% وحصة العامل 5%. احسب الإجمالي الشهري.",
      "en": "In Federal Iraq, insurable wage is IQD 2,000,000 for an Iraqi employee outside oil and gas. Employer share is 12% and employee share 5%. Calculate the monthly total."
    },
    "expectedAnswer": 340000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "2,000,000 × 17% = 340,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "2,000,000 × 17% = 340,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-social-security"
  },
  {
    "id": "country-iq-invoice-sales-tax",
    "countryCode": "IQ",
    "kind": "invoice-tax",
    "title": {
      "ar": "ضريبة مبيعات على خدمة خاضعة",
      "en": "Sales tax on a taxable service"
    },
    "scenario": {
      "ar": "قيمة خدمة خاضعة لضريبة مبيعات نسبتها 10% في هذا السيناريو هي 1,500,000 دينار عراقي قبل الضريبة، ولا توجد ضريبة قيمة مضافة عامة. احسب ضريبة المبيعات وحدها.",
      "en": "A service subject to 10% sales tax in this scenario costs IQD 1,500,000 before tax; there is no general VAT. Calculate sales tax alone."
    },
    "expectedAnswer": 150000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "1,500,000 × 10% = 150,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "1,500,000 × 10% = 150,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-sales-tax"
  },
  {
    "id": "country-iq-end-of-service-contract",
    "countryCode": "IQ",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية خدمة تعاقدية",
      "en": "Contractual end-of-service gratuity"
    },
    "scenario": {
      "ar": "ينص عقد عامل على أجر شهر عن كل سنة خدمة متناسبة، بصورة منفصلة عن الضمان الاجتماعي. الأجر الأخير 1,200,000 دينار عراقي والخدمة 4 سنوات و6 أشهر. احسب المستحق.",
      "en": "A contract grants one month's wage per year of service, pro-rated, separately from social security. Final wage is IQD 1,200,000 and service is 4 years 6 months. Calculate the entitlement."
    },
    "expectedAnswer": 5400000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "1,200,000 × 4.5 = 5,400,000. هذا حق تعاقدي في السيناريو وليس قاعدة عامة مفترضة. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "1,200,000 × 4.5 = 5,400,000. This is a contractual right in the scenario, not an assumed universal rule. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-end-of-service"
  },
  {
    "id": "country-iq-filing-deadline-difference",
    "countryCode": "IQ",
    "kind": "filing-deadline",
    "title": {
      "ar": "الفرق بين موعدي الإقرار الاتحادي والإقليمي",
      "en": "Difference between federal and regional filing deadlines"
    },
    "scenario": {
      "ar": "موعد إقرار ضريبة الشركات في العراق الاتحادي 31 أيار/مايو، وفي إقليم كردستان 30 حزيران/يونيو من السنة نفسها. احسب الفرق بالأيام.",
      "en": "The corporate return deadline is 31 May in Federal Iraq and 30 June in the Kurdistan Region in the same year. Calculate the difference in days."
    },
    "expectedAnswer": 30,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "من 31 أيار/مايو إلى 30 حزيران/يونيو = 30 يوماً. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "31 May to 30 June is 30 days. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-filing-deadlines"
  },
  {
    "id": "country-iq-corporate-tax-loss",
    "countryCode": "IQ",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة شركات بعد خسارة مرحّلة",
      "en": "Corporate tax after carried-forward loss"
    },
    "scenario": {
      "ar": "ربح شركة غير نفطية قبل الخسارة المرحّلة 200,000,000 دينار عراقي، والخسارة القابلة للخصم في السيناريو 40,000,000، والمعدل 15%. احسب الضريبة.",
      "en": "A non-oil company's profit before carried-forward loss is IQD 200,000,000, deductible loss in the scenario is IQD 40,000,000, and the rate is 15%. Calculate the tax."
    },
    "expectedAnswer": 24000000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الوعاء 160,000,000 × 15% = 24,000,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "Taxable base 160,000,000 × 15% = 24,000,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-corporate-tax"
  },
  {
    "id": "country-iq-excise-tobacco-sales-tax",
    "countryCode": "IQ",
    "kind": "excise-tax",
    "title": {
      "ar": "ضريبة مبيعات خاصة على التبغ",
      "en": "Special sales tax on tobacco"
    },
    "scenario": {
      "ar": "قيمة منتجات تبغ قبل الضريبة 800,000 دينار عراقي، والمعدل الخاص المعتمد في هذا السيناريو 100%. احسب الضريبة وحدها.",
      "en": "Tobacco products cost IQD 800,000 before tax and the special scenario rate is 100%. Calculate the tax alone."
    },
    "expectedAnswer": 800000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "800,000 × 100% = 800,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "800,000 × 100% = 800,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-special-sales-tax"
  },
  {
    "id": "country-iq-withholding-royalty",
    "countryCode": "IQ",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع من إتاوة لغير مقيم",
      "en": "Withholding on a non-resident royalty"
    },
    "scenario": {
      "ar": "دُفعت إتاوة قدرها 20,000,000 دينار عراقي لشركة غير مقيمة، ومعدل الاقتطاع في السيناريو 15% دون تخفيض اتفاقية. احسب الاقتطاع.",
      "en": "A royalty of IQD 20,000,000 was paid to a non-resident company at a 15% withholding rate with no treaty reduction. Calculate withholding."
    },
    "expectedAnswer": 3000000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "20,000,000 × 15% = 3,000,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "20,000,000 × 15% = 3,000,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-withholding"
  },
  {
    "id": "country-iq-credit-note-sales-tax",
    "countryCode": "IQ",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل ضريبة المبيعات",
      "en": "Credit note including sales tax"
    },
    "scenario": {
      "ar": "فاتورة بقيمة 3,000,000 دينار عراقي قبل ضريبة مبيعات 10%، ثم أُعيدت بضاعة تعادل 20% من القيمة قبل الضريبة. احسب إجمالي الإشعار الدائن.",
      "en": "An invoice was IQD 3,000,000 before 10% sales tax; goods equal to 20% of the pre-tax value were returned. Calculate the total credit note."
    },
    "expectedAnswer": 660000,
    "unit": {
      "ar": "IQD",
      "en": "IQD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة المرتجعة 600,000 وضريبتها 60,000، فيكون الإجمالي 660,000. تنبيه: يختلف التطبيق بين العراق الاتحادي وإقليم كردستان، وتوجد معدلات خاصة للنفط والغاز والأجانب؛ يجب التحقق من الهيئة العامة للضرائب أو سلطة الإقليم بحسب مكان النشاط.",
      "en": "Returned value 600,000 plus tax 60,000 = 660,000. Caveat: Federal Iraq and the Kurdistan Region differ, with special oil-and-gas and foreign-worker rates; verify with the General Commission for Taxes or the regional authority according to where the activity occurs."
    },
    "sourceSectionId": "IQ-credit-notes"
  },
  {
    "id": "country-ye-payroll-social-total",
    "countryCode": "YE",
    "kind": "payroll-social",
    "title": {
      "ar": "إجمالي اشتراكات التأمينات الاجتماعية",
      "en": "Total social-insurance contributions"
    },
    "scenario": {
      "ar": "الأجر الخاضع 600,000 ريال يمني. حصة العامل 6%، وحصة صاحب العمل 9% للشيخوخة والعجز والوفاة و4% إضافية لإصابات العمل. احسب الإجمالي الشهري.",
      "en": "Insurable wage is YER 600,000. Employee share is 6%; employer pays 9% for old age, disability and death plus 4% for work injury. Calculate the monthly total."
    },
    "expectedAnswer": 114000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "600,000 × (6% + 9% + 4%) = 600,000 × 19% = 114,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "600,000 × 19% = 114,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-social-insurance"
  },
  {
    "id": "country-ye-invoice-gst-net",
    "countryCode": "YE",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي ضريبة المبيعات العامة",
      "en": "Net general sales tax"
    },
    "scenario": {
      "ar": "مبيعات خاضعة بقيمة 4,000,000 ريال يمني قبل ضريبة مبيعات عامة 5%، وضريبة المدخلات القابلة للخصم 120,000. احسب الصافي المستحق.",
      "en": "Taxable sales are YER 4,000,000 before 5% general sales tax, with deductible input tax of YER 120,000. Calculate net tax due."
    },
    "expectedAnswer": 80000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "ضريبة المخرجات 200,000 ناقص المدخلات 120,000 = 80,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "Output tax 200,000 less input tax 120,000 = 80,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-general-sales-tax"
  },
  {
    "id": "country-ye-end-of-service",
    "countryCode": "YE",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة",
      "en": "End-of-service gratuity"
    },
    "scenario": {
      "ar": "يستحق عامل أجر شهر عن كل سنة خدمة كاملة وفق القاعدة المعطاة في السيناريو. أجره الأخير 450,000 ريال يمني وخدمته 7 سنوات كاملة. احسب المستحق.",
      "en": "Under the rule given in the scenario, a worker is entitled to one month's wage per full year of service. Final wage is YER 450,000 and service is 7 full years. Calculate the entitlement."
    },
    "expectedAnswer": 3150000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "450,000 × 7 = 3,150,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "450,000 × 7 = 3,150,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-end-of-service"
  },
  {
    "id": "country-ye-gst-filing-late-days",
    "countryCode": "YE",
    "kind": "filing-deadline",
    "title": {
      "ar": "أيام تأخير إقرار ضريبة المبيعات",
      "en": "Days late for sales-tax return"
    },
    "scenario": {
      "ar": "إقرار ضريبة المبيعات عن كانون الثاني/يناير مستحق خلال 21 يوماً بعد نهاية الشهر، أي 21 شباط/فبراير 2025، وقُدّم في 3 آذار/مارس 2025. احسب أيام التأخير.",
      "en": "The January sales-tax return is due within 21 days after month-end, i.e. 21 February 2025, and was filed on 3 March 2025. Calculate days late."
    },
    "expectedAnswer": 10,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "سنة 2025 ليست كبيسة؛ من 21 شباط/فبراير إلى 3 آذار/مارس = 10 أيام. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "2025 is not a leap year; 21 February to 3 March is 10 days. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-filing-deadlines"
  },
  {
    "id": "country-ye-corporate-tax-advance",
    "countryCode": "YE",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة شركات بعد دفعة مقدمة",
      "en": "Corporate tax after advance payment"
    },
    "scenario": {
      "ar": "الربح الخاضع لشركة عادية 50,000,000 ريال يمني، والمعدل 20%، وسددت دفعة مقدمة 4,000,000. احسب الرصيد المستحق.",
      "en": "A regular company's taxable profit is YER 50,000,000, the rate is 20%, and an advance payment of YER 4,000,000 was made. Calculate the balance due."
    },
    "expectedAnswer": 6000000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة 10,000,000 ناقص 4,000,000 = 6,000,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "Tax 10,000,000 less 4,000,000 = 6,000,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-corporate-tax"
  },
  {
    "id": "country-ye-excise-telecom-rate",
    "countryCode": "YE",
    "kind": "excise-tax",
    "title": {
      "ar": "المعدل الخاص لخدمات الاتصالات",
      "en": "Special rate for telecommunications services"
    },
    "scenario": {
      "ar": "قيمة خدمات اتصالات خاضعة لمعدل خاص 10% هي 2,000,000 ريال يمني قبل الضريبة. احسب الضريبة وحدها.",
      "en": "Telecommunications services subject to a special 10% rate cost YER 2,000,000 before tax. Calculate the tax alone."
    },
    "expectedAnswer": 200000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "2,000,000 × 10% = 200,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "2,000,000 × 10% = 200,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-special-sales-tax-rates"
  },
  {
    "id": "country-ye-withholding-nonresident",
    "countryCode": "YE",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع من مقابل خدمات غير مقيم",
      "en": "Withholding on non-resident services"
    },
    "scenario": {
      "ar": "دُفع لجهة غير مقيمة مقابل خدمات 10,000,000 ريال يمني، ومعدل الاقتطاع 10% دون خصومات أو تخفيض اتفاقية. احسب الاقتطاع.",
      "en": "A non-resident was paid YER 10,000,000 for services at a 10% withholding rate with no deductions or treaty reduction. Calculate withholding."
    },
    "expectedAnswer": 1000000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "10,000,000 × 10% = 1,000,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "10,000,000 × 10% = 1,000,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-withholding"
  },
  {
    "id": "country-ye-credit-note-gst",
    "countryCode": "YE",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل ضريبة المبيعات",
      "en": "Credit note including sales tax"
    },
    "scenario": {
      "ar": "أُصدر إشعار دائن عن بضاعة مرتجعة بقيمة 1,500,000 ريال يمني قبل ضريبة مبيعات عامة 5%. احسب إجمالي الإشعار الدائن.",
      "en": "A credit note was issued for returned goods worth YER 1,500,000 before 5% general sales tax. Calculate the total credit note."
    },
    "expectedAnswer": 1575000,
    "unit": {
      "ar": "YER",
      "en": "YER"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة 75,000، والإجمالي 1,500,000 + 75,000 = 1,575,000. تنبيه: تنقسم الإدارة الضريبية والتأمينية فعلياً بين عدن وصنعاء مع اختلاف العملة والتعليمات؛ يجب تحديد الإدارة المختصة والتحقق من تعليماتها قبل الاعتماد.",
      "en": "Tax is 75,000; total is 1,575,000. Caveat: tax and insurance administration is in practice split between Aden and Sana'a, with divergent currency and instructions; identify the competent administration and verify its rules before relying on the result."
    },
    "sourceSectionId": "YE-credit-notes"
  },
  {
    "id": "country-ps-payroll-income-tax-no-social",
    "countryCode": "PS",
    "kind": "payroll-social",
    "title": {
      "ar": "ضريبة راتب سنوية دون اشتراكات ضمان",
      "en": "Annual salary tax with no social contributions"
    },
    "scenario": {
      "ar": "الراتب السنوي الإجمالي لمقيم 120,000 شيكل، والإعفاء السنوي 36,000، ولا توجد خصومات أخرى ولا اشتراكات ضمان اجتماعي نافذة في السيناريو. الشرائح على الدخل الخاضع: 5% لأول 75,000 و10% لما يزيد حتى 150,000. احسب ضريبة السنة.",
      "en": "A resident's gross annual salary is ILS 120,000 with a ILS 36,000 annual exemption, no other deductions and no social-security contributions in force in the scenario. Bands on taxable income are 5% on the first ILS 75,000 and 10% above that up to ILS 150,000. Calculate annual tax."
    },
    "expectedAnswer": 4650,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الدخل الخاضع 84,000؛ الضريبة 75,000×5% + 9,000×10% = 3,750 + 900 = 4,650. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "Taxable income is 84,000; tax is 3,750 + 900 = 4,650. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-payroll-tax"
  },
  {
    "id": "country-ps-invoice-vat-net",
    "countryCode": "PS",
    "kind": "invoice-tax",
    "title": {
      "ar": "صافي ضريبة القيمة المضافة",
      "en": "Net value added tax"
    },
    "scenario": {
      "ar": "مبيعات خاضعة بقيمة 50,000 شيكل قبل ضريبة قيمة مضافة 16%، وضريبة المدخلات القابلة للخصم 3,000 شيكل. احسب الصافي المستحق.",
      "en": "Taxable sales are ILS 50,000 before 16% VAT, with deductible input VAT of ILS 3,000. Calculate net VAT due."
    },
    "expectedAnswer": 5000,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "ضريبة المخرجات 8,000 ناقص المدخلات 3,000 = 5,000. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "Output VAT 8,000 less input VAT 3,000 = 5,000. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-vat"
  },
  {
    "id": "country-ps-end-of-service",
    "countryCode": "PS",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة",
      "en": "End-of-service gratuity"
    },
    "scenario": {
      "ar": "يستحق عامل أجر شهر عن كل سنة خدمة متناسبة وفق القاعدة المعطاة. أجره الأخير 9,000 شيكل وخدمته 5 سنوات و8 أشهر. احسب المستحق.",
      "en": "Under the given rule, a worker is entitled to one month's wage per year of service, pro-rated. Final wage is ILS 9,000 and service is 5 years 8 months. Calculate the entitlement."
    },
    "expectedAnswer": 51000,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الخدمة 5 وثلثا سنة؛ 9,000 × 17/3 = 51,000. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "Service is 17/3 years; 9,000 × 17/3 = 51,000. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-end-of-service"
  },
  {
    "id": "country-ps-filing-late-days",
    "countryCode": "PS",
    "kind": "filing-deadline",
    "title": {
      "ar": "أيام تأخير الإقرار السنوي",
      "en": "Days late for annual return"
    },
    "scenario": {
      "ar": "الإقرار السنوي عن سنة تقويمية مستحق في 30 نيسان/أبريل، وقُدّم في 15 أيار/مايو دون تمديد. احسب أيام التأخير.",
      "en": "The annual return for a calendar year is due on 30 April and was filed on 15 May with no extension. Calculate days late."
    },
    "expectedAnswer": 15,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "من 30 نيسان/أبريل إلى 15 أيار/مايو = 15 يوماً. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "30 April to 15 May is 15 days. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-filing-deadlines"
  },
  {
    "id": "country-ps-corporate-tax-advance",
    "countryCode": "PS",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة شركات بعد دفعات مقدمة",
      "en": "Corporate tax after advance payments"
    },
    "scenario": {
      "ar": "الربح الخاضع لشركة عادية غير اتصالات وغير صاحبة امتياز أو احتكار هو 800,000 شيكل، والمعدل 15%، وسددت دفعات مقدمة 70,000. احسب الرصيد المستحق.",
      "en": "A regular company that is not a telecom, franchise or monopoly has taxable profit of ILS 800,000, the rate is 15%, and advance payments were ILS 70,000. Calculate the balance due."
    },
    "expectedAnswer": 50000,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة 120,000 ناقص 70,000 = 50,000. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "Tax 120,000 less 70,000 = 50,000. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-corporate-tax"
  },
  {
    "id": "country-ps-excise-none",
    "countryCode": "PS",
    "kind": "excise-tax",
    "title": {
      "ar": "عدم وجود ضريبة إنتاج خاصة",
      "en": "No excise tax"
    },
    "scenario": {
      "ar": "اشترت شركة سلعاً محلية بقيمة 100,000 شيكل قبل ضريبة القيمة المضافة، ولا توجد ضريبة إنتاج خاصة (excise) مفروضة في هذا السيناريو، مع بقاء ضريبة القيمة المضافة والجمارك أو ضريبة الشراء إن انطبقت منفصلة. احسب ضريبة الإنتاج الخاصة وحدها.",
      "en": "A company bought local goods for ILS 100,000 before VAT. No excise tax is imposed in this scenario, while VAT and any customs or purchase tax remain separate. Calculate excise tax alone."
    },
    "expectedAnswer": 0,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "لا توجد ضريبة إنتاج خاصة في السيناريو، فالمستحق منها صفر؛ ولا يعني ذلك إعفاءً من الضرائب الأخرى. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "No excise tax applies in the scenario, so excise due is zero; this does not exempt other taxes. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-excise"
  },
  {
    "id": "country-ps-withholding-nonresident",
    "countryCode": "PS",
    "kind": "withholding-tax",
    "title": {
      "ar": "اقتطاع نهائي من دفعة لغير مقيم",
      "en": "Final withholding on a payment to a non-resident"
    },
    "scenario": {
      "ar": "دفع مقيم لغير مقيم دخلاً خاضعاً في فلسطين قدره 100,000 شيكل، ومعدل الاقتطاع النهائي 10% دون تخفيض اتفاقية. احسب الاقتطاع.",
      "en": "A resident paid a non-resident ILS 100,000 of Palestinian-taxable income at a 10% final withholding rate with no treaty reduction. Calculate withholding."
    },
    "expectedAnswer": 10000,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "100,000 × 10% = 10,000. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "100,000 × 10% = 10,000. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-withholding"
  },
  {
    "id": "country-ps-credit-note-vat",
    "countryCode": "PS",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل ضريبة القيمة المضافة",
      "en": "Credit note including VAT"
    },
    "scenario": {
      "ar": "فاتورة بقيمة 25,000 شيكل قبل ضريبة قيمة مضافة 16%، ثم أُعيدت بضاعة تعادل 40% من القيمة قبل الضريبة. احسب إجمالي الإشعار الدائن.",
      "en": "An invoice was ILS 25,000 before 16% VAT; goods equal to 40% of the pre-tax value were returned. Calculate the total credit note."
    },
    "expectedAnswer": 11600,
    "unit": {
      "ar": "ILS",
      "en": "ILS"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة المرتجعة 10,000 وضريبتها 1,600، فيكون الإجمالي 11,600. تنبيه: قد يختلف التطبيق بين الضفة الغربية وغزة والقدس، وقانون الضمان الاجتماعي موقوف التنفيذ بحسب المصادر المستخدمة؛ يجب التحقق من وزارة المالية الفلسطينية والجهة المختصة قبل الاعتماد.",
      "en": "Returned value 10,000 plus VAT 1,600 = 11,600. Caveat: application may differ between the West Bank, Gaza and Jerusalem, and the social-security law is reported on hold; verify with the Palestinian Ministry of Finance and competent authority before relying on the result."
    },
    "sourceSectionId": "PS-credit-notes"
  },
  {
    "id": "country-ly-payroll-employer-social-base",
    "countryCode": "LY",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراك الضمان الاجتماعي على صاحب العمل في ليبيا",
      "en": "Libya employer social security contribution"
    },
    "scenario": {
      "ar": "يتقاضى موظف في طرابلس أجرًا خاضعًا للاشتراك قدره 6,000 دينار ليبي شهريًا. تنص تعليمات الحالة على أن حصة صاحب العمل 11.25% من الأجر الخاضع، وأن حصة الموظف تُخصم من أجره ولا تدخل في تكلفة صاحب العمل الإضافية. ما مقدار حصة صاحب العمل الشهرية؟",
      "en": "An employee in Tripoli earns contributory pay of LYD 6,000 per month. The case instructions state that the employer's share is 11.25% of contributory pay and that the employee's share is withheld from pay and is not an additional employer cost. What is the monthly employer share?"
    },
    "expectedAnswer": 675,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "6,000 × 11.25% = 675 دينارًا ليبيًا. لا تُضاف حصة الموظف لأنها مقتطعة من أجره.",
      "en": "6,000 × 11.25% = LYD 675. The employee share is not added because it is withheld from the employee's pay."
    },
    "sourceSectionId": "ly-payroll-social"
  },
  {
    "id": "country-ly-invoice-stamp-duty-discount",
    "countryCode": "LY",
    "kind": "invoice-tax",
    "title": {
      "ar": "رسم الدمغة على فاتورة بعد خصم تجاري في ليبيا",
      "en": "Libya stamp duty on an invoice after a trade discount"
    },
    "scenario": {
      "ar": "أصدرت شركة ليبية فاتورة بضاعة قيمتها 25,000 دينار ليبي قبل خصم تجاري فوري قدره 4% مذكور في الفاتورة. تنص تعليمات الحالة على احتساب رسم دمغة بنسبة 1% على القيمة الصافية بعد الخصم، ولا توجد ضريبة قيمة مضافة في هذه المعاملة. ما مقدار رسم الدمغة؟",
      "en": "A Libyan company issued a goods invoice of LYD 25,000 before an immediate 4% trade discount stated on the invoice. The case instructions require 1% stamp duty on the net amount after discount, and no VAT applies to this transaction. What is the stamp duty?"
    },
    "expectedAnswer": 240,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة الصافية = 25,000 × 96% = 24,000، ورسم الدمغة = 24,000 × 1% = 240 دينارًا ليبيًا.",
      "en": "Net amount = 25,000 × 96% = 24,000; stamp duty = 24,000 × 1% = LYD 240."
    },
    "sourceSectionId": "ly-invoice-tax"
  },
  {
    "id": "country-ly-end-of-service-tiered-policy",
    "countryCode": "LY",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية خدمة متدرجة في ليبيا",
      "en": "Tiered end-of-service gratuity in Libya"
    },
    "scenario": {
      "ar": "أكمل موظف 12 سنة خدمة، وآخر أجر شهري له 4,500 دينار ليبي. تنص سياسة الشركة المكتوبة في الحالة على نصف شهر عن كل سنة من السنوات الخمس الأولى، وشهر كامل عن كل سنة لاحقة، دون سقف. ما مقدار مكافأة نهاية الخدمة؟",
      "en": "An employee completed 12 years of service and his final monthly pay is LYD 4,500. The written company policy in the case grants half a month for each of the first five years and one full month for each later year, with no cap. What is the end-of-service gratuity?"
    },
    "expectedAnswer": 42750,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الاستحقاق بالأشهر = (5 × 0.5) + (7 × 1) = 9.5 أشهر، والمبلغ = 9.5 × 4,500 = 42,750 دينارًا ليبيًا.",
      "en": "Entitlement in months = (5 × 0.5) + (7 × 1) = 9.5 months; amount = 9.5 × 4,500 = LYD 42,750."
    },
    "sourceSectionId": "ly-end-of-service"
  },
  {
    "id": "country-ly-filing-deadline-days-remaining",
    "countryCode": "LY",
    "kind": "filing-deadline",
    "title": {
      "ar": "الأيام المتبقية لتقديم إقرار في ليبيا",
      "en": "Days remaining to file a return in Libya"
    },
    "scenario": {
      "ar": "اليوم هو 10 أبريل، وآخر موعد مذكور في إشعار الحالة لتقديم الإقرار هو 30 مايو من السنة نفسها، ويُحسب الفرق بعدد الأيام التقويمية دون احتساب يوم البداية. كم يومًا يتبقى حتى الموعد النهائي؟",
      "en": "Today is 10 April and the filing deadline stated in the case notice is 30 May of the same year. Count calendar days excluding the start date. How many days remain until the deadline?"
    },
    "expectedAnswer": 50,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "من 10 أبريل إلى 30 أبريل 20 يومًا، ثم 30 يومًا في مايو، والمجموع 50 يومًا.",
      "en": "From 10 April to 30 April is 20 days, plus 30 days in May, for a total of 50 days."
    },
    "sourceSectionId": "ly-filing-deadline"
  },
  {
    "id": "country-ly-corporate-tax-credit",
    "countryCode": "LY",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة الشركات بعد ائتمان ضريبي في ليبيا",
      "en": "Libya corporate tax after a tax credit"
    },
    "scenario": {
      "ar": "بلغ الربح الخاضع لضريبة الشركات لشركة ليبية 800,000 دينار ليبي، ونسبة الضريبة المنصوص عليها في الحالة 20%. لدى الشركة ائتمان ضريبي موثق قدره 15,000 دينار يُخصم من الضريبة المستحقة لا من الربح. ما صافي الضريبة المستحقة؟",
      "en": "A Libyan company's taxable profit is LYD 800,000 and the tax rate stated in the case is 20%. It has a documented tax credit of LYD 15,000 deductible from tax payable, not from profit. What is the net tax payable?"
    },
    "expectedAnswer": 145000,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة قبل الائتمان = 800,000 × 20% = 160,000، وبعد خصم 15,000 يصبح المستحق 145,000 دينار ليبي.",
      "en": "Tax before credit = 800,000 × 20% = 160,000; after deducting 15,000, payable tax is LYD 145,000."
    },
    "sourceSectionId": "ly-corporate-tax"
  },
  {
    "id": "country-ly-excise-exempt-portion",
    "countryCode": "LY",
    "kind": "excise-tax",
    "title": {
      "ar": "ضريبة انتقائية مع جزء معفى في ليبيا",
      "en": "Excise tax with an exempt portion in Libya"
    },
    "scenario": {
      "ar": "بلغت قيمة سلع خاضعة لضريبة انتقائية 120,000 دينار ليبي، منها 20,000 دينار معفاة بموجب مستند رسمي مرفق بالحالة. نسبة الضريبة المنصوص عليها 10% على القيمة الخاضعة فقط. ما مقدار الضريبة الانتقائية؟",
      "en": "Excisable goods are valued at LYD 120,000, of which LYD 20,000 is exempt under an official document attached to the case. The stated excise rate is 10% on the taxable value only. What is the excise tax?"
    },
    "expectedAnswer": 10000,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة الخاضعة = 120,000 − 20,000 = 100,000، والضريبة = 100,000 × 10% = 10,000 دينار ليبي.",
      "en": "Taxable value = 120,000 − 20,000 = 100,000; tax = 100,000 × 10% = LYD 10,000."
    },
    "sourceSectionId": "ly-excise-tax"
  },
  {
    "id": "country-ly-withholding-nonresident-services",
    "countryCode": "LY",
    "kind": "withholding-tax",
    "title": {
      "ar": "الاستقطاع من مقابل خدمات غير مقيم في ليبيا",
      "en": "Withholding on non-resident services in Libya"
    },
    "scenario": {
      "ar": "ستدفع شركة ليبية 50,000 دينار ليبي لمقدم خدمة غير مقيم، وتنص تعليمات الحالة على استقطاع ضريبة من المنبع بنسبة 10% من إجمالي المقابل قبل التحويل. ما مقدار الضريبة المستقطعة؟",
      "en": "A Libyan company will pay LYD 50,000 to a non-resident service provider. The case instructions require 10% withholding tax on the gross fee before remittance. What amount must be withheld?"
    },
    "expectedAnswer": 5000,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة المستقطعة = 50,000 × 10% = 5,000 دينار ليبي، ويُحوَّل الصافي بعد الاستقطاع.",
      "en": "Withholding = 50,000 × 10% = LYD 5,000; the net amount is remitted after withholding."
    },
    "sourceSectionId": "ly-withholding-tax"
  },
  {
    "id": "country-ly-credit-note-partial-return",
    "countryCode": "LY",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن عن مرتجع جزئي في ليبيا",
      "en": "Credit note for a partial return in Libya"
    },
    "scenario": {
      "ar": "باعت شركة بضاعة بقيمة صافية 18,000 دينار ليبي مضافًا إليها رسم دمغة 1%. أعاد العميل بضاعة تمثل 30% من القيمة الصافية، ويجب أن يشمل الإشعار الدائن قيمة المرتجع ورسم الدمغة المرتبط بها. ما إجمالي قيمة الإشعار الدائن؟",
      "en": "A company sold goods for a net LYD 18,000 plus 1% stamp duty. The customer returned goods representing 30% of the net value, and the credit note must include the returned value and its related stamp duty. What is the total credit note amount?"
    },
    "expectedAnswer": 5454,
    "unit": {
      "ar": "LYD",
      "en": "LYD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "قيمة المرتجع الصافية = 18,000 × 30% = 5,400، ورسمها = 54، والإجمالي = 5,454 دينارًا ليبيًا.",
      "en": "Net return = 18,000 × 30% = 5,400; related duty = 54; total = LYD 5,454."
    },
    "sourceSectionId": "ly-credit-note"
  },
  {
    "id": "country-tn-payroll-cnss-employer-job-loss",
    "countryCode": "TN",
    "kind": "payroll-social",
    "title": {
      "ar": "حصة صاحب العمل في الضمان الاجتماعي بتونس",
      "en": "Tunisia employer CNSS contribution"
    },
    "scenario": {
      "ar": "يتقاضى موظف في القطاع غير الفلاحي بتونس أجرًا إجماليًا قدره 4,000 دينار تونسي شهريًا. تنص تعليمات الحالة على أن حصة صاحب العمل الأساسية 16.57% مضافًا إليها 0.5% لصندوق التأمين ضد فقدان الشغل، دون احتساب حوادث الشغل أو رسوم التكوين. ما حصة صاحب العمل الشهرية؟",
      "en": "A non-agricultural employee in Tunisia earns gross pay of TND 4,000 per month. The case instructions state a 16.57% basic employer share plus 0.5% for the job-loss insurance fund, excluding work-accident and training levies. What is the monthly employer share?"
    },
    "expectedAnswer": 682.8,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "النسبة الإجمالية = 16.57% + 0.5% = 17.07%، والمبلغ = 4,000 × 17.07% = 682.80 دينارًا تونسيًا.",
      "en": "Total rate = 16.57% + 0.5% = 17.07%; amount = 4,000 × 17.07% = TND 682.80."
    },
    "sourceSectionId": "tn-payroll-social"
  },
  {
    "id": "country-tn-invoice-vat-discount",
    "countryCode": "TN",
    "kind": "invoice-tax",
    "title": {
      "ar": "ضريبة القيمة المضافة على فاتورة مخفضة في تونس",
      "en": "Tunisia VAT on a discounted invoice"
    },
    "scenario": {
      "ar": "أصدرت شركة تونسية فاتورة خدمات بقيمة 10,000 دينار تونسي دون ضريبة، مع خصم تجاري فوري 5% ظاهر في الفاتورة. نسبة ضريبة القيمة المضافة المنصوص عليها في الحالة 19% على المقابل الصافي بعد الخصم. ما مقدار الضريبة؟",
      "en": "A Tunisian company issued a services invoice of TND 10,000 excluding tax, with an immediate 5% trade discount shown on the invoice. The VAT rate stated in the case is 19% on the net consideration after discount. What is the VAT amount?"
    },
    "expectedAnswer": 1805,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المقابل الصافي = 10,000 × 95% = 9,500، والضريبة = 9,500 × 19% = 1,805 دنانير تونسية.",
      "en": "Net consideration = 10,000 × 95% = 9,500; VAT = 9,500 × 19% = TND 1,805."
    },
    "sourceSectionId": "tn-invoice-tax"
  },
  {
    "id": "country-tn-end-of-service-policy",
    "countryCode": "TN",
    "kind": "end-of-service",
    "title": {
      "ar": "منحة نهاية الخدمة وفق سياسة مكتوبة في تونس",
      "en": "End-of-service gratuity under a written policy in Tunisia"
    },
    "scenario": {
      "ar": "أكمل موظف تونسي 8 سنوات خدمة، وآخر أجر شهري له 3,000 دينار تونسي. تنص السياسة المكتوبة المرفقة بالحالة على شهر واحد عن كل سنة خدمة كاملة، دون أي مبالغ أخرى. ما مقدار منحة نهاية الخدمة؟",
      "en": "A Tunisian employee completed 8 years of service and his final monthly pay is TND 3,000. The written policy attached to the case grants one month for each completed year of service and no other amounts. What is the gratuity?"
    },
    "expectedAnswer": 24000,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المنحة = 8 أشهر × 3,000 = 24,000 دينار تونسي.",
      "en": "Gratuity = 8 months × 3,000 = TND 24,000."
    },
    "sourceSectionId": "tn-end-of-service"
  },
  {
    "id": "country-tn-filing-deadline-monthly-return",
    "countryCode": "TN",
    "kind": "filing-deadline",
    "title": {
      "ar": "الأيام المتبقية للتصريح الشهري في تونس",
      "en": "Days remaining for a monthly return in Tunisia"
    },
    "scenario": {
      "ar": "اليوم هو 10 مارس، وآخر موعد مذكور في الحالة لتقديم التصريح الشهري ودفع المبالغ المرتبطة به هو 28 مارس من السنة نفسها. يُحسب الفرق بالأيام التقويمية دون احتساب يوم البداية. كم يومًا يتبقى؟",
      "en": "Today is 10 March and the deadline stated in the case for filing the monthly return and paying related amounts is 28 March of the same year. Count calendar days excluding the start date. How many days remain?"
    },
    "expectedAnswer": 18,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "28 − 10 = 18 يومًا تقويميًا.",
      "en": "28 − 10 = 18 calendar days."
    },
    "sourceSectionId": "tn-filing-deadline"
  },
  {
    "id": "country-tn-corporate-tax-advances",
    "countryCode": "TN",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة الشركات بعد التسبيقات في تونس",
      "en": "Tunisia corporate tax after advance payments"
    },
    "scenario": {
      "ar": "بلغ الربح الخاضع للضريبة لشركة تونسية 500,000 دينار تونسي، ونسبة ضريبة الشركات المنصوص عليها في الحالة 15%. دفعت الشركة تسبيقات موثقة قدرها 45,000 دينار تُخصم من الضريبة النهائية. ما الرصيد المستحق عند التسوية؟",
      "en": "A Tunisian company's taxable profit is TND 500,000 and the corporate tax rate stated in the case is 15%. It paid documented advances of TND 45,000 deductible from final tax. What balance is payable on settlement?"
    },
    "expectedAnswer": 30000,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة النهائية = 500,000 × 15% = 75,000، والرصيد = 75,000 − 45,000 = 30,000 دينار تونسي.",
      "en": "Final tax = 500,000 × 15% = 75,000; balance = 75,000 − 45,000 = TND 30,000."
    },
    "sourceSectionId": "tn-corporate-tax"
  },
  {
    "id": "country-tn-excise-consumption-exempt",
    "countryCode": "TN",
    "kind": "excise-tax",
    "title": {
      "ar": "معلوم الاستهلاك مع جزء معفى في تونس",
      "en": "Consumption duty with an exempt portion in Tunisia"
    },
    "scenario": {
      "ar": "بلغت قيمة منتجات خاضعة لمعلوم استهلاك 80,000 دينار تونسي، منها 10,000 دينار معفاة بمستند رسمي. نسبة المعلوم المنصوص عليها في الحالة 20% على القيمة الخاضعة فقط، ولا تُحتسب ضريبة القيمة المضافة في هذا السؤال. ما مقدار معلوم الاستهلاك؟",
      "en": "Products subject to consumption duty are valued at TND 80,000, including TND 10,000 exempt under an official document. The duty rate stated in the case is 20% on the taxable value only, and VAT is excluded from this question. What is the consumption duty?"
    },
    "expectedAnswer": 14000,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة الخاضعة = 80,000 − 10,000 = 70,000، والمعلوم = 70,000 × 20% = 14,000 دينار تونسي.",
      "en": "Taxable value = 80,000 − 10,000 = 70,000; duty = 70,000 × 20% = TND 14,000."
    },
    "sourceSectionId": "tn-excise-tax"
  },
  {
    "id": "country-tn-withholding-royalties",
    "countryCode": "TN",
    "kind": "withholding-tax",
    "title": {
      "ar": "الخصم من المنبع على إتاوات في تونس",
      "en": "Withholding tax on royalties in Tunisia"
    },
    "scenario": {
      "ar": "ستدفع شركة تونسية إتاوات إجمالية قدرها 20,000 دينار تونسي لمستفيد غير مقيم. تنص تعليمات الحالة على خصم من المنبع بنسبة 15% من الإجمالي، دون أي إعفاء اتفاقي. ما مقدار الخصم؟",
      "en": "A Tunisian company will pay gross royalties of TND 20,000 to a non-resident beneficiary. The case instructions require 15% withholding on the gross amount, with no treaty relief. What amount must be withheld?"
    },
    "expectedAnswer": 3000,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الخصم = 20,000 × 15% = 3,000 دينار تونسي.",
      "en": "Withholding = 20,000 × 15% = TND 3,000."
    },
    "sourceSectionId": "tn-withholding-tax"
  },
  {
    "id": "country-tn-credit-note-vat-return",
    "countryCode": "TN",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل ضريبة القيمة المضافة في تونس",
      "en": "VAT-inclusive credit note in Tunisia"
    },
    "scenario": {
      "ar": "أعاد عميل بضاعة قيمتها الصافية 6,000 دينار تونسي من فاتورة خضعت لضريبة قيمة مضافة بنسبة 19%. يجب أن يعكس الإشعار الدائن القيمة الصافية والضريبة المرتبطة بها. ما إجمالي الإشعار الدائن؟",
      "en": "A customer returned goods with a net value of TND 6,000 from an invoice taxed at 19% VAT. The credit note must reverse the net value and related VAT. What is the total credit note?"
    },
    "expectedAnswer": 7140,
    "unit": {
      "ar": "TND",
      "en": "TND"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "ضريبة المرتجع = 6,000 × 19% = 1,140، والإجمالي = 6,000 + 1,140 = 7,140 دينارًا تونسيًا.",
      "en": "VAT on return = 6,000 × 19% = 1,140; total = 6,000 + 1,140 = TND 7,140."
    },
    "sourceSectionId": "tn-credit-note"
  },
  {
    "id": "country-dz-payroll-cnas-employer-25-plus-half",
    "countryCode": "DZ",
    "kind": "payroll-social",
    "title": {
      "ar": "حصة صاحب العمل لدى الصندوق الوطني للتأمينات الاجتماعية بالجزائر",
      "en": "Algeria CNAS employer share: 25% plus 0.5%"
    },
    "scenario": {
      "ar": "يتقاضى أجير في الجزائر أجرًا خاضعًا للاشتراك قدره 200,000 دينار جزائري شهريًا. حصة صاحب العمل لدى الصندوق الوطني للتأمينات الاجتماعية للعمال الأجراء 25%، وتُضاف 0.5% من كتلة الأجور الإجمالية لحساب الخدمات الاجتماعية، بينما حصة الأجير 9% مقتطعة من أجره. ما مجموع ما يتحمله صاحب العمل والخدمات الاجتماعية شهريًا دون حصة الأجير؟",
      "en": "An employee in Algeria earns contributory pay of DZD 200,000 per month. The CNAS employer share is 25%, plus 0.5% of gross payroll charged to social works, while the employee's 9% is withheld from pay. What is the combined monthly employer and social-works amount, excluding the employee share?"
    },
    "expectedAnswer": 51000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "حصة صاحب العمل = 200,000 × 25% = 50,000، وحصة الخدمات الاجتماعية = 200,000 × 0.5% = 1,000، والمجموع = 51,000 دينار جزائري. لا تُضاف حصة الأجير 9%.",
      "en": "Employer share = 200,000 × 25% = 50,000; social-works share = 200,000 × 0.5% = 1,000; total = DZD 51,000. The employee's 9% is not added."
    },
    "sourceSectionId": "dz-payroll-social"
  },
  {
    "id": "country-dz-invoice-vat-discount",
    "countryCode": "DZ",
    "kind": "invoice-tax",
    "title": {
      "ar": "الرسم على القيمة المضافة بعد خصم في الجزائر",
      "en": "Algeria VAT after a discount"
    },
    "scenario": {
      "ar": "أصدرت شركة جزائرية فاتورة بقيمة 1,000,000 دينار جزائري دون رسم، مع خصم تجاري فوري 10% ظاهر في الفاتورة. نسبة الرسم على القيمة المضافة المنصوص عليها في الحالة 19% على المقابل الصافي. ما مقدار الرسم؟",
      "en": "An Algerian company issued an invoice of DZD 1,000,000 excluding VAT, with an immediate 10% trade discount shown on the invoice. The VAT rate stated in the case is 19% on the net consideration. What is the VAT amount?"
    },
    "expectedAnswer": 171000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المقابل الصافي = 1,000,000 × 90% = 900,000، والرسم = 900,000 × 19% = 171,000 دينار جزائري.",
      "en": "Net consideration = 1,000,000 × 90% = 900,000; VAT = 900,000 × 19% = DZD 171,000."
    },
    "sourceSectionId": "dz-invoice-tax"
  },
  {
    "id": "country-dz-end-of-service-policy",
    "countryCode": "DZ",
    "kind": "end-of-service",
    "title": {
      "ar": "تعويض نهاية الخدمة وفق سياسة مكتوبة بالجزائر",
      "en": "End-of-service indemnity under a written policy in Algeria"
    },
    "scenario": {
      "ar": "أكمل أجير جزائري 15 سنة خدمة، وآخر أجر شهري له 180,000 دينار جزائري. تنص الاتفاقية المكتوبة المرفقة بالحالة على شهر واحد عن كل سنة خدمة كاملة. ما مقدار تعويض نهاية الخدمة؟",
      "en": "An Algerian employee completed 15 years of service and his final monthly pay is DZD 180,000. The written agreement attached to the case grants one month for each completed year. What is the end-of-service indemnity?"
    },
    "expectedAnswer": 2700000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "التعويض = 15 شهرًا × 180,000 = 2,700,000 دينار جزائري.",
      "en": "Indemnity = 15 months × 180,000 = DZD 2,700,000."
    },
    "sourceSectionId": "dz-end-of-service"
  },
  {
    "id": "country-dz-filing-deadline-g50",
    "countryCode": "DZ",
    "kind": "filing-deadline",
    "title": {
      "ar": "الأيام المتبقية للتصريح الشهري في الجزائر",
      "en": "Days remaining for a monthly return in Algeria"
    },
    "scenario": {
      "ar": "اليوم هو 5 أبريل، وآخر موعد مذكور في الحالة لإيداع التصريح الشهري ودفع الحقوق المرتبطة به هو 20 أبريل من السنة نفسها. يُحسب الفرق بالأيام التقويمية دون احتساب يوم البداية. كم يومًا يتبقى؟",
      "en": "Today is 5 April and the deadline stated in the case for filing the monthly return and paying related duties is 20 April of the same year. Count calendar days excluding the start date. How many days remain?"
    },
    "expectedAnswer": 15,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "20 − 5 = 15 يومًا تقويميًا.",
      "en": "20 − 5 = 15 calendar days."
    },
    "sourceSectionId": "dz-filing-deadline"
  },
  {
    "id": "country-dz-corporate-tax-ibs-advances",
    "countryCode": "DZ",
    "kind": "corporate-tax",
    "title": {
      "ar": "الضريبة على أرباح الشركات بعد التسبيقات بالجزائر",
      "en": "Algeria corporate profits tax after advances"
    },
    "scenario": {
      "ar": "بلغ الربح الخاضع للضريبة لشركة خدمات جزائرية 10,000,000 دينار جزائري، ونسبة الضريبة على أرباح الشركات المنصوص عليها في الحالة 26%. دفعت الشركة تسبيقات موثقة قدرها 1,600,000 دينار تُخصم من الضريبة النهائية. ما رصيد التسوية المستحق؟",
      "en": "An Algerian services company's taxable profit is DZD 10,000,000 and the corporate profits tax rate stated in the case is 26%. It paid documented advances of DZD 1,600,000 deductible from final tax. What settlement balance is payable?"
    },
    "expectedAnswer": 1000000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة النهائية = 10,000,000 × 26% = 2,600,000، والرصيد = 2,600,000 − 1,600,000 = 1,000,000 دينار جزائري.",
      "en": "Final tax = 10,000,000 × 26% = 2,600,000; balance = 2,600,000 − 1,600,000 = DZD 1,000,000."
    },
    "sourceSectionId": "dz-corporate-tax"
  },
  {
    "id": "country-dz-excise-internal-consumption",
    "countryCode": "DZ",
    "kind": "excise-tax",
    "title": {
      "ar": "الرسم الداخلي على الاستهلاك مع جزء معفى بالجزائر",
      "en": "Internal consumption tax with an exempt portion in Algeria"
    },
    "scenario": {
      "ar": "بلغت قيمة منتجات خاضعة لرسم داخلي على الاستهلاك 2,000,000 دينار جزائري، منها 200,000 دينار معفاة بمستند رسمي. نسبة الرسم المنصوص عليها في الحالة 30% على القيمة الخاضعة فقط. ما مقدار الرسم؟",
      "en": "Products subject to internal consumption tax are valued at DZD 2,000,000, including DZD 200,000 exempt under an official document. The rate stated in the case is 30% on the taxable value only. What is the tax?"
    },
    "expectedAnswer": 540000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة الخاضعة = 2,000,000 − 200,000 = 1,800,000، والرسم = 1,800,000 × 30% = 540,000 دينار جزائري.",
      "en": "Taxable value = 2,000,000 − 200,000 = 1,800,000; tax = 1,800,000 × 30% = DZD 540,000."
    },
    "sourceSectionId": "dz-excise-tax"
  },
  {
    "id": "country-dz-withholding-nonresident-services",
    "countryCode": "DZ",
    "kind": "withholding-tax",
    "title": {
      "ar": "الاقتطاع من المنبع على خدمات غير مقيم بالجزائر",
      "en": "Withholding on non-resident services in Algeria"
    },
    "scenario": {
      "ar": "ستدفع شركة جزائرية 1,000,000 دينار جزائري لمقدم خدمات غير مقيم. تنص تعليمات الحالة على اقتطاع من المنبع بنسبة 24% من إجمالي المقابل، دون إعفاء اتفاقي. ما مقدار الاقتطاع؟",
      "en": "An Algerian company will pay DZD 1,000,000 to a non-resident service provider. The case instructions require 24% withholding on the gross fee, with no treaty relief. What amount must be withheld?"
    },
    "expectedAnswer": 240000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الاقتطاع = 1,000,000 × 24% = 240,000 دينار جزائري.",
      "en": "Withholding = 1,000,000 × 24% = DZD 240,000."
    },
    "sourceSectionId": "dz-withholding-tax"
  },
  {
    "id": "country-dz-credit-note-vat-return",
    "countryCode": "DZ",
    "kind": "credit-note",
    "title": {
      "ar": "فاتورة تصحيحية دائنة شاملة الرسم بالجزائر",
      "en": "VAT-inclusive credit note in Algeria"
    },
    "scenario": {
      "ar": "أعاد عميل بضاعة قيمتها الصافية 400,000 دينار جزائري من فاتورة خضعت للرسم على القيمة المضافة بنسبة 19%. يجب أن تعكس الفاتورة التصحيحية الدائنة القيمة الصافية والرسم المرتبط بها. ما إجماليها؟",
      "en": "A customer returned goods with a net value of DZD 400,000 from an invoice taxed at 19% VAT. The credit note must reverse the net value and related VAT. What is its total?"
    },
    "expectedAnswer": 476000,
    "unit": {
      "ar": "DZD",
      "en": "DZD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "رسم المرتجع = 400,000 × 19% = 76,000، والإجمالي = 400,000 + 76,000 = 476,000 دينار جزائري.",
      "en": "VAT on return = 400,000 × 19% = 76,000; total = 400,000 + 76,000 = DZD 476,000."
    },
    "sourceSectionId": "dz-credit-note"
  },
  {
    "id": "country-ma-payroll-cnss-employer-components",
    "countryCode": "MA",
    "kind": "payroll-social",
    "title": {
      "ar": "اشتراكات صاحب العمل لدى الصندوق الوطني للضمان الاجتماعي بالمغرب",
      "en": "Morocco employer CNSS contributions by component"
    },
    "scenario": {
      "ar": "يتقاضى أجير في المغرب أجرًا شهريًا خاضعًا قدره 6,000 درهم. تنص تعليمات الحالة على أن نسب صاحب العمل هي: التعويضات العائلية 6.40%، والمنافع الاجتماعية 8.98%، والتأمين الإجباري عن المرض 4.11%، ورسم التكوين المهني 1.60%، وكلها على الأجر المذكور. ما مجموع اشتراكات صاحب العمل الشهرية؟",
      "en": "An employee in Morocco earns contributory monthly pay of MAD 6,000. The case instructions state employer rates of 6.40% family benefits, 8.98% social benefits, 4.11% compulsory health insurance and 1.60% vocational training levy, all on the stated pay. What is the total monthly employer contribution?"
    },
    "expectedAnswer": 1265.4,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "مجموع النسب = 6.40 + 8.98 + 4.11 + 1.60 = 21.09%، والمبلغ = 6,000 × 21.09% = 1,265.40 درهمًا.",
      "en": "Total rate = 6.40 + 8.98 + 4.11 + 1.60 = 21.09%; amount = 6,000 × 21.09% = MAD 1,265.40."
    },
    "sourceSectionId": "ma-payroll-social"
  },
  {
    "id": "country-ma-invoice-vat-20-10-mixed",
    "countryCode": "MA",
    "kind": "invoice-tax",
    "title": {
      "ar": "ضريبة القيمة المضافة بمعدلين 20% و10% في المغرب",
      "en": "Morocco mixed-rate VAT at 20% and 10%"
    },
    "scenario": {
      "ar": "أصدرت شركة مغربية فاتورة تتضمن خدمات استشارية بقيمة صافية 50,000 درهم خاضعة لضريبة القيمة المضافة بمعدل 20%، وإقامة فندقية بقيمة صافية 30,000 درهم خاضعة للمعدل المخفض 10%. ما مجموع ضريبة القيمة المضافة في الفاتورة؟",
      "en": "A Moroccan company issued an invoice containing consultancy services with a net value of MAD 50,000 taxed at 20% VAT and hotel accommodation with a net value of MAD 30,000 taxed at the reduced 10% rate. What is the total VAT on the invoice?"
    },
    "expectedAnswer": 13000,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "ضريبة الخدمات = 50,000 × 20% = 10,000، وضريبة الإقامة = 30,000 × 10% = 3,000، والمجموع = 13,000 درهم.",
      "en": "Services VAT = 50,000 × 20% = 10,000; accommodation VAT = 30,000 × 10% = 3,000; total = MAD 13,000."
    },
    "sourceSectionId": "ma-invoice-tax"
  },
  {
    "id": "country-ma-end-of-service-hours-tiers",
    "countryCode": "MA",
    "kind": "end-of-service",
    "title": {
      "ar": "تعويض الفصل بالساعات المتدرجة في المغرب",
      "en": "Morocco dismissal indemnity using tiered hours"
    },
    "scenario": {
      "ar": "أكمل أجير مغربي 12 سنة أقدمية، وأجره بالساعة 50 درهمًا. تنص قواعد الحالة على تعويض قدره 96 ساعة عن كل سنة من السنوات الخمس الأولى، و144 ساعة عن كل سنة من السنوات الخمس التالية، و192 ساعة عن كل سنة لاحقة. ما مقدار التعويض؟",
      "en": "A Moroccan employee has 12 years of seniority and an hourly wage of MAD 50. The case rules grant 96 hours for each of the first five years, 144 hours for each of the next five years and 192 hours for each later year. What is the indemnity?"
    },
    "expectedAnswer": 79200,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الساعات المستحقة = (5 × 96) + (5 × 144) + (2 × 192) = 480 + 720 + 384 = 1,584 ساعة، والتعويض = 1,584 × 50 = 79,200 درهم.",
      "en": "Entitled hours = (5 × 96) + (5 × 144) + (2 × 192) = 480 + 720 + 384 = 1,584 hours; indemnity = 1,584 × 50 = MAD 79,200."
    },
    "sourceSectionId": "ma-end-of-service"
  },
  {
    "id": "country-ma-filing-deadline-vat-return",
    "countryCode": "MA",
    "kind": "filing-deadline",
    "title": {
      "ar": "الأيام المتبقية لإقرار ضريبة القيمة المضافة بالمغرب",
      "en": "Days remaining for a VAT return in Morocco"
    },
    "scenario": {
      "ar": "اليوم هو 12 أبريل، وآخر موعد مذكور في الحالة لإيداع إقرار ضريبة القيمة المضافة وأداء المبلغ المرتبط به هو 30 أبريل من السنة نفسها. يُحسب الفرق بالأيام التقويمية دون احتساب يوم البداية. كم يومًا يتبقى؟",
      "en": "Today is 12 April and the deadline stated in the case for filing the VAT return and paying the related amount is 30 April of the same year. Count calendar days excluding the start date. How many days remain?"
    },
    "expectedAnswer": 18,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "30 − 12 = 18 يومًا تقويميًا.",
      "en": "30 − 12 = 18 calendar days."
    },
    "sourceSectionId": "ma-filing-deadline"
  },
  {
    "id": "country-ma-corporate-tax-credits",
    "countryCode": "MA",
    "kind": "corporate-tax",
    "title": {
      "ar": "الضريبة على الشركات بعد ائتمانات في المغرب",
      "en": "Morocco corporate tax after credits"
    },
    "scenario": {
      "ar": "بلغ الربح الصافي الخاضع للضريبة لشركة مغربية 2,000,000 درهم، ومعدل الضريبة على الشركات المنصوص عليه في الحالة 20%. لدى الشركة ائتمانات ضريبية موثقة قدرها 120,000 درهم تُخصم من الضريبة المستحقة. ما صافي الضريبة؟",
      "en": "A Moroccan company's taxable net profit is MAD 2,000,000 and the corporate tax rate stated in the case is 20%. It has documented tax credits of MAD 120,000 deductible from tax payable. What is the net tax?"
    },
    "expectedAnswer": 280000,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة قبل الائتمانات = 2,000,000 × 20% = 400,000، والصافي = 400,000 − 120,000 = 280,000 درهم.",
      "en": "Tax before credits = 2,000,000 × 20% = 400,000; net tax = 400,000 − 120,000 = MAD 280,000."
    },
    "sourceSectionId": "ma-corporate-tax"
  },
  {
    "id": "country-ma-excise-specific-units",
    "countryCode": "MA",
    "kind": "excise-tax",
    "title": {
      "ar": "ضريبة داخلية على الاستهلاك بمبلغ محدد للوحدة بالمغرب",
      "en": "Morocco specific excise duty per unit"
    },
    "scenario": {
      "ar": "أنتجت شركة مغربية 10,000 وحدة خاضعة لضريبة داخلية على الاستهلاك بمبلغ محدد قدره 5 دراهم للوحدة وفق تعليمات الحالة. من هذه الوحدات 1,000 وحدة معفاة بمستند رسمي. ما مقدار الضريبة؟",
      "en": "A Moroccan company produced 10,000 units subject to a specific internal consumption tax of MAD 5 per unit under the case instructions. Of these, 1,000 units are exempt under an official document. What is the tax?"
    },
    "expectedAnswer": 45000,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الوحدات الخاضعة = 10,000 − 1,000 = 9,000، والضريبة = 9,000 × 5 = 45,000 درهم.",
      "en": "Taxable units = 10,000 − 1,000 = 9,000; tax = 9,000 × 5 = MAD 45,000."
    },
    "sourceSectionId": "ma-excise-tax"
  },
  {
    "id": "country-ma-withholding-royalties",
    "countryCode": "MA",
    "kind": "withholding-tax",
    "title": {
      "ar": "الحجز في المنبع على إتاوات بالمغرب",
      "en": "Withholding tax on royalties in Morocco"
    },
    "scenario": {
      "ar": "ستدفع شركة مغربية إتاوات إجمالية قدرها 300,000 درهم لمستفيد غير مقيم. تنص تعليمات الحالة على حجز في المنبع بنسبة 10% من الإجمالي، دون إعفاء اتفاقي. ما مقدار الحجز؟",
      "en": "A Moroccan company will pay gross royalties of MAD 300,000 to a non-resident beneficiary. The case instructions require 10% withholding on the gross amount, with no treaty relief. What amount must be withheld?"
    },
    "expectedAnswer": 30000,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الحجز = 300,000 × 10% = 30,000 درهم.",
      "en": "Withholding = 300,000 × 10% = MAD 30,000."
    },
    "sourceSectionId": "ma-withholding-tax"
  },
  {
    "id": "country-ma-credit-note-mixed-vat",
    "countryCode": "MA",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن بمعدلي ضريبة 20% و10% بالمغرب",
      "en": "Morocco credit note at 20% and 10% VAT"
    },
    "scenario": {
      "ar": "أعاد عميل خدمات استشارية قيمتها الصافية 25,000 درهم خضعت لضريبة قيمة مضافة بمعدل 20%، وإقامة فندقية قيمتها الصافية 10,000 درهم خضعت للمعدل 10%. يجب أن يعكس الإشعار الدائن القيمتين الصافيتين وضريبتيهما. ما إجمالي الإشعار الدائن؟",
      "en": "A customer was credited for consultancy services with a net value of MAD 25,000 taxed at 20% VAT and hotel accommodation with a net value of MAD 10,000 taxed at 10%. The credit note must reverse both net values and their VAT. What is the total credit note?"
    },
    "expectedAnswer": 41000,
    "unit": {
      "ar": "MAD",
      "en": "MAD"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الخدمات شاملة الضريبة = 25,000 × 1.20 = 30,000، والإقامة شاملة الضريبة = 10,000 × 1.10 = 11,000، والإجمالي = 41,000 درهم.",
      "en": "Services including VAT = 25,000 × 1.20 = 30,000; accommodation including VAT = 10,000 × 1.10 = 11,000; total = MAD 41,000."
    },
    "sourceSectionId": "ma-credit-note"
  },
  {
    "id": "country-sd-payroll-social-employer",
    "countryCode": "SD",
    "kind": "payroll-social",
    "title": {
      "ar": "حصة صاحب العمل في التأمين الاجتماعي بالسودان",
      "en": "Sudan employer social insurance contribution"
    },
    "scenario": {
      "ar": "يتقاضى موظف في السودان أجرًا خاضعًا قدره 500,000 جنيه سوداني شهريًا. تنص تعليمات الحالة على أن حصة صاحب العمل في التأمين الاجتماعي 17% من الأجر الخاضع، وأن حصة الموظف تُخصم من أجره. ما حصة صاحب العمل الشهرية؟",
      "en": "An employee in Sudan earns contributory pay of SDG 500,000 per month. The case instructions state that the employer's social insurance share is 17% of contributory pay and the employee's share is withheld from pay. What is the monthly employer share?"
    },
    "expectedAnswer": 85000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "حصة صاحب العمل = 500,000 × 17% = 85,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Employer share = 500,000 × 17% = SDG 85,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-payroll-social"
  },
  {
    "id": "country-sd-invoice-vat-discount",
    "countryCode": "SD",
    "kind": "invoice-tax",
    "title": {
      "ar": "ضريبة القيمة المضافة بعد خصم في السودان",
      "en": "Sudan VAT after a discount"
    },
    "scenario": {
      "ar": "أصدرت شركة سودانية فاتورة بقيمة 1,000,000 جنيه سوداني دون ضريبة، مع خصم تجاري فوري 5% ظاهر في الفاتورة. نسبة ضريبة القيمة المضافة المنصوص عليها في الحالة 17% على المقابل الصافي. ما مقدار الضريبة؟",
      "en": "A Sudanese company issued an invoice of SDG 1,000,000 excluding tax, with an immediate 5% trade discount shown on the invoice. The VAT rate stated in the case is 17% on the net consideration. What is the VAT amount?"
    },
    "expectedAnswer": 161500,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المقابل الصافي = 1,000,000 × 95% = 950,000، والضريبة = 950,000 × 17% = 161,500 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Net consideration = 1,000,000 × 95% = 950,000; VAT = 950,000 × 17% = SDG 161,500. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-invoice-tax"
  },
  {
    "id": "country-sd-end-of-service-policy",
    "countryCode": "SD",
    "kind": "end-of-service",
    "title": {
      "ar": "مكافأة نهاية الخدمة وفق سياسة مكتوبة بالسودان",
      "en": "End-of-service gratuity under a written policy in Sudan"
    },
    "scenario": {
      "ar": "أكمل موظف سوداني 10 سنوات خدمة، وآخر أجر شهري له 400,000 جنيه سوداني. تنص السياسة المكتوبة المرفقة بالحالة على شهر واحد عن كل سنة خدمة كاملة. ما مقدار مكافأة نهاية الخدمة؟",
      "en": "A Sudanese employee completed 10 years of service and his final monthly pay is SDG 400,000. The written policy attached to the case grants one month for each completed year. What is the gratuity?"
    },
    "expectedAnswer": 4000000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "المكافأة = 10 أشهر × 400,000 = 4,000,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Gratuity = 10 months × 400,000 = SDG 4,000,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-end-of-service"
  },
  {
    "id": "country-sd-filing-deadline-days-remaining",
    "countryCode": "SD",
    "kind": "filing-deadline",
    "title": {
      "ar": "الأيام المتبقية لتقديم إقرار بالسودان",
      "en": "Days remaining to file a return in Sudan"
    },
    "scenario": {
      "ar": "اليوم هو 18 يونيو، وآخر موعد مذكور في إشعار الحالة لتقديم الإقرار هو 30 يونيو من السنة نفسها، دون أي تمديد معلن في وقائع الحالة. يُحسب الفرق بالأيام التقويمية دون احتساب يوم البداية. كم يومًا يتبقى وفق الموعد المذكور؟",
      "en": "Today is 18 June and the filing deadline stated in the case notice is 30 June of the same year, with no announced extension in the case facts. Count calendar days excluding the start date. How many days remain under the stated deadline?"
    },
    "expectedAnswer": 12,
    "unit": {
      "ar": "days",
      "en": "days"
    },
    "tolerance": 0,
    "explanation": {
      "ar": "30 − 18 = 12 يومًا تقويميًا وفق الموعد المذكور في الحالة. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "30 − 18 = 12 calendar days under the deadline stated in the case. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-filing-deadline"
  },
  {
    "id": "country-sd-corporate-tax-advances",
    "countryCode": "SD",
    "kind": "corporate-tax",
    "title": {
      "ar": "ضريبة أرباح الأعمال بعد دفعات مقدمة بالسودان",
      "en": "Sudan business profits tax after advance payments"
    },
    "scenario": {
      "ar": "بلغ الربح الخاضع لضريبة أرباح الأعمال لشركة سودانية 20,000,000 جنيه سوداني، ونسبة الضريبة المنصوص عليها في الحالة 15%. دفعت الشركة دفعات مقدمة موثقة قدرها 1,000,000 جنيه تُخصم من الضريبة النهائية. ما رصيد التسوية؟",
      "en": "A Sudanese company's profit taxable under business profits tax is SDG 20,000,000 and the rate stated in the case is 15%. It made documented advance payments of SDG 1,000,000 deductible from final tax. What is the settlement balance?"
    },
    "expectedAnswer": 2000000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الضريبة النهائية = 20,000,000 × 15% = 3,000,000، والرصيد = 3,000,000 − 1,000,000 = 2,000,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Final tax = 20,000,000 × 15% = 3,000,000; balance = 3,000,000 − 1,000,000 = SDG 2,000,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-corporate-tax"
  },
  {
    "id": "country-sd-excise-exempt-portion",
    "countryCode": "SD",
    "kind": "excise-tax",
    "title": {
      "ar": "ضريبة إنتاج مع جزء معفى بالسودان",
      "en": "Excise duty with an exempt portion in Sudan"
    },
    "scenario": {
      "ar": "بلغت قيمة منتجات خاضعة لضريبة إنتاج 5,000,000 جنيه سوداني، منها 1,000,000 جنيه معفاة بمستند رسمي. نسبة الضريبة المنصوص عليها في الحالة 10% على القيمة الخاضعة فقط. ما مقدار الضريبة؟",
      "en": "Products subject to excise duty are valued at SDG 5,000,000, including SDG 1,000,000 exempt under an official document. The rate stated in the case is 10% on the taxable value only. What is the duty?"
    },
    "expectedAnswer": 400000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "القيمة الخاضعة = 5,000,000 − 1,000,000 = 4,000,000، والضريبة = 4,000,000 × 10% = 400,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Taxable value = 5,000,000 − 1,000,000 = 4,000,000; duty = 4,000,000 × 10% = SDG 400,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-excise-tax"
  },
  {
    "id": "country-sd-withholding-services",
    "countryCode": "SD",
    "kind": "withholding-tax",
    "title": {
      "ar": "الاستقطاع من مقابل خدمات بالسودان",
      "en": "Withholding tax on services in Sudan"
    },
    "scenario": {
      "ar": "ستدفع شركة سودانية 2,000,000 جنيه سوداني مقابل خدمات خاضعة لاستقطاع من المنبع بنسبة 10% من إجمالي المقابل وفق تعليمات الحالة، دون إعفاء. ما مقدار الاستقطاع؟",
      "en": "A Sudanese company will pay SDG 2,000,000 for services subject to 10% withholding tax on the gross fee under the case instructions, with no exemption. What amount must be withheld?"
    },
    "expectedAnswer": 200000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "الاستقطاع = 2,000,000 × 10% = 200,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "Withholding = 2,000,000 × 10% = SDG 200,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-withholding-tax"
  },
  {
    "id": "country-sd-credit-note-vat-return",
    "countryCode": "SD",
    "kind": "credit-note",
    "title": {
      "ar": "إشعار دائن شامل ضريبة القيمة المضافة بالسودان",
      "en": "VAT-inclusive credit note in Sudan"
    },
    "scenario": {
      "ar": "أعاد عميل بضاعة قيمتها الصافية 800,000 جنيه سوداني من فاتورة خضعت لضريبة قيمة مضافة بنسبة 17%. يجب أن يعكس الإشعار الدائن القيمة الصافية والضريبة المرتبطة بها. ما إجمالي الإشعار الدائن؟",
      "en": "A customer returned goods with a net value of SDG 800,000 from an invoice taxed at 17% VAT. The credit note must reverse the net value and related VAT. What is the total credit note?"
    },
    "expectedAnswer": 936000,
    "unit": {
      "ar": "SDG",
      "en": "SDG"
    },
    "tolerance": 0.01,
    "explanation": {
      "ar": "ضريبة المرتجع = 800,000 × 17% = 136,000، والإجمالي = 800,000 + 136,000 = 936,000 جنيه سوداني. تنبيه: بسبب النزاع الجاري في السودان وما قد يترتب عليه من اضطراب إداري أو تمديدات رسمية، يجب التحقق من أحدث إعلانات ديوان الضرائب والجهات المختصة قبل الاعتماد على النتيجة عمليًا.",
      "en": "VAT on return = 800,000 × 17% = 136,000; total = 800,000 + 136,000 = SDG 936,000. Caveat: because of the ongoing conflict in Sudan and possible administrative disruption or official extensions, verify the latest notices from the Taxation Chamber and competent authorities before relying on this result in practice."
    },
    "sourceSectionId": "sd-credit-note"
  }
];

export function buildRemainingArabTasks(countryCode: string): CountryTask[] {
  return SEEDS.filter((t) => t.countryCode === countryCode).map((t) => ({
    ...t,
    reviewAfterDays: [1, 3, 7, 21],
    xp: 40,
  }));
}
