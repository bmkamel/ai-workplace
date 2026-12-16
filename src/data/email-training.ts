/**
 * Professional email training. Original BMK scenarios with fictional senders,
 * and a transparent, deterministic rubric: the learner sees exactly why each
 * point was given. No AI call is made.
 */
import type { Bi } from "@/data/country-packs";
import { numbersInText, toWesternDigits } from "@/lib/number-parse";

export type EmailScenario = {
  id: string;
  kind: "write" | "reply";
  title: Bi;
  from: Bi;
  incomingSubject: Bi;
  incoming: Bi;
  task: Bi;
  /** Any one of these must appear in the subject line. */
  subjectKeywords: string[];
  /** Figures the email must state. */
  requiredNumbers: { value: number; label: Bi }[];
  /** Each fact is met when any of its keywords appears in the body. */
  requiredFacts: { label: Bi; keywords: string[] }[];
};

export const EMAIL_SCENARIOS: readonly EmailScenario[] = [
  {
    id: "invoice-payment-request",
    kind: "write",
    title: { ar: "طلب سداد فاتورة متأخرة", en: "Invoice payment request" },
    from: { ar: "ريم عبدالله، منسقة المبيعات (شخصية خيالية)", en: "Reem Abdullah, sales coordinator (fictional)" },
    incomingSubject: { ar: "فاتورة INV-2041 لم تُسدَّد", en: "Invoice INV-2041 still unpaid" },
    incoming: {
      ar: "فاتورة العميل «شركة النخيل للتجارة» رقم INV-2041 بمبلغ 18,900 درهم استحقت قبل 15 يومًا ولم تُسدَّد. اكتب للعميل رسالة مهذبة تطلب السداد خلال 7 أيام وتذكر بيانات الفاتورة.",
      en: "Invoice INV-2041 for customer “Al Nakheel Trading” for AED 18,900 fell due 15 days ago and is unpaid. Write the customer a polite email asking for payment within 7 days and stating the invoice details.",
    },
    task: { ar: "اكتب رسالة إلى العميل تطلب فيها سداد الفاتورة.", en: "Write an email to the customer requesting payment of the invoice." },
    subjectKeywords: ["inv-2041", "invoice", "payment", "فاتورة", "سداد"],
    requiredNumbers: [
      { value: 18900, label: { ar: "مبلغ الفاتورة 18,900", en: "Invoice amount 18,900" } },
      { value: 7, label: { ar: "مهلة السداد 7 أيام", en: "Payment within 7 days" } },
    ],
    requiredFacts: [
      { label: { ar: "رقم الفاتورة INV-2041", en: "Invoice number INV-2041" }, keywords: ["inv-2041", "2041"] },
      { label: { ar: "أن الفاتورة متأخرة أو مستحقة", en: "That the invoice is overdue or due" }, keywords: ["overdue", "past due", "due", "outstanding", "متأخر", "مستحق", "استحق"] },
      { label: { ar: "طلب واضح بالسداد", en: "A clear request to pay" }, keywords: ["pay", "payment", "settle", "transfer", "سداد", "دفع", "تحويل", "تسوية"] },
    ],
  },
  {
    id: "vat-clarification",
    kind: "reply",
    title: { ar: "توضيح ضريبة القيمة المضافة", en: "VAT clarification" },
    from: { ar: "عميل: مؤسسة الواحة للخدمات (شخصية خيالية)", en: "Customer: Al Waha Services (fictional)" },
    incomingSubject: { ar: "لماذا زادت الفاتورة 500 درهم؟", en: "Why is the invoice AED 500 higher?" },
    incoming: {
      ar: "استلمنا فاتورتكم بمبلغ 10,500 درهم بينما عرض السعر كان 10,000 درهم. نرجو توضيح سبب الفرق.",
      en: "We received your invoice for AED 10,500 while the quotation was AED 10,000. Please explain the difference.",
    },
    task: { ar: "ردّ موضحًا أن الفرق هو ضريبة القيمة المضافة 5% على المبلغ الصافي.", en: "Reply explaining that the difference is 5% VAT on the net amount." },
    subjectKeywords: ["vat", "invoice", "re:", "ضريبة", "فاتورة", "رد"],
    requiredNumbers: [
      { value: 10000, label: { ar: "المبلغ الصافي 10,000", en: "Net amount 10,000" } },
      { value: 500, label: { ar: "مبلغ الضريبة 500", en: "VAT amount 500" } },
      { value: 10500, label: { ar: "الإجمالي 10,500", en: "Total 10,500" } },
      { value: 5, label: { ar: "نسبة الضريبة 5%", en: "VAT rate 5%" } },
    ],
    requiredFacts: [
      { label: { ar: "أن الفرق ضريبة القيمة المضافة", en: "That the difference is VAT" }, keywords: ["vat", "value added tax", "ضريبة القيمة المضافة", "الضريبة"] },
      { label: { ar: "أن عرض السعر كان قبل الضريبة", en: "That the quotation was before VAT" }, keywords: ["excluding", "exclusive", "before vat", "net", "plus vat", "غير شامل", "قبل الضريبة", "صافي", "دون الضريبة"] },
    ],
  },
  {
    id: "audit-documents",
    kind: "reply",
    title: { ar: "مستندات التدقيق", en: "Audit documents" },
    from: { ar: "طارق يوسف، مدقق داخلي (شخصية خيالية)", en: "Tarek Youssef, internal auditor (fictional)" },
    incomingSubject: { ar: "طلب مستندات: عيّنة المشتريات", en: "Document request: purchases sample" },
    incoming: {
      ar: "نحتاج لثلاث معاملات شراء: أمر الشراء، إشعار الاستلام، وفاتورة المورد. الموعد خلال 2 يومي عمل.",
      en: "For three purchase transactions we need: the purchase order, the goods receipt note and the supplier invoice. Due within 2 working days.",
    },
    task: { ar: "ردّ مؤكدًا المستندات الثلاثة المرفقة لكل معاملة وموعد التسليم.", en: "Reply confirming the three documents attached for each transaction and the delivery date." },
    subjectKeywords: ["audit", "document", "re:", "تدقيق", "مستندات", "رد"],
    requiredNumbers: [
      { value: 3, label: { ar: "ثلاث معاملات", en: "Three transactions" } },
    ],
    requiredFacts: [
      { label: { ar: "أمر الشراء", en: "Purchase order" }, keywords: ["purchase order", " po", "أمر الشراء", "أوامر الشراء"] },
      { label: { ar: "إشعار الاستلام", en: "Goods receipt note" }, keywords: ["goods receipt", "grn", "receipt note", "إشعار الاستلام", "استلام البضاعة", "إشعارات الاستلام"] },
      { label: { ar: "فاتورة المورد", en: "Supplier invoice" }, keywords: ["supplier invoice", "vendor invoice", "فاتورة المورد", "فواتير المورد"] },
      { label: { ar: "أن المستندات مرفقة أو موعد إرسالها", en: "That documents are attached, or when they will be sent" }, keywords: ["attach", "enclosed", "will send", "by ", "مرفق", "سأرسل", "سنرسل", "خلال"] },
    ],
  },
  {
    id: "variance-explanation",
    kind: "reply",
    title: { ar: "تفسير انحراف عن الموازنة", en: "Variance explanation" },
    from: { ar: "أ. سامي الخطيب، المدير المالي الافتراضي (شخصية خيالية)", en: "Mr. Sami Al-Khatib, virtual finance manager (fictional)" },
    incomingSubject: { ar: "انحراف مصروف التسويق", en: "Marketing expense variance" },
    incoming: {
      ar: "مصروف التسويق الفعلي 46,000 مقابل موازنة 40,000. أرسل لي تفسيرًا مختصرًا للانحراف وما الإجراء المقترح.",
      en: "Actual marketing expense is 46,000 against a budget of 40,000. Send me a short explanation of the variance and the action you propose.",
    },
    task: { ar: "ردّ مبيّنًا مبلغ الانحراف ونسبته وسببه والإجراء المقترح.", en: "Reply stating the variance amount and percentage, its cause and the proposed action." },
    subjectKeywords: ["variance", "marketing", "budget", "re:", "انحراف", "تسويق", "موازنة", "رد"],
    requiredNumbers: [
      { value: 6000, label: { ar: "مبلغ الانحراف 6,000", en: "Variance amount 6,000" } },
      { value: 15, label: { ar: "نسبة الانحراف 15%", en: "Variance percentage 15%" } },
    ],
    requiredFacts: [
      { label: { ar: "أن الانحراف زيادة عن الموازنة (غير مواتٍ)", en: "That the variance is over budget (unfavourable)" }, keywords: ["over budget", "unfavourable", "unfavorable", "adverse", "exceed", "above budget", "تجاوز", "زيادة", "غير موات", "أعلى من"] },
      { label: { ar: "سبب الانحراف", en: "The cause" }, keywords: ["because", "due to", "caused", "reason", "بسبب", "نتيجة", "يعود", "السبب"] },
      { label: { ar: "إجراء مقترح", en: "A proposed action" }, keywords: ["propose", "recommend", "suggest", "will ", "action", "plan", "أقترح", "نقترح", "أوصي", "سنقوم", "إجراء", "خطة"] },
    ],
  },
];

