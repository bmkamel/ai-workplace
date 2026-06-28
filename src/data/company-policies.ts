// Virtual Company — Policies & Procedures (P&P) catalog
// Used to teach users real-world finance workflows: invoice payment,
// segregation of duties (SoD), authority matrix, petty cash, journal entries, etc.

export type PolicyStep = {
  no: number;
  ar: string;
  en: string;
  responsibleAr: string;
  responsibleEn: string;
};

export type PolicyControl = { ar: string; en: string };

export type PolicyScenarioOption = {
  key: string;
  ar: string;
  en: string;
};

export type PolicyScenario = {
  key: string;
  promptAr: string;
  promptEn: string;
  options: PolicyScenarioOption[];
  correctKey: string;
  explanationAr: string;
  explanationEn: string;
};

export type AuthorityRow = {
  action: { ar: string; en: string };
  // each cell is the threshold/limit per role
  staff: string;
  supervisor: string;
  manager: string;
  director: string;
  cfo: string;
  ceo: string;
};

export type Policy = {
  slug: string;
  category: "Procure-to-Pay" | "Order-to-Cash" | "Cash & Treasury" | "Governance" | "HR & Payroll" | "Period Close";
  titleAr: string;
  titleEn: string;
  purposeAr: string;
  purposeEn: string;
  scopeAr: string;
  scopeEn: string;
  steps: PolicyStep[];
  controls: PolicyControl[];
  documentsAr: string[];
  documentsEn: string[];
  pitfallsAr: string[];
  pitfallsEn: string[];
  scenarios: PolicyScenario[];
};

export const AUTHORITY_MATRIX: AuthorityRow[] = [
  {
    action: { ar: "اعتماد أمر شراء (PO)", en: "Approve Purchase Order (PO)" },
    staff: "—",
    supervisor: "≤ $1,000",
    manager: "≤ $10,000",
    director: "≤ $50,000",
    cfo: "≤ $250,000",
    ceo: "> $250,000",
  },
  {
    action: { ar: "اعتماد فاتورة مورّد للسداد", en: "Approve supplier invoice for payment" },
    staff: "—",
    supervisor: "≤ $2,000",
    manager: "≤ $25,000",
    director: "≤ $100,000",
    cfo: "≤ $500,000",
    ceo: "> $500,000",
  },
  {
    action: { ar: "صرف من العهدة النقدية (Petty Cash)", en: "Petty cash disbursement" },
    staff: "≤ $50",
    supervisor: "≤ $200",
    manager: "≤ $500",
    director: "—",
    cfo: "—",
    ceo: "—",
  },
  {
    action: { ar: "اعتماد قيد محاسبي يدوي", en: "Approve manual journal entry" },
    staff: "—",
    supervisor: "≤ $5,000",
    manager: "≤ $50,000",
    director: "≤ $250,000",
    cfo: "غير محدود / Unlimited",
    ceo: "—",
  },
  {
    action: { ar: "خصم على عميل / ملاحظة دائنة", en: "Customer discount / credit note" },
    staff: "—",
    supervisor: "≤ 2%",
    manager: "≤ 5%",
    director: "≤ 10%",
    cfo: "≤ 20%",
    ceo: "> 20%",
  },
  {
    action: { ar: "شطب دين معدوم (Bad Debt)", en: "Bad-debt write-off" },
    staff: "—",
    supervisor: "—",
    manager: "≤ $5,000",
    director: "≤ $25,000",
    cfo: "≤ $100,000",
    ceo: "> $100,000",
  },
];

