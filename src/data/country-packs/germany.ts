/**
 * Germany country pack — first Europe pack in the rollout order
 * (Egypt, Saudi, UAE, rest of Gulf, remaining Arab, Europe, USA, Canada).
 * Educational summary with official sources and a review date, not tax
 * advice. Separate file per country; simulation profile drives ERP VAT
 * injection. Figures reviewed 2026-12-17 for the 2026 rules.
 */
import type { CountryPack } from "../country-packs";

export const GERMANY_PACK: CountryPack = {
  code: "DE",
  aliases: ["DE", "DEU", "Germany", "Deutschland", "ألمانيا", "جمهورية ألمانيا الاتحادية"],
  name: { ar: "جمهورية ألمانيا الاتحادية", en: "Federal Republic of Germany" },
  currency: { code: "EUR", symbol: "€" },
  workWeek: {
    ar: "الاثنين–الجمعة غالباً، والسبت والأحد عطلة أسبوعية؛ الأحد يوم راحة محمي قانوناً كقاعدة",
    en: "Monday–Friday for most employers; Sat–Sun weekend, Sunday legally protected as a rest day in principle",
  },
  reviewedAt: "2026-12-17",
  sources: [
    { label: "Bundesministerium der Finanzen (BMF) — وزارة المالية الاتحادية", url: "https://www.bundesfinanzministerium.de" },
    { label: "ELSTER — بوابة الإقرارات الضريبية الإلكترونية", url: "https://www.elster.de" },
    { label: "Bundeszentralamt für Steuern (BZSt) — المكتب الاتحادي المركزي للضرائب", url: "https://www.bzst.de" },
    { label: "Deutsche Rentenversicherung — التأمين التقاعدي الألماني", url: "https://www.deutsche-rentenversicherung.de" },
    { label: "Bundesministerium für Arbeit und Soziales (BMAS) — وزارة العمل والشؤون الاجتماعية", url: "https://www.bmas.de" },
    { label: "Gesetze im Internet — النصوص القانونية الاتحادية (UStG, KStG, HGB, BGB)", url: "https://www.gesetze-im-internet.de" },
  ],
  coaNotes: [
    {
      ar: "القوائم المالية وفق القانون التجاري HGB (مبادئ GoB)، والقوائم الموحدة للشركات المدرجة وفق IFRS؛ لا دليل حسابات إلزامي موحد، والشائع عملياً دليلا DATEV القياسيان SKR03 وSKR04، والمنصة تستخدم دليلها النموذجي (VAT مدخلات 1150 / مخرجات 2050 / ذمم 1100).",
      en: "Financial statements under the Commercial Code (HGB/GoB); listed groups consolidate under IFRS. No single mandatory COA — in practice the DATEV standard charts SKR03/SKR04 dominate. BMK uses its model chart (input VAT 1150 / output VAT 2050 / receivables 1100).",
    },
    {
      ar: "حسابات مستقلة لضريبة القيمة المضافة مدخلات/مخرجات بنسبتي 19% و7%، وضريبة الشركات وعلاوة التضامن وضريبة التجارة البلدية، وضريبة الأجور Lohnsteuer، واشتراكات التأمينات الاجتماعية بحصتي صاحب العمل والموظف.",
      en: "Separate accounts for input/output VAT at 19% and 7%, corporate tax, solidarity surcharge, municipal trade tax, wage tax (Lohnsteuer) and social-insurance contributions split employer/employee.",
    },
    {
      ar: "الدفاتر الإلكترونية وفق مبادئ GoBD: قابلية التتبع وعدم قابلية التعديل الخفي والأرشفة المنظمة؛ تحفظ الفواتير ومستندات القيد 8 سنوات، وترسل الميزانية الضريبية إلكترونياً بصيغة E-Bilanz (XBRL).",
      en: "Electronic books follow the GoBD principles: traceability, no hidden alteration, orderly archiving. Invoices and booking documents are retained 8 years, and the tax balance sheet is filed electronically as E-Bilanz (XBRL).",
    },
  ],
  simulation: {
    vatRatePercent: 19, vatInForce: true, inputVatAccount: "1150", outputVatAccount: "2050",
    corporateTaxRatePercent: 15.825,
    corporateTaxNote: {
      ar: "ضريبة شركات 15% + علاوة تضامن 5.5% منها = 15.825% اتحادياً، تضاف إليها ضريبة تجارة بلدية Gewerbesteuer (العبء المدمج النموذجي نحو 30% بحسب البلدية)",
      en: "Corporate tax 15% + 5.5% solidarity surcharge on it = 15.825% federal, plus municipal trade tax (Gewerbesteuer); typical combined burden about 30% depending on municipality",
    },
    currencyDecimals: 2,
  },
  sections: [
    {
      id: "vat",
      title: { ar: "ضريبة القيمة المضافة Umsatzsteuer", en: "Value Added Tax (Umsatzsteuer)" },
      points: [
        {
          ar: "النسبة القياسية 19% على معظم السلع والخدمات، ونسبة مخفضة 7% لأصناف محددة قانوناً كالمواد الغذائية والكتب والنقل المحلي (§12 UStG)، وصفر/إعفاء للصادرات والتوريدات داخل الاتحاد الأوروبي بشروطها.",
          en: "Standard rate 19% on most goods/services; reduced 7% for legally listed items such as food, books and local transport (§12 UStG); zero-rating/exemption for exports and intra-EU supplies under their conditions.",
        },
        {
          ar: "نظام المنشآت الصغيرة Kleinunternehmer (§19 UStG): إعفاء من تحصيل الضريبة إذا لم يتجاوز إجمالي المبيعات 25,000 يورو في السنة السابقة و100,000 يورو في السنة الجارية، دون حق خصم ضريبة المدخلات.",
          en: "Small-business scheme (Kleinunternehmer, §19 UStG): no VAT charged if total turnover was at most EUR 25,000 in the prior year and EUR 100,000 in the current year, with no input-VAT deduction.",
        },
        {
          ar: "إقرار مسبق Umsatzsteuer-Voranmeldung إلكترونياً عبر ELSTER: ربع سنوي كقاعدة، وشهري إذا تجاوزت ضريبة السنة السابقة 9,000 يورو، ويقدم ويسدد بحلول اليوم العاشر بعد نهاية الفترة.",
          en: "Advance VAT return (Umsatzsteuer-Voranmeldung) filed electronically via ELSTER: quarterly as a rule, monthly if prior-year VAT exceeded EUR 9,000, filed and paid by the 10th day after the period ends.",
        },
        {
          ar: "خصم ضريبة المدخلات Vorsteuer مشروط بفاتورة سليمة تحمل الرقم الضريبي أو رقم التعريف الأوروبي USt-IdNr للطرفين في معاملات B2B، وتصحيحات الخصم وفق §15a عند تغير الاستخدام.",
          en: "Input-VAT deduction (Vorsteuer) requires a proper invoice bearing the tax number or EU VAT ID (USt-IdNr) of both parties in B2B trade, with §15a adjustments if use changes.",
        },
        {
          ar: "التوريدات داخل الاتحاد الأوروبي: بيان تلخيصي Zusammenfassende Meldung إلى BZSt بحلول اليوم 25 بعد نهاية الفترة، وقاعدة مكان التوريد ومبدأ الوجهة تحكمان النسبة الواجبة.",
          en: "Intra-EU supplies: recapitulative statement (Zusammenfassende Meldung) to the BZSt by the 25th day after period end; place-of-supply and destination rules decide which rate applies.",
        },
      ],
    },
    {
      id: "corporate-trade-tax",
      title: { ar: "ضريبة الشركات وضريبة التجارة", en: "Corporate Tax & Trade Tax" },
      points: [
        {
          ar: "ضريبة شركات Körperschaftsteuer بنسبة 15% على الدخل الخاضع، تضاف علاوة تضامن Solidaritätszuschlag بنسبة 5.5% من الضريبة، فيكون العبء الاتحادي 15.825% (وتخفض النسبة تدريجياً من 2028 حتى 10% في 2032).",
          en: "Corporate income tax (Körperschaftsteuer) at 15% of taxable income plus a 5.5% solidarity surcharge on the tax, giving a 15.825% federal charge (the rate is legislated to fall from 2028 to 10% by 2032).",
        },
        {
          ar: "ضريبة تجارة Gewerbesteuer بلدية: معدل أساسي 3.5% مضروباً في معامل البلدية Hebesatz، فتتراوح عملياً بين نحو 7% و17% ويبلغ العبء المدمج النموذجي نحو 30%؛ موقع المنشأة يغير النتيجة.",
          en: "Municipal trade tax (Gewerbesteuer): a 3.5% base rate multiplied by the municipal multiplier (Hebesatz), practically about 7%–17%, for a typical combined burden near 30%; location changes the outcome.",
        },
        {
          ar: "إقرارات سنوية (شركات وتجارة وقيمة مضافة) بحلول 31 يوليو من السنة التالية، وتمتد حتى نهاية فبراير من السنة التي تليها عند الاستعانة بمستشار ضريبي، مع دفعات مقدمة ربع سنوية.",
          en: "Annual returns (corporate, trade and VAT) by 31 July of the following year, extended to end-February of the year after when a tax adviser files, with quarterly advance payments.",
        },
        {
          ar: "ضريبة دخل الأفراد تصاعدية حتى 45%، ويخصم صاحب العمل ضريبة الأجور Lohnsteuer شهرياً من المنبع وفق فئة الضريبة Lohnsteuerklasse، وتضاف ضريبة كنسية اختيارية الانتماء 8–9% من الضريبة لأعضاء الكنائس المعنية.",
          en: "Personal income tax is progressive up to 45%; employers withhold wage tax (Lohnsteuer) monthly by tax class (Lohnsteuerklasse), plus church tax of 8–9% of the tax for members of the relevant churches.",
        },
      ],
    },
    {
      id: "payroll-social",
      title: { ar: "الرواتب والتأمينات الاجتماعية", en: "Payroll & Social Insurance" },
      points: [
        {
          ar: "اشتراكات 2026 على الأجر الإجمالي حتى سقوف سنوية: تقاعد Rentenversicherung ‏18.6% مناصفة (9.3%/9.3%)، وبطالة Arbeitslosenversicherung ‏2.6% مناصفة (1.3%/1.3%)، وسقفهما 8,450 يورو شهرياً.",
          en: "2026 contributions on gross pay up to annual ceilings: pension (Rentenversicherung) 18.6% split equally (9.3%/9.3%) and unemployment (Arbeitslosenversicherung) 2.6% split equally (1.3%/1.3%), ceiling EUR 8,450/month.",
        },
        {
          ar: "تأمين صحي Krankenversicherung ‏14.6% + مساهمة إضافية لصندوق التأمين (متوسطها 2.9% في 2026) مناصفة بين صاحب العمل والموظف، ورعاية طويلة الأجل Pflegeversicherung ‏3.6% مناصفة مع إضافة 0.6% على الموظف بلا أطفال من سن 23، وسقفهما 5,812.50 يورو شهرياً.",
          en: "Health insurance (Krankenversicherung) 14.6% plus the fund's additional contribution (average 2.9% in 2026), split equally; long-term care (Pflegeversicherung) 3.6% split equally plus a 0.6% employee-only surcharge for the childless from age 23; ceiling EUR 5,812.50/month.",
        },
        {
          ar: "تأمين إصابات العمل Unfallversicherung على صاحب العمل وحده بحسب درجة خطورة القطاع، ورسوم U1/U2/U3 (مرض/أمومة/إفلاس) على صاحب العمل بنسب يحددها صندوق التأمين الصحي.",
          en: "Accident insurance (Unfallversicherung) is employer-only by industry risk class, as are the U1/U2/U3 levies (sickness/maternity/insolvency) at rates set by the health fund.",
        },
        {
          ar: "إقرار ضريبة الأجور Lohnsteueranmeldung بحلول اليوم العاشر من الشهر التالي، واشتراكات التأمينات تستحق في ثالث آخر يوم مصرفي من الشهر الجاري، والحد الأدنى للأجور 13.90 يورو للساعة في 2026.",
          en: "Wage-tax return (Lohnsteueranmeldung) by the 10th of the following month; social contributions fall due on the third-last banking day of the current month; statutory minimum wage EUR 13.90/hour in 2026.",
        },
      ],
    },
    {
      id: "labour-end-of-service",
      title: { ar: "قانون العمل ونهاية الخدمة", en: "Labour Law & End of Service" },
      points: [
        {
          ar: "لا توجد مكافأة نهاية خدمة عامة على النمط الخليجي؛ الحماية تأتي من مهل الإخطار وحماية الفصل والاتفاقات الجماعية Tarifvertrag ومجلس العمال Betriebsrat، والتعويض Abfindung استثناء لا قاعدة.",
          en: "There is no general Gulf-style end-of-service gratuity; protection comes from notice periods, dismissal protection, collective agreements (Tarifvertrag) and the works council (Betriebsrat), and severance (Abfindung) is the exception, not the rule.",
        },
        {
          ar: "مهلة الإخطار الأساسية 4 أسابيع إلى اليوم 15 أو نهاية الشهر، وتمتد لصاحب العمل بحسب مدة الخدمة حتى 7 أشهر بعد 20 سنة (§622 BGB)؛ وفي فترة التجربة (حتى 6 أشهر) أسبوعان.",
          en: "Basic notice is 4 weeks to the 15th or month-end, extending for the employer by length of service up to 7 months after 20 years (§622 BGB); during probation (up to 6 months) it is 2 weeks.",
        },
        {
          ar: "حماية الفصل Kündigungsschutz تسري بعد 6 أشهر في منشأة بها أكثر من 10 موظفين، ودعوى الطعن خلال 3 أسابيع من تسلم الإخطار الكتابي؛ وعرض التعويض عند الفصل لأسباب تشغيلية (§1a KSchG) نصف أجر شهري عن كل سنة خدمة.",
          en: "Dismissal protection (Kündigungsschutz) applies after 6 months in a business with more than 10 employees; challenge within 3 weeks of receiving written notice. The operational-dismissal severance offer (§1a KSchG) is half a month's pay per year of service.",
        },
        {
          ar: "إجازة سنوية قانونية 24 يوم عمل بأسبوع عمل من 6 أيام (20 يوماً بأسبوع 5 أيام) وغالباً 25–30 يوماً تعاقدياً، وساعات عمل 8 يومياً تمتد إلى 10 بمتوسط متوازن، واستمرار الأجر عند المرض 6 أسابيع.",
          en: "Statutory annual leave is 24 working days on a six-day week (20 days on five days), commonly 25–30 contractually; working time 8h/day extendable to 10h with averaging; continued sick pay for 6 weeks.",
        },
      ],
    },
    {
      id: "e-invoicing",
      title: { ar: "الفوترة الإلكترونية E-Rechnung", en: "E-Invoicing (E-Rechnung)" },
      points: [
        {
          ar: "منذ 1 يناير 2025 يجب على كل منشأة محلية أن تكون قادرة على استلام الفواتير الإلكترونية المنظمة B2B (XRechnung أو ZUGFeRD بصيغة EN 16931)، وملف PDF وحده لا يعد فاتورة إلكترونية.",
          en: "Since 1 January 2025 every domestic business must be able to receive structured B2B e-invoices (XRechnung or ZUGFeRD in EN 16931 format); a PDF alone is not an e-invoice.",
        },
        {
          ar: "إصدار الفواتير الإلكترونية إلزامي من 2027 لمن تجاوز إجمالي مبيعاته 800,000 يورو في السنة السابقة، ومن 2028 لجميع المنشآت في معاملات B2B المحلية مع استثناءات محددة كالمنشآت الصغيرة.",
          en: "Issuing e-invoices becomes mandatory from 2027 for businesses whose prior-year total turnover exceeded EUR 800,000, and from 2028 for all domestic B2B supplies with defined exceptions such as small businesses.",
        },
        {
          ar: "لا توجد منصة حكومية مركزية للإرسال في B2B المحلي حتى الآن؛ التبادل مباشر بين الطرفين أو عبر مزودين، مع أرشفة الملف المنظم الأصلي وفق GoBD لمدة 8 سنوات.",
          en: "There is no central government sending platform for domestic B2B yet; exchange is direct or via providers, with the original structured file archived under GoBD for 8 years.",
        },
      ],
    },
    {
      id: "language-workplace",
      title: { ar: "لغة العمل والمخاطبة", en: "Workplace Language & Address" },
      points: [
        {
          ar: "الألمانية الفصحى Hochdeutsch هي لغة العقود والدفاتر والمراسلات الرسمية، واللهجات الإقليمية لا تستخدم في المستندات المحاسبية؛ ومساعدك الذكي يخاطبك بالعربية الفصيحة ويترجم المصطلح الألماني عند أول ورود.",
          en: "Standard German (Hochdeutsch) is the language of contracts, books and official correspondence; regional dialects are not used in accounting documents. Your smart assistant addresses you in formal Arabic and glosses each German term on first use.",
        },
        {
          ar: "المخاطبة الرسمية بصيغة Sie مع اللقب والاسم العائلي (Herr/Frau) حتى يدعوك الطرف الآخر إلى صيغة du، ومسميات الوظائف المحاسبية الشائعة: Buchhalter وBilanzbuchhalter وSteuerberater (مستشار ضريبي مرخص).",
          en: "Formal address uses Sie with title and surname (Herr/Frau) until invited to use du; common accounting roles are Buchhalter, Bilanzbuchhalter and the licensed Steuerberater (tax adviser).",
        },
      ],
    },
  ],
  filingCalendar: [
    { item: { ar: "إقرار VAT المسبق عبر ELSTER", en: "Advance VAT return via ELSTER" }, cadence: { ar: "شهري أو ربع سنوي بحسب ضريبة السنة السابقة", en: "Monthly or quarterly by prior-year VAT" }, note: { ar: "تقديم وسداد بحلول اليوم العاشر بعد نهاية الفترة", en: "File and pay by the 10th day after period end" } },
    { item: { ar: "إقرار ضريبة الأجور Lohnsteueranmeldung", en: "Wage-tax return (Lohnsteueranmeldung)" }, cadence: { ar: "شهري غالباً", en: "Usually monthly" }, note: { ar: "بحلول اليوم العاشر من الشهر التالي", en: "By the 10th of the following month" } },
    { item: { ar: "اشتراكات التأمينات الاجتماعية", en: "Social-insurance contributions" }, cadence: { ar: "شهري", en: "Monthly" }, note: { ar: "تستحق في ثالث آخر يوم مصرفي من الشهر الجاري", en: "Due on the third-last banking day of the current month" } },
    { item: { ar: "البيان التلخيصي الأوروبي إلى BZSt", en: "EU recapitulative statement to BZSt" }, cadence: { ar: "شهري أو ربع سنوي", en: "Monthly or quarterly" }, note: { ar: "بحلول اليوم 25 بعد نهاية الفترة", en: "By the 25th day after period end" } },
    { item: { ar: "إقرارات سنوية وE-Bilanz", en: "Annual returns and E-Bilanz" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "31 يوليو من السنة التالية، وحتى نهاية فبراير التي تليها مع مستشار ضريبي", en: "31 July of the following year; end-February after that with a tax adviser" } },
    { item: { ar: "دفعات مقدمة لضريبتي الشركات والتجارة", en: "Corporate/trade-tax advance payments" }, cadence: { ar: "ربع سنوي", en: "Quarterly" }, note: { ar: "10 مارس و10 يونيو و10 سبتمبر و10 ديسمبر", en: "10 Mar, 10 Jun, 10 Sep, 10 Dec" } },
    { item: { ar: "إفصاح القوائم المالية للشركات الرأسمالية", en: "Financial-statement disclosure (capital companies)" }, cadence: { ar: "سنوي", en: "Annual" }, note: { ar: "خلال 12 شهراً من نهاية السنة المالية عبر سجل الشركات", en: "Within 12 months of year-end via the company register" } },
  ],
};