export type RubricKey = "subject" | "greeting" | "structure" | "numbers" | "facts" | "closing";
export const RUBRIC_WEIGHTS: Record<RubricKey, number> = { subject: 15, greeting: 10, structure: 20, numbers: 20, facts: 25, closing: 10 };
export const RUBRIC_LABELS: Record<RubricKey, Bi> = {
  subject: { ar: "عنوان واضح", en: "Clear subject" },
  greeting: { ar: "تحية مهنية", en: "Professional greeting" },
  structure: { ar: "بناء منظم وطول مناسب", en: "Structure and length" },
  numbers: { ar: "الأرقام المطلوبة", en: "Required figures" },
  facts: { ar: "الحقائق المطلوبة", en: "Required facts" },
  closing: { ar: "خاتمة وتوقيع", en: "Closing and sign-off" },
};

export type RubricLine = { key: RubricKey; label: Bi; earned: number; max: number; met: Bi[]; missing: Bi[] };
export type EmailScore = { total: number; max: 100; lines: RubricLine[]; band: "strong" | "good" | "needs_work" };

const norm = (s: string) => toWesternDigits(s).toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "");
const GREETING = /^(\s)*(dear|hello|hi|good (morning|afternoon|evening)|greetings|السلام عليكم|تحية طيبة|عزيزي|عزيزتي|الأستاذ|الأستاذة|السيد|السيدة|السادة|مرحبا|صباح الخير|مساء الخير)/i;
const CLOSING = /(regards|sincerely|best wishes|thank you|thanks|yours|مع التحية|مع خالص|وتفضلوا|تحياتي|شكرا|شكرًا|مع الشكر|ولكم جزيل|وشكرا)/i;