export const SOD_MATRIX: Array<{
  area: { ar: string; en: string };
  rolesAr: string[];
  rolesEn: string[];
  riskAr: string;
  riskEn: string;
}> = [
  {
    area: { ar: "شراء → استلام → سداد", en: "Procure → Receive → Pay" },
    rolesAr: ["طالب الشراء", "المعتمد", "أمين المخزن", "المحاسب", "أمين الخزينة"],
    rolesEn: ["Requester", "Approver", "Warehouse keeper", "AP accountant", "Treasurer"],
    riskAr: "نفس الشخص لا يجوز أن يطلب ويعتمد ويستلم ويسدد — يفتح باب الفواتير الوهمية.",
    riskEn: "One person cannot request, approve, receive and pay — opens the door to ghost invoices.",
  },
  {
    area: { ar: "إنشاء مورّد جديد", en: "Create new vendor" },
    rolesAr: ["مسؤول البيانات الرئيسية", "المراجع المالي"],
    rolesEn: ["Master-data officer", "Finance reviewer"],
    riskAr: "إنشاء مورّد وهمي بحساب بنكي شخصي.",
    riskEn: "Phantom vendor created with a personal bank account.",
  },
  {
    area: { ar: "إصدار شيك / تحويل بنكي", en: "Issue cheque / bank transfer" },
    rolesAr: ["مُعدّ الدفعة", "مُعتمد أول", "مُعتمد ثانٍ"],
    rolesEn: ["Payment preparer", "First approver", "Second approver"],
    riskAr: "توقيع منفرد على مبالغ كبيرة = اختلاس محتمل.",
    riskEn: "Single signature on large amounts = potential fraud.",
  },
  {
    area: { ar: "تسجيل القيود ومراجعتها", en: "Posting & reviewing journal entries" },
    rolesAr: ["المُعدّ", "المراجع", "المعتمد"],
    rolesEn: ["Preparer", "Reviewer", "Approver"],
    riskAr: "قيود وهمية لتسوية فروقات أو إخفاء عجز.",
    riskEn: "Fabricated entries to mask shortages or differences.",
  },
  {
    area: { ar: "التسوية البنكية", en: "Bank reconciliation" },
    rolesAr: ["محاسب مستقل عن الخزينة"],
    rolesEn: ["Accountant independent of treasury"],
    riskAr: "نفس أمين الخزينة لا يجوز أن يُجري التسوية البنكية.",
    riskEn: "The treasurer must not perform the bank reconciliation.",
  },
];

