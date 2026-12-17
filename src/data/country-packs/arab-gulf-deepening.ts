/**
 * Arab & Gulf deepening overlay (owner priority 2026-12-17: Arab, Middle
 * East and Gulf packs first, before Europe). Every Arab pack reaches the
 * deep standard: accounting/records/audit + work-language sections, plus
 * e-invoicing status for the four Gulf packs that lacked it. Formal Arabic
 * only in product copy; dialect is named for colleague/customer context,
 * never used as platform wording. Educational summary, not tax advice.
 */
import type { CountryPack, CountryPackSection } from "../country-packs";

type Deepening = { sections: CountryPackSection[] };
const sec = (id: string, ar: string, en: string, points: [string, string][]): CountryPackSection => ({
  id, title: { ar, en }, points: points.map(([a, e]) => ({ ar: a, en: e })),
});

export const ARAB_GULF_DEEPENING: Record<string, Deepening> = {
  EG: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["معايير المحاسبة المصرية EAS المتقاربة مع IFRS؛ احتفظ بالدفاتر والمستندات الضريبية 5 سنوات على الأقل، واربط كل قيد برقم الفاتورة الإلكترونية ETA.", "Egyptian Accounting Standards (EAS) converged with IFRS; keep books and tax records at least 5 years and link each journal to its ETA e-invoice number."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة المصرية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Egyptian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  SA: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS المعتمدة من SOCPA؛ سجلات VAT ست سنوات على الأقل وسجلات الزكاة عشر سنوات داخل المملكة وبالعربية عند الطلب.", "IFRS as endorsed by SOCPA; VAT records at least 6 years and zakat records 10 years, kept in-Kingdom and in Arabic on request."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة السعودية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Saudi dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  AE: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS؛ سجلات ضريبة الشركات 7 سنوات وسجلات VAT خمس سنوات (15 للعقارات)، وتدقيق إلزامي لشركات محددة وإيرادات فوق 50 مليون درهم.", "IFRS; corporate-tax records 7 years, VAT records 5 years (15 for real estate), with mandatory audit for specified companies and revenue above AED 50m."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الإماراتية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Emirati dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  KW: { sections: [
    sec("e-invoicing", "الفوترة الإلكترونية", "E-Invoicing", [
      ["لا فوترة إلكترونية ضريبية إلزامية معلنة حتى تاريخ المراجعة؛ الفواتير التجارية العادية سارية، ولا تدّعِ اعتماداً رسمياً لمزود.", "No mandatory tax e-invoicing announced as of the review date; ordinary commercial invoices remain valid and no provider is officially accredited."],
      ["اربط رقم الفاتورة وحالتها بالقيد المحاسبي، واحتفظ بنسخة قابلة للاسترجاع للتدقيق.", "Link the invoice number and status to the journal and keep a retrievable copy for audit."],
      ["مساعدك الذكي يشرح الحالة الحالية فقط؛ أي تاريخ إلزامي جديد يثبت من المصدر الرسمي قبل تغيير المحاكاة.", "Your smart assistant explains only the current status; any new mandate date is proven from the official source before simulation changes."],
    ]),
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS وقوائم مدققة لشركات المساهمة؛ احتفظ بالدفاتر والمستندات وفق قانون الشركات ومتطلبات وزارة المالية، ووثّق شهادات براءة الذمة.", "IFRS with audited statements for shareholding companies; retain books per Companies Law and Ministry of Finance requirements and file tax-clearance certificates."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الكويتية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Kuwaiti dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  QA: { sections: [
    sec("e-invoicing", "الفوترة الإلكترونية", "E-Invoicing", [
      ["مشروع قانون فوترة إلكترونية اعتمده مجلس الوزراء في مايو 2026 دون تاريخ إلزام منشور حتى المراجعة؛ استعد بنظام قابل للربط ولا تطبق تاريخاً متوقعاً.", "A draft e-invoicing law was Cabinet-approved in May 2026 with no published mandate date as of review; prepare connectable systems and do not apply an expected date."],
      ["اربط رقم الفاتورة وحالتها بالقيد المحاسبي، واحتفظ بنسخة قابلة للاسترجاع للتدقيق.", "Link the invoice number and status to the journal and keep a retrievable copy for audit."],
      ["مساعدك الذكي يشرح الحالة الحالية فقط؛ أي تاريخ إلزامي جديد يثبت من المصدر الرسمي قبل تغيير المحاكاة.", "Your smart assistant explains only the current status; any new mandate date is proven from the official source before simulation changes."],
    ]),
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS وقوائم مدققة وفق قانون الشركات؛ احتفظ بالسجلات الضريبية لدى GTA واربط الإقرارات بمنصة ضريبة Dhareeba.", "IFRS with audited statements under Companies Law; keep tax records for the GTA and tie filings to the Dhareeba portal."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة القطرية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Qatari dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  OM: { sections: [
    sec("e-invoicing", "الفوترة الإلكترونية", "E-Invoicing", [
      ["فوترة إلكترونية Fawtara إلزامية من 1 أبريل 2027 للتوريدات فوق 5 ملايين ريال ومن 1 أكتوبر 2027 للباقين، عبر مزود خدمة معتمد.", "Fawtara e-invoicing is mandatory from 1 Apr 2027 for supplies above OMR 5m and 1 Oct 2027 for others, via an accredited service provider."],
      ["اربط رقم الفاتورة وحالتها بالقيد المحاسبي، واحتفظ بنسخة قابلة للاسترجاع للتدقيق.", "Link the invoice number and status to the journal and keep a retrievable copy for audit."],
      ["مساعدك الذكي يشرح الحالة الحالية فقط؛ أي تاريخ إلزامي جديد يثبت من المصدر الرسمي قبل تغيير المحاكاة.", "Your smart assistant explains only the current status; any new mandate date is proven from the official source before simulation changes."],
    ]),
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS وقوائم مدققة للمنشآت الخاضعة لحدود التدقيق؛ احتفظ بالسجلات الضريبية ووثّق الاحتساب العكسي للخدمات المستوردة.", "IFRS with audited statements where thresholds apply; retain tax records and document reverse charge on imported services."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة العُمانية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Omani dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  BH: { sections: [
    sec("e-invoicing", "الفوترة الإلكترونية", "E-Invoicing", [
      ["لا تاريخ إلزامي منشور للفوترة الإلكترونية حتى تاريخ المراجعة؛ الفاتورة الضريبية العادية برقم التسجيل سارية.", "No published mandatory e-invoicing date as of review; the ordinary tax invoice with VAT number remains valid."],
      ["اربط رقم الفاتورة وحالتها بالقيد المحاسبي، واحتفظ بنسخة قابلة للاسترجاع للتدقيق.", "Link the invoice number and status to the journal and keep a retrievable copy for audit."],
      ["مساعدك الذكي يشرح الحالة الحالية فقط؛ أي تاريخ إلزامي جديد يثبت من المصدر الرسمي قبل تغيير المحاكاة.", "Your smart assistant explains only the current status; any new mandate date is proven from the official source before simulation changes."],
    ]),
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS وقوائم مدققة وفق قانون الشركات؛ احتفظ بسجلات VAT لدى NBR وطابق اشتراكات SIO شهرياً.", "IFRS with audited statements under Companies Law; retain VAT records for the NBR and reconcile SIO contributions monthly."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة البحرينية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Bahraini dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  JO: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS؛ احتفظ بالدفاتر والمستندات الضريبية واربط فواتير JoFotara بالقيود لدعم خصم ضريبة المبيعات.", "IFRS; retain books and tax records and link JoFotara invoices to journals to support sales-tax deduction."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الأردنية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Jordanian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  LB: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["معايير لبنانية متقاربة مع IFRS ودليل حسابات عام؛ صرّح بالعملة المستخدمة ووثّق فروق سعر الصرف في القيود.", "Lebanese standards converged with IFRS and a general chart of accounts; state the currency used and document exchange differences in journals."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة اللبنانية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Lebanese dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  SY: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["نظام محاسبي موحد لجهات محددة ومعايير متقاربة مع IFRS لغيرها؛ وثّق سعر الصرف المعتمد في كل قيد بعملة أجنبية.", "A unified accounting system for specified entities and IFRS-converged standards elsewhere; document the exchange rate used in every foreign-currency journal."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة السورية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Syrian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  IQ: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["النظام المحاسبي الموحد مرجع أساسي لجهات كثيرة؛ طابق حسابات الضريبة والضمان مع الهيئة العامة للضرائب ودائرة التقاعد والضمان.", "The unified accounting system is the main reference for many entities; reconcile tax and social-security accounts with the tax authority and pension/social-security directorate."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة العراقية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Iraqi dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  YE: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["معايير متقاربة مع IFRS مع تفاوت التطبيق بين المناطق؛ وثّق العملة وسعر الصرف والجهة الضريبية المختصة في كل ملف.", "IFRS-converged standards with uneven application across regions; document currency, exchange rate and the competent tax authority in every file."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة اليمنية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Yemeni dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  PS: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["IFRS في الغالب؛ وثّق العملة المستخدمة (شيكل/دينار/دولار) وسعر التحويل، واحتفظ بالمستندات لدى وزارة المالية.", "Mostly IFRS; document the currency used (shekel/dinar/dollar) and conversion rate, and retain records for the Ministry of Finance."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الفلسطينية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Palestinian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  LY: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["معايير متقاربة مع IFRS؛ طابق حسابات الضريبة والضمان الاجتماعي ووثّق سعر الصرف الرسمي المعتمد.", "IFRS-converged standards; reconcile tax and social-security accounts and document the official exchange rate applied."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الليبية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Libyan dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  TN: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["النظام المحاسبي التونسي ومعاييره الوطنية؛ احتفظ بالدفاتر القانونية ووثّق التصاريح الشهرية والسنوية.", "The Tunisian accounting system and national standards; keep statutory books and document monthly and annual declarations."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة التونسية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Tunisian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  DZ: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["النظام المحاسبي المالي SCF بدليل حساباته؛ احتفظ بالدفاتر القانونية وطابق التصريحات الجبائية الشهرية G50.", "The SCF financial accounting system with its chart of accounts; keep statutory books and reconcile monthly G50 tax declarations."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة الجزائرية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Algerian dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  MA: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["المدونة العامة للتقنين المحاسبي CGNC؛ احتفظ بالدفاتر القانونية ووثّق تصريحات TVA والضريبة على الشركات.", "The CGNC general accounting code; keep statutory books and document VAT and corporate-tax declarations."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ الدارجة المغربية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Moroccan Darija is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
  SD: { sections: [
    sec("accounting-records-audit", "المحاسبة والسجلات والتدقيق", "Accounting, Records & Audit", [
      ["معايير متقاربة مع IFRS مع تفاوت التطبيق؛ وثّق العملة وسعر الصرف والجهة المختصة، واحتفظ بالمستندات للمراجعة.", "IFRS-converged standards with uneven application; document currency, exchange rate and competent authority, and retain records for audit."],
      ["إقفال شهري: مطابقة بنوك وذمم ودائنين ومخزون، ومراجعة حسابات الضريبة والتأمينات قبل أي إقرار.", "Monthly close: reconcile banks, receivables, payables and inventory, and review tax and social-insurance accounts before any filing."],
      ["كل قيد بمستند مؤيد واعتماد واضح؛ لا تعديل لقيد مرحّل إلا بقيد عكسي أو تصحيحي موثق.", "Every journal carries supporting evidence and clear approval; posted entries change only by documented reversal or correction."],
    ]),
    sec("work-language", "لغة العمل والمخاطبة", "Work Language & Address", [
      ["العربية الرسمية الراقية لغة المنصة والتقارير؛ اللهجة السودانية لفهم الزملاء والعملاء في سياقهم، لا لصياغة المحتوى المهني.", "Refined formal Arabic is the platform and reporting language; the Sudanese dialect is for understanding colleagues and customers in context, not for professional copy."],
      ["المصطلحات والأكواد الإنجليزية تنطق بالإنجليزية داخل الشرح العربي، وتبقى مكتوبة بصورتها الأصلية على الشاشة.", "English terms and codes are pronounced in English inside Arabic explanation and stay in original form on screen."],
      ["تخاطب باسمك المفضل ولقب أستاذ أو أستاذة كما حددت في إعدادات المخاطبة، ويشرح لك مساعدك الذكي خطوة بخطوة.", "You are addressed by your preferred name and the title أستاذ or أستاذة as set in address settings, and your smart assistant explains step by step."],
    ]),
  ] },
};

/** Append deepening sections once; first sections keep task-builder order. */
export function deepenArabGulfPack(pack: CountryPack): CountryPack {
  const extra = ARAB_GULF_DEEPENING[pack.code];
  if (!extra) return pack;
  const have = new Set(pack.sections.map((s) => s.id));
  return {
    ...pack,
    reviewedAt: "2026-12-17",
    sections: [...pack.sections, ...extra.sections.filter((s) => !have.has(s.id))],
  };
}

