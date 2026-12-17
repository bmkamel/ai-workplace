/**
 * France country pack — third Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada),
 * after Germany and the United Kingdom. Educational summary with official
 * sources and a review date, not tax advice. Figures reviewed 2026-12-17
 * for metropolitan France; overseas departments apply different VAT rates.
 */
import type { CountryPack } from "../country-packs";

export const FRANCE_PACK: CountryPack = {
  code: "FR",
  aliases: ["FR", "FRA", "France", "فرنسا", "الجمهورية الفرنسية"],
  name: { ar: "فرنسا", en: "France" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ مدة العمل القانونية 35 ساعة أسبوعياً وما زاد عنها ساعات إضافية مدفوعة بعلاوة",
    en: "Monday–Friday for most employers; Sat–Sun weekend, with a legal working week of 35 hours and paid overtime premiums beyond it",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "impots.gouv.fr — Direction générale des Finances publiques (DGFiP)", url: "https://www.impots.gouv.fr" },
    { label: "impots.gouv.fr — Fiscalité des entreprises", url: "https://www.impots.gouv.fr/international-professionnel/fiscalite-des-entreprises" },
    { label: "service-public.gouv.fr — TVA et franchise en base", url: "https://www.service-public.gouv.fr" },
    { label: "Urssaf — الاشتراكات الاجتماعية والتصريح DSN", url: "https://www.urssaf.fr" },
    { label: "Autorité des normes comptables (ANC) — Plan comptable général", url: "https://www.anc.gouv.fr" },
    { label: "code.travail.gouv.fr — قانون العمل والحد الأدنى للأجور SMIC", url: "https://code.travail.gouv.fr" },
  ],
  coaNotes: [
    {
      ar: "الدفاتر القانونية إلزامية وفق المخطط المحاسبي العام Plan comptable général (PCG) حتى للفروع التابعة لمجموعات تعد تقاريرها وفق IFRS؛ والمنصة تستخدم دليلها النموذجي في المحاكاة (TVA مدخلات 1150 / مخرجات 2050 / ذمم 1100) مع شرح مقابلات PCG الشائعة: عملاء 411، موردون 401، TVA مستحقة 44551، TVA قابلة للخصم 44566.",
      en: "Statutory books are mandatory under the Plan comptable général (PCG), even for subsidiaries of IFRS-reporting groups. BMK uses its model chart in simulation (input VAT 1150 / output VAT 2050 / receivables 1100) and explains common PCG equivalents: customers 411, suppliers 401, VAT payable 44551, deductible VAT 44566.",
    },
    {
      ar: "حسابات مستقلة لضريبة القيمة المضافة TVA محصلة وقابلة للخصم، وضريبة الشركات IS، والاشتراكات الاجتماعية لدى Urssaf وAgirc-Arrco، والاقتطاع من المنبع لضريبة الدخل prélèvement à la source المحصل من الموظفين.",
      en: "Separate accounts for output and deductible TVA, corporation tax (IS), social contributions to Urssaf and Agirc-Arrco, and employees' income-tax withholding (prélèvement à la source) collected by the employer.",
    },
    {
      ar: "تحفظ المستندات المحاسبية عشر سنوات، ويجب أن تكون المحاسبة المعلوماتية قادرة على إنتاج ملف القيود المحاسبية FEC بصيغته المعيارية عند بدء أي رقابة ضريبية، وغرامة غيابه أو عدم مطابقته 5,000 يورو عن كل سنة مراقبة.",
      en: "Accounting documents are kept ten years, and computerised accounting must produce the standardised FEC (Fichier des Écritures Comptables) at the start of any tax audit; a missing or non-compliant FEC carries a EUR 5,000 penalty per audited year.",
    },
  ],
  simulation: {
    vatRatePercent: 20, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 25,
    corporateTaxNote: {
      ar: "نسبة عامة 25%، ونسبة مخفضة 15% للمنشآت الصغيرة والمتوسطة المؤهلة على أول 42,500 يورو من الربح",
      en: "Standard rate 25%, with a reduced 15% rate for qualifying SMEs on the first EUR 42,500 of profit",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة TVA", en: "Value Added Tax (TVA)" },
      points: [
        {
          ar: "النسبة العادية 20% على معظم السلع والخدمات، ونسبة وسيطة 10% للإقامة الفندقية والمطاعم ونقل الركاب وأعمال ترميم المساكن القديمة، ونسبة مخفضة 5.5% لمعظم المواد الغذائية والكتب، ونسبة خاصة 2.1% للأدوية القابلة للتعويض والصحافة.",
          en: "Standard rate 20% on most goods/services; intermediate 10% for hotel accommodation, restaurants, passenger transport and renovation of older dwellings; reduced 5.5% for most food and books; special 2.1% for reimbursable medicines and the press.",
        },
        {
          ar: "نظام الإعفاء الأساسي franchise en base: لا تحصل TVA ولا تخصمها المنشأة التي لا يتجاوز رقم أعمالها السنوي دون ضريبة 85,000 يورو للبيع والإقامة والمطاعم أو 37,500 يورو للخدمات، وبسقفين مرتفعين 93,500 و41,250 يورو على التوالي، وتكتب على فواتيرها عبارة عدم خضوعها للضريبة وفق المادة 293 B.",
          en: "Under the franchise en base, a business charges no TVA and deducts none while annual turnover excluding tax stays at or below EUR 85,000 for sales, accommodation and catering or EUR 37,500 for services, with raised ceilings of EUR 93,500 and EUR 41,250; its invoices state that TVA is not applicable under article 293 B.",
        },
        {
          ar: "الإقرار بالنظام الحقيقي العادي CA3 شهري غالباً (ربع سنوي عند انخفاض الضريبة المستحقة) ويقدم ويسدد إلكترونياً في الشهر التالي، والنظام المبسط CA12 سنوي بدفعات مقدمة حتى إلغائه المقرر من 2027.",
          en: "Under the normal regime the CA3 return is usually monthly (quarterly when the tax due is low), filed and paid online in the following month; the simplified CA12 is annual with instalments until its scheduled abolition from 2027.",
        },
        {
          ar: "خصم ضريبة المدخلات مشروط بفاتورة مطابقة تحمل رقم TVA داخل الاتحاد الأوروبي للمورد والعميل، والضريبة على نفقات معينة كسيارات الركاب والإقامة للموظفين مقيدة الخصم جزئياً أو كلياً.",
          en: "Input-TVA deduction requires a compliant invoice showing supplier and customer EU VAT numbers, and TVA on certain costs such as passenger cars and staff accommodation is partly or wholly blocked.",
        },
        {
          ar: "فرنسا داخل السوق الأوروبية: التوريدات بين الشركات إلى دول الاتحاد معفاة بوصفها تسليمات داخل الاتحاد برقم TVA صالح للعميل وتصريح مبيعات أوروبي، والخدمات بين الشركات تخضع غالباً لقاعدة مكان العميل مع آلية الاحتساب العكسي autoliquidation.",
          en: "France is inside the EU market: B2B supplies to other EU states are exempt intra-EU supplies with a valid customer VAT number and an EU sales listing, and B2B services generally follow the customer-location rule with reverse charge (autoliquidation).",
        },
      ],
    },
    {
      id: "corporation-tax",
      title: { ar: "ضريبة الشركات وضريبة الدخل", en: "Corporation Tax (IS) & Income Tax" },
      points: [
        {
          ar: "ضريبة الشركات IS بنسبة عامة 25%، ونسبة مخفضة 15% للمنشآت الصغيرة والمتوسطة على أول 42,500 يورو من الربح بشرط ألا يتجاوز رقم الأعمال 10 ملايين يورو وأن يكون رأس المال محرراً بالكامل ومملوكاً بنسبة 75% على الأقل لأشخاص طبيعيين.",
          en: "Corporation tax (IS) at a standard 25%, with a reduced 15% rate for SMEs on the first EUR 42,500 of profit provided turnover does not exceed EUR 10 million and capital is fully paid up and at least 75% owned by individuals.",
        },
        {
          ar: "تسدد IS على أربع دفعات ربع سنوية مقدماً ثم يسوى الرصيد بعد الإقفال، وتقدم الحزمة الضريبية liasse fiscale (نموذج 2065 وجداوله) إلكترونياً، وللسنة المنتهية في 31 ديسمبر يكون الموعد في بداية مايو مع مهلة إضافية للإرسال الإلكتروني.",
          en: "IS is paid in four quarterly instalments in advance with the balance settled after year-end, and the tax package (liasse fiscale, form 2065 and schedules) is filed online — for a 31 December year-end, in early May with extra time for electronic filing.",
        },
        {
          ar: "ضريبة دخل الأفراد تصاعدية بشرائح تصل إلى 45%، ويحصلها صاحب العمل من الراتب شهرياً بنظام الاقتطاع من المنبع prélèvement à la source بنسبة ترسلها الإدارة الضريبية لكل موظف.",
          en: "Personal income tax is progressive with bands up to 45%, collected monthly from salary by the employer under withholding at source (prélèvement à la source) at a rate the tax administration sends for each employee.",
        },
        {
          ar: "إضافة إلى IS توجد ضرائب محلية على النشاط كالمساهمة العقارية للمنشآت CFE المستحقة في ديسمبر غالباً، ومساهمة القيمة المضافة CVAE للمنشآت الأكبر، فيجب إدراجهما في موازنة الالتزامات.",
          en: "Beyond IS, local business taxes apply, notably the CFE property-based contribution usually due in December and the CVAE value-added contribution for larger businesses, so both belong in the liabilities budget.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب والاشتراكات الاجتماعية", en: "Payroll & Social Contributions" },
      points: [
        {
          ar: "اشتراكات صاحب العمل cotisations patronales تقارب 42% من الأجر الإجمالي قبل التخفيضات (صحة وشيخوخة وعائلة وبطالة وتقاعد تكميلي Agirc-Arrco)، وتخفضها إعفاءات عامة قوية عند الأجور القريبة من الحد الأدنى SMIC.",
          en: "Employer contributions (cotisations patronales) are roughly 42% of gross pay before reliefs (health, old age, family, unemployment and Agirc-Arrco supplementary pension), with strong general reliefs at wages near the SMIC minimum.",
        },
        {
          ar: "اشتراكات الموظف تقارب 22% من الأجر الإجمالي، تشمل التقاعد الأساسي والتكميلي ومساهمتي CSG بنسبة 9.2% وCRDS بنسبة 0.5% على قاعدة مخفضة، فيكون الصافي قبل ضريبة الدخل نحو 78% من الإجمالي.",
          en: "Employee contributions are roughly 22% of gross pay, including basic and supplementary pension plus CSG at 9.2% and CRDS at 0.5% on a reduced base, leaving net pay before income tax at about 78% of gross.",
        },
        {
          ar: "التصريح الاجتماعي الاسمي DSN يقدم إلكترونياً كل شهر من بيانات الرواتب: بحلول يوم 15 من الشهر التالي لمن لديهم أقل من 50 موظفاً، وبحلول يوم 5 لمن لديهم 50 فأكثر، وبه تحسب الاشتراكات وتسدد لدى Urssaf.",
          en: "The monthly DSN (Déclaration Sociale Nominative) is filed online from payroll data by the 15th of the following month for employers with fewer than 50 staff and by the 5th for 50 or more, and it drives contribution calculation and payment to Urssaf.",
        },
        {
          ar: "الحد الأدنى للأجور SMIC بلغ 12.51 يورو إجمالياً للساعة و1,897.35 يورو شهرياً لدوام 35 ساعة منذ 1 ديسمبر 2026، ومدة العمل القانونية 35 ساعة أسبوعياً والساعات الإضافية بعلاوة 25% غالباً ثم 50%.",
          en: "The SMIC minimum wage is EUR 12.51 gross per hour and EUR 1,897.35 per month for a 35-hour week since 1 December 2026; the legal working week is 35 hours, with overtime usually at a 25% premium, then 50%.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل ونهاية الخدمة", en: "Labour Law & End of Service" },
      points: [
        {
          ar: "لا مكافأة نهاية خدمة عامة على النمط الخليجي؛ الحماية تأتي من عقد العمل الدائم CDI وإجراءات الفصل ومهل الإخطار وتعويض الفصل القانوني indemnité légale de licenciement وإعانات البطالة.",
          en: "There is no general Gulf-style end-of-service gratuity; protection comes from the permanent contract (CDI), dismissal procedure, notice periods, the statutory dismissal indemnity (indemnité légale de licenciement) and unemployment benefits.",
        },
        {
          ar: "تعويض الفصل القانوني الأدنى بعد 8 أشهر أقدمية على الأقل: ربع أجر شهري عن كل سنة خدمة حتى 10 سنوات، وثلث أجر شهري عما زاد عليها، ويحسب على الأجر المرجعي الأفضل للموظف، والاتفاقية الجماعية قد تمنح أكثر.",
          en: "The minimum statutory dismissal indemnity after at least 8 months' service is a quarter of a month's pay per year of service up to 10 years and a third of a month beyond, on the reference salary most favourable to the employee; the collective agreement may grant more.",
        },
        {
          ar: "مهلة الإخطار القانونية عند الفصل: شهر واحد لأقدمية بين 6 أشهر وسنتين، وشهران من سنتين فأكثر، والاتفاقية الجماعية أو العقد قد يطيلانها؛ ويستحق الموظف تعويض إجازات مدفوعة عن الأيام غير المستعملة.",
          en: "Statutory notice on dismissal is one month for service between 6 months and 2 years and two months from 2 years, and the collective agreement or contract may lengthen it; unused paid leave is compensated on departure.",
        },
        {
          ar: "إجازة سنوية مدفوعة 5 أسابيع (30 يوماً قابلاً للاحتساب)، وتكتسب بمعدل يومين ونصف عن كل شهر عمل فعلي، إضافة إلى العطل الرسمية وأيام RTT عند تجاوز 35 ساعة أسبوعياً باتفاق.",
          en: "Paid annual leave is 5 weeks (30 working days), accruing at two and a half days per month of actual work, in addition to public holidays and RTT days where working time exceeds 35 hours by agreement.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية والإبلاغ الإلكتروني", en: "E-Invoicing & E-Reporting" },
      points: [
        {
          ar: "منذ 1 سبتمبر 2026 يجب على كل منشأة خاضعة للضريبة أن تكون قادرة على استلام الفواتير الإلكترونية عبر منصة معتمدة plateforme agréée، وتلتزم المنشآت الكبرى والمتوسطة الحجم ETI بالإصدار والإبلاغ الإلكتروني من التاريخ نفسه.",
          en: "Since 1 September 2026 every VAT-registered business must be able to receive e-invoices through an approved platform (plateforme agréée), and large and mid-sized companies (ETI) must issue e-invoices and e-report from the same date.",
        },
        {
          ar: "من 1 سبتمبر 2027 يمتد إلزام الإصدار والإبلاغ الإلكتروني إلى المنشآت الصغيرة والمتوسطة والمتناهية الصغر، بصيغ منظمة أو مختلطة Factur-X وUBL وCII، ولا يعد PDF مرسل بالبريد فاتورة إلكترونية مطابقة.",
          en: "From 1 September 2027 the issuing and e-reporting obligation extends to SMEs and micro-businesses, in structured or hybrid formats (Factur-X, UBL, CII); a PDF sent by email is not a compliant e-invoice.",
        },
        {
          ar: "الإبلاغ الإلكتروني e-reporting يرسل بيانات المعاملات والمدفوعات التي لا تغطيها فاتورة إلكترونية بين شركات فرنسية، كالمبيعات للأفراد والمعاملات الدولية، إلى الإدارة الضريبية عبر المنصة المعتمدة نفسها.",
          en: "E-reporting sends transaction and payment data not covered by a domestic B2B e-invoice — such as sales to individuals and international transactions — to the tax administration through the same approved platform.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الفرنسية هي لغة العقود والدفاتر والمراسلات الرسمية والتصاريح، ومساعدك الذكي يخاطبك بالعربية الفصيحة ويشرح المصطلح الفرنسي عند أول ورود.",
          en: "French is the language of contracts, books, official correspondence and filings. Your smart assistant addresses you in formal Arabic and explains each French term on first use.",
        },
        {
          ar: "المخاطبة المهنية تبدأ رسمية بصيغة الاحترام vous ولقب Monsieur أو Madame مع الاسم العائلي، ولا تنتقل إلى tu والاسم الأول إلا باتفاق صريح؛ ومسميات محاسبية شائعة: comptable وchef comptable وdirecteur administratif et financier، والمؤهلات المهنية DCG وDSCG وDEC.",
          en: "Professional address starts formally with vous and Monsieur or Madame plus surname, moving to tu and first names only by explicit agreement; common roles are comptable, chef comptable and directeur administratif et financier, and professional qualifications include DCG, DSCG and DEC.",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار TVA بالنظام الحقيقي CA3", en: "TVA return under the normal regime (CA3)" }, cadence: { ar: "شهري غالباً", en: "Usually monthly" }, note: { ar: "تقديم وسداد إلكتروني في الشهر التالي للفترة", en: "Filed and paid online in the month after the period" } },
    { item: { ar: "التصريح الاجتماعي الاسمي DSN", en: "Monthly social declaration (DSN)" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "بحلول 15 من الشهر التالي لأقل من 50 موظفاً، و5 لمن لديهم 50 فأكثر", en: "By the 15th of the following month under 50 staff, by the 5th for 50 or more" } },
    { item: { ar: "سداد اشتراكات Urssaf والاقتطاع من المنبع", en: "Urssaf contributions and withholding at source" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "مع موعد DSN نفسه غالباً", en: "Generally on the DSN deadline" } },
    { item: { ar: "دفعات ضريبة الشركات IS المقدمة", en: "Corporation tax (IS) instalments" }, cadence: { ar: "ربع سنوي", en: "Quarterly" }, note: { ar: "أربع دفعات مقدماً ثم تسوية الرصيد بعد الإقفال", en: "Four advance instalments, balance settled after year-end" } },
    { item: { ar: "الحزمة الضريبية liasse fiscale", en: "Tax package (liasse fiscale)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "للسنة المنتهية في 31 ديسمبر: بداية مايو مع مهلة للإرسال الإلكتروني", en: "For a 31 December year-end: early May, with extra time for e-filing" } },
    { item: { ar: "إيداع الحسابات السنوية لدى قلم المحكمة", en: "Annual accounts filing at the court registry" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال شهر من اعتماد الجمعية العامة، وشهران للإيداع الإلكتروني", en: "Within one month of shareholder approval, two months when filed electronically" } },
    { item: { ar: "المساهمة العقارية للمنشآت CFE", en: "Local business property contribution (CFE)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "الرصيد مستحق في ديسمبر غالباً", en: "Balance usually due in December" } },
  ],
};