export const POLICIES: Policy[] = [
  {
    slug: "invoice-payment",
    category: "Procure-to-Pay",
    titleAr: "سياسة صرف فواتير الموردين (Invoice → Payment)",
    titleEn: "Supplier Invoice Payment Policy",
    purposeAr:
      "ضمان أن كل مبلغ يخرج من الشركة مقابل سلعة/خدمة فعلية، موثّقة، ومعتمدة من الصلاحية المناسبة، وأن تُسجّل في الفترة الصحيحة.",
    purposeEn:
      "Ensure every cash outflow is for a real, documented good/service, approved by the right authority, and posted in the correct period.",
    scopeAr: "تنطبق على جميع موردي السلع والخدمات داخل الشركة الافتراضية.",
    scopeEn: "Applies to all goods/services vendors of the virtual company.",
    steps: [
      { no: 1, ar: "استلام الفاتورة الأصلية من المورّد وتسجيلها في سجل الوارد.", en: "Receive the original invoice and log it in the inbound register.", responsibleAr: "حسابات الدائنون (AP)", responsibleEn: "Accounts Payable (AP)" },
      { no: 2, ar: "مطابقة ثلاثية: الفاتورة × أمر الشراء (PO) × محضر الاستلام (GRN).", en: "Perform a 3-way match: Invoice × Purchase Order (PO) × Goods Receipt Note (GRN).", responsibleAr: "محاسب AP", responsibleEn: "AP accountant" },
      { no: 3, ar: "التحقق من الضريبة (VAT) ورقم التسجيل الضريبي للمورّد.", en: "Verify VAT amount and supplier's tax registration number.", responsibleAr: "محاسب AP", responsibleEn: "AP accountant" },
      { no: 4, ar: "تسجيل القيد المحاسبي: مدين مصروف/أصل، دائن موردون.", en: "Post the entry: Dr Expense/Asset, Cr Accounts Payable.", responsibleAr: "محاسب AP", responsibleEn: "AP accountant" },
      { no: 5, ar: "الحصول على اعتماد المبلغ وفق مصفوفة الصلاحيات.", en: "Obtain approval per the authority matrix.", responsibleAr: "Manager / Director / CFO", responsibleEn: "Manager / Director / CFO" },
      { no: 6, ar: "إعداد أمر الدفع (Payment Voucher) وإرفاق الفاتورة والاعتمادات.", en: "Prepare the payment voucher with the invoice and approvals attached.", responsibleAr: "أمين الخزينة", responsibleEn: "Treasurer" },
      { no: 7, ar: "توقيع مزدوج على التحويل/الشيك (مُعدّ + مُعتمد).", en: "Dual signature on the transfer/cheque (preparer + approver).", responsibleAr: "Treasurer + CFO", responsibleEn: "Treasurer + CFO" },
      { no: 8, ar: "تسجيل السداد: مدين موردون، دائن البنك.", en: "Post the payment: Dr Accounts Payable, Cr Bank.", responsibleAr: "محاسب AP", responsibleEn: "AP accountant" },
      { no: 9, ar: "ختم الفاتورة بـ \"مدفوع\" وأرشفتها مع مرفقاتها.", en: "Stamp the invoice 'PAID' and archive with all attachments.", responsibleAr: "محاسب AP", responsibleEn: "AP accountant" },
    ],
    controls: [
      { ar: "ممنوع السداد دون مطابقة ثلاثية مكتملة.", en: "No payment without a complete 3-way match." },
      { ar: "ممنوع أن يكون مُعدّ الدفعة هو نفسه المعتمد.", en: "The payment preparer cannot also be the approver." },
      { ar: "كل دفعة فوق حد CFO تتطلب توقيعًا ثانيًا.", en: "Any payment above the CFO limit requires a second signature." },
      { ar: "يُمنع الدفع نقدًا لأي فاتورة > $500.", en: "Cash payments are prohibited for any invoice > $500." },
      { ar: "تُسوّى الفواتير في فترتها (Cut-off).", en: "Invoices must be posted in their correct period (cut-off)." },
    ],
    documentsAr: ["أمر الشراء (PO)", "محضر الاستلام (GRN)", "الفاتورة الأصلية", "إشعار الاعتماد", "أمر الدفع", "إشعار البنك"],
    documentsEn: ["Purchase Order (PO)", "Goods Receipt Note (GRN)", "Original Invoice", "Approval notice", "Payment Voucher", "Bank advice"],
    pitfallsAr: [
      "السداد قبل استلام البضاعة.",
      "دفع فاتورة مكررة لنفس المورّد.",
      "اعتماد ذاتي للمدير على فاتورة تخص قسمه.",
      "تجزئة فاتورة كبيرة لتفادي حد الاعتماد (Splitting).",
    ],
    pitfallsEn: [
      "Paying before goods are received.",
      "Paying a duplicate invoice from the same vendor.",
      "Self-approval by a manager on his own department's invoice.",
      "Splitting one large invoice to dodge an approval limit.",
    ],
    scenarios: [
      {
        key: "received-invoice",
        promptAr: "وصلتك فاتورة مورّد بقيمة $8,000، ولا يوجد أمر شراء (PO) مسجّل عليها. ماذا تفعل أولًا؟",
        promptEn: "You received a $8,000 vendor invoice with no matching Purchase Order (PO). What do you do FIRST?",
        options: [
          { key: "a", ar: "أسجّل القيد فورًا وأرسلها للاعتماد.", en: "Post the entry immediately and route for approval." },
          { key: "b", ar: "أُعيدها للمورّد فورًا.", en: "Return it to the vendor immediately." },
          { key: "c", ar: "أوقف الفاتورة وأبلّغ المشتريات لإصدار PO تأكيدي أو رفض الفاتورة.", en: "Hold the invoice and notify Procurement to issue a confirming PO or reject it." },
          { key: "d", ar: "أتصل بالمدير ليعتمدها استثناءً.", en: "Call the manager to approve it as an exception." },
        ],
        correctKey: "c",
        explanationAr:
          "بدون PO تفقد المطابقة الثلاثية. الإجراء الصحيح: تعليق الفاتورة (Invoice on hold) حتى يتم تسوية الوضع. الاستثناء يحتاج موافقة مكتوبة من CFO.",
        explanationEn:
          "Without a PO you lose the 3-way match. The correct action is to put the invoice on hold until Procurement resolves it; an exception requires written CFO approval.",
      },
      {
        key: "split-invoice",
        promptAr: "مدير قسم يطلب منك تقسيم فاتورة بقيمة $15,000 إلى ثلاث فواتير $5,000 لتجنّب اعتماد الـ Director. ماذا تفعل؟",
        promptEn: "A department manager asks you to split a $15,000 invoice into three $5,000 invoices to avoid Director approval. What do you do?",
        options: [
          { key: "a", ar: "أنفّذ، فالمدير صاحب صلاحية.", en: "Comply — the manager has authority." },
          { key: "b", ar: "أرفض وأبلّغ المراجعة الداخلية؛ هذا تحايل على الصلاحيات.", en: "Refuse and escalate to Internal Audit — this is circumvention of authority." },
          { key: "c", ar: "أنفّذ مع توثيق الطلب بالبريد.", en: "Comply but document the request via email." },
          { key: "d", ar: "أقسّمها لاثنتين فقط بدل ثلاثة.", en: "Split into two instead of three." },
        ],
        correctKey: "b",
        explanationAr:
          "Splitting يعتبر تحايلًا على ضوابط الاعتماد (Override of Controls)، وهو علامة احتيال صريحة وفق COSO، ويجب التصعيد فورًا.",
        explanationEn:
          "Splitting invoices to dodge approval limits is a 'management override of controls' — a red flag for fraud per COSO. Escalate immediately.",
      },
    ],
  },
  {
    slug: "segregation-of-duties",
    category: "Governance",
    titleAr: "فصل المهام الوظيفية (Segregation of Duties — SoD)",
    titleEn: "Segregation of Duties (SoD)",
    purposeAr:
      "تقليل مخاطر الخطأ والاحتيال بضمان ألا يجمع شخص واحد بين أكثر من وظيفة متعارضة: التفويض، التنفيذ، حفظ الأصول، التسجيل، والمراجعة.",
    purposeEn:
      "Reduce error and fraud risk by ensuring no single person combines incompatible duties: Authorization, Execution, Custody, Recording, and Reconciliation.",
    scopeAr: "تنطبق على كل عملية مالية وتشغيلية في الشركة الافتراضية.",
    scopeEn: "Applies to every financial and operational process in the virtual company.",
    steps: [
      { no: 1, ar: "تفويض (Authorize) — من يوافق على العملية؟", en: "Authorize — who approves?", responsibleAr: "المدير / المعتمد", responsibleEn: "Manager / Approver" },
      { no: 2, ar: "تنفيذ (Execute) — من ينفّذها فعليًا؟", en: "Execute — who performs it?", responsibleAr: "الموظف المختص", responsibleEn: "Operational staff" },
      { no: 3, ar: "حفظ (Custody) — من يحتفظ بالأصل/النقد؟", en: "Custody — who holds the asset/cash?", responsibleAr: "أمين الخزينة / أمين المخزن", responsibleEn: "Treasurer / Warehouse keeper" },
      { no: 4, ar: "تسجيل (Record) — من يسجّل القيد محاسبيًا؟", en: "Record — who books the entry?", responsibleAr: "المحاسب", responsibleEn: "Accountant" },
      { no: 5, ar: "مراجعة وتسوية (Reconcile) — من يطابق ويراجع؟", en: "Reconcile — who matches & reviews?", responsibleAr: "مراجع مستقل", responsibleEn: "Independent reviewer" },
    ],
    controls: [
      { ar: "الأدوار الخمسة (ACRR + Reconcile) يجب أن تتوزّع على شخصين مختلفين على الأقل.", en: "The five duties (ACCRR) must be split across at least two people." },
      { ar: "كل تعارض غير قابل للفصل يجب تعويضه بـ Compensating Control (مثل مراجعة دورية مستقلة).", en: "Any unavoidable conflict must be offset by a compensating control (e.g. periodic independent review)." },
      { ar: "إنشاء المورّد ≠ اعتماد فاتورته ≠ صرف الدفعة.", en: "Vendor creation ≠ invoice approval ≠ payment release." },
      { ar: "أمين الخزينة ≠ مَن يُعدّ التسوية البنكية.", en: "The treasurer cannot perform the bank reconciliation." },
    ],
    documentsAr: ["مصفوفة SoD", "خريطة العمليات (Process Map)", "تقرير تعارض الأدوار في النظام"],
    documentsEn: ["SoD matrix", "Process map", "System role-conflict report"],
    pitfallsAr: [
      "موظف صغير يجمع بين إنشاء المورّد + اعتماد فاتورته.",
      "نفس الشخص يدخل القيد ويوافق عليه في ERP.",
      "أمين الخزينة يُجري التسوية البنكية بنفسه.",
    ],
    pitfallsEn: [
      "A junior employee both creates the vendor and approves its invoice.",
      "Same user posts and approves the entry in ERP.",
      "Treasurer performs the bank reconciliation themselves.",
    ],
    scenarios: [
      {
        key: "vendor-and-pay",
        promptAr: "نفس المحاسب لديه صلاحية إنشاء مورّد جديد + إصدار أمر الدفع له. ما تصنيف هذا الخطر؟",
        promptEn: "The same accountant can create a new vendor AND issue payment to that vendor. Risk classification?",
        options: [
          { key: "a", ar: "خطر منخفض، فهو يوفّر الوقت.", en: "Low — it saves time." },
          { key: "b", ar: "خطر تشغيلي بسيط.", en: "Minor operational risk." },
          { key: "c", ar: "تعارض حرج في SoD — احتمال موردين وهميين.", en: "Critical SoD conflict — phantom-vendor fraud risk." },
          { key: "d", ar: "لا توجد مشكلة طالما تتم مراجعة سنوية.", en: "No issue as long as there's a yearly review." },
        ],
        correctKey: "c",
        explanationAr:
          "هذا التعارض هو السبب الأول لاحتيال المورّد الوهمي (Phantom Vendor Fraud). يجب فصل صلاحية إنشاء البيانات الرئيسية تمامًا عن صلاحية الدفع.",
        explanationEn:
          "This is the #1 cause of phantom-vendor fraud. Master-data creation must be fully separated from payment authority.",
      },
    ],
  },
  {
    slug: "authority-matrix",
    category: "Governance",
    titleAr: "مصفوفة الصلاحيات (Authority Matrix / DoA)",
    titleEn: "Authority Matrix (Delegation of Authority)",
    purposeAr:
      "تحديد سقف الاعتماد المالي لكل دور وظيفي بشكل صريح لمنع تجاوز الصلاحيات وتسريع القرار.",
    purposeEn:
      "Explicitly define the financial approval ceiling for each role to prevent overruns and speed up decision-making.",
    scopeAr: "تنطبق على: أوامر الشراء، اعتماد الفواتير، صرف العهد، القيود اليدوية، الخصومات، شطب الديون.",
    scopeEn: "Covers: purchase orders, invoice approvals, petty cash, manual JEs, customer discounts, write-offs.",
    steps: [
      { no: 1, ar: "حدّد المعاملة ومبلغها.", en: "Identify the transaction and amount.", responsibleAr: "المُعدّ", responsibleEn: "Preparer" },
      { no: 2, ar: "ابحث في الصف المناسب بمصفوفة الصلاحيات.", en: "Look up the matching row in the authority matrix.", responsibleAr: "المُعدّ", responsibleEn: "Preparer" },
      { no: 3, ar: "وجّه الاعتماد لأدنى دور يغطي المبلغ.", en: "Route the approval to the lowest role that covers the amount.", responsibleAr: "النظام (Workflow)", responsibleEn: "Workflow engine" },
      { no: 4, ar: "إن تجاوز الحد، صعّد للدور الأعلى (Escalation).", en: "If above the cap, escalate to the next role.", responsibleAr: "النظام", responsibleEn: "System" },
      { no: 5, ar: "وثّق الاعتماد إلكترونيًا (timestamp + user).", en: "Capture the approval electronically (timestamp + user).", responsibleAr: "النظام", responsibleEn: "System" },
    ],
    controls: [
      { ar: "لا يُسمح بـ Self-approval إطلاقًا.", en: "Self-approval is never permitted." },
      { ar: "ممنوع Splitting لتجاوز سقف الاعتماد.", en: "No splitting to dodge the ceiling." },
      { ar: "تجديد المصفوفة سنويًا أو عند تغيّر الهيكل.", en: "Refresh the matrix yearly or on org changes." },
    ],
    documentsAr: ["وثيقة DoA المعتمدة من مجلس الإدارة", "Workflow logs"],
    documentsEn: ["DoA document approved by the Board", "Workflow logs"],
    pitfallsAr: [
      "اعتماد المدير لفاتورة قسمه (تضارب مصالح).",
      "تجزئة فاتورة أكبر من حد الاعتماد.",
      "نسيان تحديث المصفوفة بعد ترقية موظف.",
    ],
    pitfallsEn: [
      "Manager approving an invoice from his own department (conflict).",
      "Splitting an invoice above the cap.",
      "Forgetting to update the matrix after a promotion.",
    ],
    scenarios: [
      {
        key: "po-22k",
        promptAr: "أمر شراء بقيمة $22,000. من يجب أن يعتمده وفق المصفوفة؟",
        promptEn: "A $22,000 purchase order. Per the matrix, who must approve?",
        options: [
          { key: "a", ar: "Supervisor", en: "Supervisor" },
          { key: "b", ar: "Manager", en: "Manager" },
          { key: "c", ar: "Director", en: "Director" },
          { key: "d", ar: "CFO", en: "CFO" },
        ],
        correctKey: "c",
        explanationAr:
          "Manager سقفه $10,000، إذن $22,000 يصعد إلى Director (سقفه $50,000).",
        explanationEn:
          "Manager's cap is $10,000; $22,000 escalates to the Director (capped at $50,000).",
      },
    ],
  },
  {
    slug: "petty-cash",
    category: "Cash & Treasury",
    titleAr: "العهدة النقدية (Petty Cash)",
    titleEn: "Petty Cash Policy",
    purposeAr: "ضبط المصروفات الصغيرة العاجلة دون اللجوء للبنك في كل مرة.",
    purposeEn: "Control small, urgent expenses without going to the bank each time.",
    scopeAr: "السقف الإجمالي $1,000 / فرع. أي مصروف > $50 يحتاج اعتمادًا مسبقًا.",
    scopeEn: "Ceiling $1,000 per branch. Any expense > $50 needs pre-approval.",
    steps: [
      { no: 1, ar: "طلب الصرف موقّعًا مع إيصال الجهة.", en: "Disbursement request signed, with the vendor receipt.", responsibleAr: "الطالب", responsibleEn: "Requester" },
      { no: 2, ar: "صرف من أمين العهدة بحدود صلاحيته.", en: "Cashier pays within his cap.", responsibleAr: "أمين العهدة", responsibleEn: "Cashier" },
      { no: 3, ar: "تسجيل القيد عند التعويض (Replenishment): مدين مصروفات، دائن البنك.", en: "Post entry on replenishment: Dr Expenses, Cr Bank.", responsibleAr: "محاسب", responsibleEn: "Accountant" },
      { no: 4, ar: "جرد مفاجئ شهري بواسطة مراجع مستقل.", en: "Monthly surprise count by an independent reviewer.", responsibleAr: "Internal Audit", responsibleEn: "Internal Audit" },
    ],
    controls: [
      { ar: "ممنوع استخدام العهدة كقرض شخصي.", en: "Petty cash cannot be used as a personal loan." },
      { ar: "كل عملية بإيصال أصلي.", en: "Every transaction needs an original receipt." },
      { ar: "إعادة التعبئة فقط مقابل مستندات معتمدة.", en: "Replenishment only against approved documents." },
    ],
    documentsAr: ["طلب صرف", "إيصال المورّد", "كشف العهدة", "محضر الجرد المفاجئ"],
    documentsEn: ["Disbursement request", "Vendor receipt", "Petty-cash log", "Surprise-count minutes"],
    pitfallsAr: ["عجز نقدي مستمر دون توثيق.", "إيصالات بأسماء غير المورّد."],
    pitfallsEn: ["Recurring cash shortage with no documentation.", "Receipts in names other than the vendor."],
    scenarios: [
      {
        key: "loan-from-pc",
        promptAr: "زميل يطلب 'سلفة' $100 من العهدة حتى نهاية الشهر. ماذا تفعل كأمين عهدة؟",
        promptEn: "A colleague asks for a $100 'loan' from petty cash until month-end. As cashier, what do you do?",
        options: [
          { key: "a", ar: "أصرفها وأكتب ورقة جانبية.", en: "Pay and write an IOU." },
          { key: "b", ar: "أرفض — العهدة ليست لقروض شخصية.", en: "Refuse — petty cash isn't for personal loans." },
          { key: "c", ar: "أصرف نصف المبلغ فقط.", en: "Pay only half." },
          { key: "d", ar: "أصرف بعد إذن المدير شفهيًا.", en: "Pay after a verbal manager OK." },
        ],
        correctKey: "b",
        explanationAr:
          "العهدة محصورة في مصروفات تشغيلية صغيرة بمستندات. أي قرض شخصي = اختلاس بحت.",
        explanationEn:
          "Petty cash is strictly for documented small operating expenses. Any personal loan = misappropriation.",
      },
    ],
  },
  {
    slug: "month-end-close",
    category: "Period Close",
    titleAr: "إقفال الفترة المحاسبية (Month-End Close)",
    titleEn: "Month-End Close Policy",
    purposeAr: "إصدار قوائم مالية دقيقة في الوقت المتفق عليه (Close + N أيام).",
    purposeEn: "Issue accurate financial statements within the agreed close window (Close + N days).",
    scopeAr: "يغطّي كل دفاتر الأستاذ المساعدة (AP, AR, Inventory, Fixed Assets, Payroll).",
    scopeEn: "Covers every subledger (AP, AR, Inventory, Fixed Assets, Payroll).",
    steps: [
      { no: 1, ar: "إيقاف المعاملات في تاريخ الإقفال (Cut-off).", en: "Cut-off: stop posting at the closing date.", responsibleAr: "محاسبون", responsibleEn: "Accountants" },
      { no: 2, ar: "تسوية حسابات البنوك، الموردين، العملاء.", en: "Reconcile bank, AP, AR.", responsibleAr: "محاسبون", responsibleEn: "Accountants" },
      { no: 3, ar: "تسجيل المخصصات والاستحقاقات (Accruals).", en: "Book accruals and provisions.", responsibleAr: "Controller", responsibleEn: "Controller" },
      { no: 4, ar: "تسجيل الإهلاك والإطفاء.", en: "Record depreciation & amortization.", responsibleAr: "محاسب الأصول", responsibleEn: "Fixed-asset accountant" },
      { no: 5, ar: "إغلاق الفترة في النظام ومنع التعديل.", en: "Close the period in the system and lock posting.", responsibleAr: "Controller", responsibleEn: "Controller" },
      { no: 6, ar: "إصدار القوائم المالية ومناقشتها مع CFO.", en: "Issue the financials and review with CFO.", responsibleAr: "CFO", responsibleEn: "CFO" },
    ],
    controls: [
      { ar: "Checklist إقفال موحّدة لكل وحدة.", en: "Standard close checklist per unit." },
      { ar: "كل قيد إقفال يحتاج Preparer + Reviewer.", en: "Every closing entry needs a preparer + reviewer." },
      { ar: "تجميد الفترة بعد المراجعة.", en: "Freeze the period after review." },
    ],
    documentsAr: ["Close calendar", "Reconciliations", "Accrual workings", "Trial balance"],
    documentsEn: ["Close calendar", "Reconciliations", "Accrual workings", "Trial balance"],
    pitfallsAr: [
      "فاتورة شهر ديسمبر تُسجّل في يناير (خطأ cut-off).",
      "نسيان قيد الإهلاك.",
      "إعادة فتح الفترة دون اعتماد CFO.",
    ],
    pitfallsEn: [
      "December invoice posted in January (cut-off error).",
      "Missing depreciation entry.",
      "Re-opening the period without CFO approval.",
    ],
    scenarios: [
      {
        key: "cutoff-invoice",
        promptAr: "في 2 يناير، وصلتك فاتورة كهرباء عن استهلاك ديسمبر. كيف تعالجها؟",
        promptEn: "On Jan 2 you receive a December-consumption electricity invoice. How do you handle it?",
        options: [
          { key: "a", ar: "أسجّلها كمصروف يناير (تاريخ الفاتورة).", en: "Book as January expense (invoice date)." },
          { key: "b", ar: "أعكس قيد الاستحقاق المسجّل في ديسمبر وأسجّل الفاتورة الفعلية.", en: "Reverse the December accrual and post the actual invoice." },
          { key: "c", ar: "أتجاهلها لأن ديسمبر أُقفل.", en: "Ignore it — December is closed." },
          { key: "d", ar: "أرسلها للمراجع الخارجي.", en: "Send it to the external auditor." },
        ],
        correctKey: "b",
        explanationAr:
          "مبدأ الاستحقاق (Accrual): المصروف يخص الفترة التي وقع فيها الاستهلاك. يُسجّل Accrual في ديسمبر ثم يُعكس عند ورود الفاتورة في يناير.",
        explanationEn:
          "Accrual principle: the expense belongs to the period of consumption. Accrue in December and reverse when the invoice arrives in January.",
      },
    ],
  },
];

export function getPolicyBySlug(slug: string): Policy | undefined {
  return POLICIES.find((p) => p.slug === slug);
}