/** Deterministic rubric. Each criterion reports what was found and what is missing. */
export function scoreEmail(scenario: EmailScenario, subject: string, body: string): EmailScore {
  const subj = norm(subject).trim();
  const text = norm(body);
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const paragraphs = body.split(/\n\s*\n|\n/).map((p) => p.trim()).filter(Boolean).length;
  const lines: RubricLine[] = [];
  const line = (key: RubricKey, ratio: number, met: Bi[], missing: Bi[]) =>
    lines.push({ key, label: RUBRIC_LABELS[key], max: RUBRIC_WEIGHTS[key], earned: Math.round(RUBRIC_WEIGHTS[key] * Math.max(0, Math.min(1, ratio))), met, missing });

  // Subject: present, a sensible length, and about the topic.
  const subjLen = subj.length >= 5 && subj.length <= 90;
  const subjTopic = scenario.subjectKeywords.some((k) => subj.includes(norm(k)));
  line("subject", (subjLen ? 0.5 : 0) + (subjTopic ? 0.5 : 0),
    [...(subjLen ? [{ ar: "طول العنوان مناسب", en: "Subject length is suitable" }] : []), ...(subjTopic ? [{ ar: "العنوان يذكر الموضوع", en: "Subject names the topic" }] : [])],
    [...(subjLen ? [] : [{ ar: "اكتب عنوانًا من 5 إلى 90 حرفًا", en: "Write a subject of 5 to 90 characters" }]), ...(subjTopic ? [] : [{ ar: "اذكر الموضوع في العنوان", en: "Name the topic in the subject" }])]);

  const greeted = GREETING.test(body.trim());
  line("greeting", greeted ? 1 : 0,
    greeted ? [{ ar: "تبدأ الرسالة بتحية", en: "The email opens with a greeting" }] : [],
    greeted ? [] : [{ ar: "ابدأ بتحية مهنية", en: "Open with a professional greeting" }]);

  const lengthOk = words >= 30 && words <= 220;
  const parasOk = paragraphs >= 3;
  line("structure", (lengthOk ? 0.5 : 0) + (parasOk ? 0.5 : 0),
    [...(lengthOk ? [{ ar: `الطول مناسب (${words} كلمة)`, en: `Length is suitable (${words} words)` }] : []), ...(parasOk ? [{ ar: "مقسّمة إلى فقرات", en: "Split into paragraphs" }] : [])],
    [...(lengthOk ? [] : [{ ar: `اجعل الطول بين 30 و220 كلمة (الحالي ${words})`, en: `Keep it between 30 and 220 words (now ${words})` }]), ...(parasOk ? [] : [{ ar: "قسّمها إلى ثلاثة أسطر أو فقرات على الأقل: تحية، مضمون، خاتمة", en: "Use at least three lines or paragraphs: greeting, message, closing" }])]);

  const found = numbersInText(body);
  const numMet = scenario.requiredNumbers.filter((n) => found.some((f) => Math.abs(f - n.value) < 0.005));
  const numMissing = scenario.requiredNumbers.filter((n) => !numMet.includes(n));
  line("numbers", scenario.requiredNumbers.length ? numMet.length / scenario.requiredNumbers.length : 1, numMet.map((n) => n.label), numMissing.map((n) => n.label));

  const factMet = scenario.requiredFacts.filter((f) => f.keywords.some((k) => text.includes(norm(k))));
  const factMissing = scenario.requiredFacts.filter((f) => !factMet.includes(f));
  line("facts", scenario.requiredFacts.length ? factMet.length / scenario.requiredFacts.length : 1, factMet.map((f) => f.label), factMissing.map((f) => f.label));

  const tail = body.trim().split(/\n/).slice(-4).join("\n");
  const closed = CLOSING.test(tail);
  line("closing", closed ? 1 : 0,
    closed ? [{ ar: "تنتهي بخاتمة مهذبة", en: "Ends with a polite closing" }] : [],
    closed ? [] : [{ ar: "اختم بعبارة مهذبة وتوقيع", en: "End with a polite closing and sign-off" }]);

  const total = lines.reduce((s, l) => s + l.earned, 0);
  return { total, max: 100, lines, band: total >= 85 ? "strong" : total >= 60 ? "good" : "needs_work" };
}
