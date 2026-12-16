/**
 * Professional email training — inbox scenarios (AR/EN) with deterministic
 * rubric scoring. No AI call and no DB schema: checks are transparent
 * (subject, greeting, structure, numbers/dates, required facts, closing)
 * so learners see exactly why they scored what they scored.
 */
export type Bilingual = { ar: string; en: string };

export type EmailScenario = {
  id: string;
  level: "foundation" | "intermediate" | "advanced";
  from: Bilingual;
  subject: Bilingual;
  inbox: Bilingual;
  task: Bilingual;
  /** Facts the reply must include; each has acceptable surface forms. */
  requiredFacts: { label: Bilingual; anyOf: string[] }[];
  mustIncludeNumber: boolean;
  modelOutline: Bilingual[];
};

export const EMAIL_SCENARIOS: EmailScenario[] = [
  {
    id: "invoice-reminder",
    level: "foundation",
    from: { ar: "مديرك المباشر", en: "Your manager" },
    subject: { ar: "متابعة فاتورة متأخرة", en: "Overdue invoice follow-up" },
    inbox: { ar: "من فضلك راسل العميل بخصوص الفاتورة INV-1042 بمبلغ 12,500 درهم، المستحقة منذ 15 يوماً، واطلب السداد أو موعداً مؤكداً.", en: "Please email the client about invoice INV-1042 for AED 12,500, overdue by 15 days, and ask for payment or a confirmed date." },
    task: { ar: "اكتب بريد مطالبة مهذب وحازم للعميل.", en: "Write a polite but firm payment-reminder email to the client." },
    requiredFacts: [
      { label: { ar: "رقم الفاتورة INV-1042", en: "Invoice INV-1042" }, anyOf: ["inv-1042", "1042"] },
      { label: { ar: "المبلغ 12,500", en: "Amount 12,500" }, anyOf: ["12,500", "12500", "١٢٥٠٠"] },
      { label: { ar: "طلب سداد أو موعد مؤكد", en: "Ask for payment or confirmed date" }, anyOf: ["payment", "pay", "سداد", "دفع", "موعد"] },
    ],
    mustIncludeNumber: true,
    modelOutline: [
      { ar: "موضوع واضح برقم الفاتورة", en: "Clear subject with invoice number" },
      { ar: "تحية وذكر الفاتورة والمبلغ وتاريخ الاستحقاق", en: "Greeting, invoice, amount and due date" },
      { ar: "طلب محدد وموعد رد، وشكر وخاتمة مهنية", en: "Specific ask with reply date, thanks and professional closing" },
    ],
  },
  {
    id: "vat-clarification",
    level: "intermediate",
    from: { ar: "عميل B2B", en: "A B2B client" },
    subject: { ar: "استفسار عن ضريبة الفاتورة", en: "Question about invoice VAT" },
    inbox: { ar: "لماذا أضفتم ضريبة قيمة مضافة 5% على فاتورتنا؟ نحن شركة مسجلة ضريبياً ونحتاج توضيحاً قبل السداد.", en: "Why did you add 5% VAT to our invoice? We are a VAT-registered company and need clarification before paying." },
    task: { ar: "رد بتوضيح مهني: التسجيل لا يعفي من الضريبة، والفاتورة الضريبية تحمل TRN، ويمكنهم استرداد المدخلات وفق الشروط.", en: "Reply professionally: registration does not exempt them, the tax invoice carries TRNs, and input VAT may be recoverable subject to conditions." },
    requiredFacts: [
      { label: { ar: "نسبة 5%", en: "5% rate" }, anyOf: ["5%", "٥٪", "5 %"] },
      { label: { ar: "رقم التسجيل TRN", en: "TRN" }, anyOf: ["trn", "رقم التسجيل", "التسجيل الضريبي"] },
      { label: { ar: "استرداد ضريبة المدخلات", en: "Input VAT recovery" }, anyOf: ["input vat", "recover", "استرداد", "المدخلات"] },
    ],
    mustIncludeNumber: true,
    modelOutline: [
      { ar: "شكر وتأكيد فهم الاستفسار", en: "Thank them and acknowledge the question" },
      { ar: "شرح أن التسجيل لا يعني الإعفاء وأن الفاتورة نظامية", en: "Explain registration is not exemption and the invoice is compliant" },
      { ar: "إرفاق/عرض إرسال الفاتورة الضريبية وطلب تأكيد السداد", en: "Offer the tax invoice and ask to confirm payment" },
    ],
  },
  {
    id: "audit-evidence",
    level: "advanced",
    from: { ar: "المدقق الخارجي", en: "External auditor" },
    subject: { ar: "طلب مستندات: عينة قيود", en: "Evidence request: journal sample" },
    inbox: { ar: "نحتاج مستندات داعمة لعينة 10 قيود من شهر الإقفال، تشمل فواتير واعتمادات وتسويات بنكية، خلال يومي عمل.", en: "We need supporting evidence for a sample of 10 month-end journals, including invoices, approvals and bank reconciliations, within two business days." },
    task: { ar: "رد بخطة تسليم محددة: ما سترسله، بصيغة ماذا، ومتى، ومن المسؤول، دون وعود غير واقعية.", en: "Reply with a concrete delivery plan: what, in what format, when, and who owns it — no unrealistic promises." },
    requiredFacts: [
      { label: { ar: "عينة 10 قيود", en: "Sample of 10 journals" }, anyOf: ["10", "١٠", "ten"] },
      { label: { ar: "تسويات بنكية", en: "Bank reconciliations" }, anyOf: ["bank reconciliation", "تسويات بنكية", "تسوية البنك"] },
      { label: { ar: "موعد تسليم محدد", en: "Specific delivery date/time" }, anyOf: ["tomorrow", "by ", "غداً", "خلال", "يوم"] },
    ],
    mustIncludeNumber: true,
    modelOutline: [
      { ar: "تأكيد الاستلام ونطاق العينة", en: "Confirm receipt and sample scope" },
      { ar: "قائمة مرفقات مجمعة برقم القيد", en: "Attachment list grouped by journal number" },
      { ar: "موعد ومسؤول وقناة إرسال آمنة", en: "Date, owner and secure delivery channel" },
    ],
  },
  {
    id: "manager-variance",
    level: "intermediate",
    from: { ar: "مديرك المباشر", en: "Your manager" },
    subject: { ar: "شرح فرق المصروفات", en: "Explain the expense variance" },
    inbox: { ar: "مصروفات الشهر أعلى من الموازنة بنسبة 18%. اشرح الأسباب باختصار وخطة المعالجة قبل اجتماع الإقفال.", en: "Monthly expenses are 18% over budget. Briefly explain causes and corrective action before the close meeting." },
    task: { ar: "اكتب ملخصاً تنفيذياً قصيراً: الرقم، أهم سببين، الأثر، وخطة معالجة بموعد.", en: "Write a short executive summary: the number, top two causes, impact, and corrective plan with a date." },
    requiredFacts: [
      { label: { ar: "نسبة 18%", en: "18% variance" }, anyOf: ["18%", "١٨٪"] },
      { label: { ar: "سبب واضح", en: "A clear cause" }, anyOf: ["because", "due to", "بسبب", "نتيجة"] },
      { label: { ar: "خطة معالجة", en: "Corrective action" }, anyOf: ["action", "plan", "خطة", "معالجة", "إجراء"] },
    ],
    mustIncludeNumber: true,
    modelOutline: [
      { ar: "الرقم أولاً بلا مقدمات طويلة", en: "The number first, no long preamble" },
      { ar: "سببان مرتبان بالأثر", en: "Two causes ranked by impact" },
      { ar: "معالجة وموعد ومسؤول", en: "Action, date and owner" },
    ],
  },
];

export type EmailScore = {
  score: number;
  checks: { id: string; label: Bilingual; passed: boolean; points: number }[];
  feedback: Bilingual[];
};

const GREETINGS = ["dear", "hello", "hi ", "good morning", "good afternoon", "السيد", "السيدة", "تحية", "مرحباً", "مرحبا", "أستاذ"];
const CLOSINGS = ["regards", "sincerely", "thank you", "thanks", "best", "مع الشكر", "شكراً", "شكرا", "تحياتي", "مع خالص", "وتفضلوا"];

export function scoreEmailReply(scenario: EmailScenario, subject: string, body: string): EmailScore {
  const text = `${subject}\n${body}`.toLowerCase();
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const paragraphs = body.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  const checks: EmailScore["checks"] = [];
  const add = (id: string, label: Bilingual, passed: boolean, points: number) => checks.push({ id, label, passed, points });

  add("subject", { ar: "موضوع واضح ومحدد", en: "Clear specific subject" }, subject.trim().length >= 8, 15);
  add("greeting", { ar: "تحية مهنية", en: "Professional greeting" }, GREETINGS.some((g) => text.includes(g)), 10);
  add("structure", { ar: "بنية فقرات (مقدمة/مضمون/خاتمة)", en: "Paragraph structure" }, paragraphs >= 2 && words >= 40, 15);
  add("length", { ar: "طول مناسب لا مختصر مخل ولا مطول", en: "Suitable length" }, words >= 40 && words <= 350, 10);
  add("numbers", { ar: "أرقام/تواريخ محددة", en: "Specific numbers/dates" }, !scenario.mustIncludeNumber || /\d/.test(text), 10);
  add("closing", { ar: "خاتمة مهنية وشكر", en: "Professional closing/thanks" }, CLOSINGS.some((c) => text.includes(c)), 10);
  const factPoints = Math.floor(30 / Math.max(1, scenario.requiredFacts.length));
  for (const fact of scenario.requiredFacts) {
    add(`fact:${fact.label.en}`, fact.label, fact.anyOf.some((a) => text.includes(a.toLowerCase())), factPoints);
  }
  const earned = checks.filter((c) => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const failed = checks.filter((c) => !c.passed);
  const feedback: Bilingual[] = failed.length
    ? failed.map((c) => ({ ar: `ينقصك: ${c.label.ar}`, en: `Missing: ${c.label.en}` }))
    : [{ ar: "بريد مهني مكتمل العناصر — جاهز للإرسال بعد مراجعة أخيرة للأرقام.", en: "Complete professional email — ready to send after a final numbers check." }];
  return { score, checks, feedback };
}
