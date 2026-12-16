/**
 * Public knowledge library — indexable, bilingual practical guides.
 * Content is derived from the platform's own training material (IFRS/IPSAS
 * academies, ERP simulators, CoA templates). No invented statistics, ratings
 * or testimonials.
 */

export type Block =
  | { h: string; p: string[] }
  | { h: string; list: string[] }
  | { h: string; table: { head: string[]; rows: string[][] } };

export type Faq = { q: string; a: string };

export type LibraryArticle = {
  slug: string;
  updated: string;
  category: { ar: string; en: string };
  title: { ar: string; en: string };
  description: { ar: string; en: string };
  intro: { ar: string; en: string };
  blocks: { ar: Block[]; en: Block[] };
  faq: { ar: Faq[]; en: Faq[] };
  cta: { to: "/assessment" | "/academies" | "/simulation" | "/coa-templates"; ar: string; en: string };
  related: string[];
  /** Dedicated hands-on drill at /practice/$slug, overrides cta.to. */
  practice?: "bank-reconciliation" | "month-end-close" | "procure-to-pay";
};

export const LIBRARY: LibraryArticle[] = [
  {
    slug: "accounting-interview-questions",
    updated: "2026-09-09",
    category: { ar: "التوظيف", en: "Careers" },
    title: {
      ar: "أسئلة مقابلات المحاسبة مع نماذج إجابات عملية",
      en: "Accounting Interview Questions with Practical Model Answers",
    },
    description: {
      ar: "أكثر أسئلة مقابلات المحاسبة تكرارًا مع نماذج إجابات مبنية على قيود ومواقف عمل حقيقية، بالعربية والإنجليزية.",
      en: "The most common accounting interview questions with model answers built on real journal entries and workplace situations.",
    },
    intro: {
      ar: "المقابلة المحاسبية لا تختبر الحفظ، بل تختبر قدرتك على تحويل حدث مالي إلى قيد صحيح وشرحه ببساطة. فيما يلي الأسئلة المتكررة مع طريقة الإجابة التي يتوقعها مدير الحسابات.",
      en: "An accounting interview rarely tests memorisation. It tests whether you can turn a business event into a correct journal entry and explain it simply. Below are the recurring questions and the way a finance manager expects them answered.",
    },
    blocks: {
      ar: [
        {
          h: "١. أسئلة الأساسيات",
          list: [
            "ما الفرق بين الأساس النقدي وأساس الاستحقاق؟ الإجابة القوية تربط التوقيت بالاعتراف: الإيراد يُعترف به عند تحقق الأداء وليس عند التحصيل.",
            "اشرح المعادلة المحاسبية. الأصول = الالتزامات + حقوق الملكية، وكل قيد يحافظ على توازنها.",
            "ما الفرق بين المصروف والأصل؟ المصروف يستنفد في الفترة، والأصل يولّد منافع اقتصادية مستقبلية.",
            "ما هي القوائم المالية الأربع وكيف تترابط؟ صافي الربح ينتقل للأرباح المحتجزة، والنقدية تربط قائمة التدفقات بالمركز المالي.",
          ],
        },
        {
          h: "٢. أسئلة القيود (اطلب ورقة واكتب القيد)",
          table: {
            head: ["الموقف", "مدين", "دائن"],
            rows: [
              ["شراء بضاعة بالأجل 10,000", "المخزون 10,000", "الموردون 10,000"],
              ["تسجيل مصروف مستحق 2,000", "المصروف 2,000", "مصروفات مستحقة 2,000"],
              ["إهلاك سنوي 5,000", "مصروف الإهلاك 5,000", "مجمع الإهلاك 5,000"],
              ["تحصيل من عميل 7,000", "النقدية 7,000", "العملاء 7,000"],
            ],
          },
        },
        {
          h: "٣. أسئلة المعايير الدولية",
          list: [
            "كيف تعالج عقد إيجار وفق IFRS 16؟ اعتراف بحق الاستخدام والتزام الإيجار بالقيمة الحالية للدفعات.",
            "ما خطوات الاعتراف بالإيراد الخمس في IFRS 15؟ العقد، التزامات الأداء، سعر المعاملة، التوزيع، الاعتراف عند الوفاء.",
            "ما نموذج الخسائر الائتمانية المتوقعة في IFRS 9؟ مخصص استباقي بدل انتظار وقوع التعثر.",
            "متى تستخدم IPSAS بدل IFRS؟ في القطاع الحكومي والوحدات العامة غير الهادفة للربح.",
          ],
        },
        {
          h: "٤. أسئلة أنظمة ERP",
          list: [
            "هل عملت على SAP أو Oracle أو Dynamics؟ اذكر الشاشة والدورة: أمر شراء ← استلام ← فاتورة مورد ← سداد.",
            "ما هي المطابقة الثلاثية؟ مطابقة أمر الشراء مع محضر الاستلام مع فاتورة المورد قبل السداد.",
            "كيف تقفل الشهر؟ التسويات، الاستحقاقات، الإهلاك، المطابقة البنكية، ثم ميزان المراجعة.",
          ],
        },
        {
          h: "٥. الأسئلة السلوكية",
          p: [
            "استخدم صيغة الموقف ← المهمة ← الإجراء ← النتيجة. مثال: «اكتشفت فرقًا في المطابقة البنكية قدره مبلغ معين، تتبعت الشيكات المعلقة، صححت القيد، وأقفلت الشهر في موعده».",
            "إذا لم تكن لديك خبرة عمل بعد، استخدم خبرة محاكاة موثقة: دورة عمل كاملة نفّذتها داخل بيئة شركة افتراضية أقوى بكثير من إجابة نظرية.",
          ],
        },
      ],
      en: [
        {
          h: "1. Fundamentals",
          list: [
            "Cash basis vs accrual basis — a strong answer ties timing to recognition: revenue is recognised when performance occurs, not when cash arrives.",
            "Explain the accounting equation. Assets = Liabilities + Equity, and every entry keeps it balanced.",
            "Expense vs asset — an expense is consumed in the period; an asset generates future economic benefits.",
            "Name the four financial statements and how they link. Net profit flows to retained earnings; cash links the cash flow statement to the balance sheet.",
          ],
        },
        {
          h: "2. Journal entry questions (ask for paper and write it)",
          table: {
            head: ["Situation", "Debit", "Credit"],
            rows: [
              ["Credit purchase of inventory 10,000", "Inventory 10,000", "Accounts payable 10,000"],
              ["Accrued expense 2,000", "Expense 2,000", "Accrued liabilities 2,000"],
              ["Annual depreciation 5,000", "Depreciation expense 5,000", "Accumulated depreciation 5,000"],
              ["Cash collected from customer 7,000", "Cash 7,000", "Accounts receivable 7,000"],
            ],
          },
        },
        {
          h: "3. Standards questions",
          list: [
            "How do you account for a lease under IFRS 16? Recognise a right-of-use asset and a lease liability at the present value of payments.",
            "What are the five revenue steps in IFRS 15? Contract, performance obligations, transaction price, allocation, recognition on satisfaction.",
            "What is the expected credit loss model in IFRS 9? A forward-looking allowance instead of waiting for default.",
            "When does IPSAS apply instead of IFRS? In the public sector and government entities.",
          ],
        },
        {
          h: "4. ERP questions",
          list: [
            "Have you used SAP, Oracle or Dynamics? Name the screen and the cycle: purchase order → goods receipt → vendor invoice → payment.",
            "What is three-way matching? Matching the PO, the goods receipt and the vendor invoice before payment.",
            "How do you close a month? Adjustments, accruals, depreciation, bank reconciliation, then the trial balance.",
          ],
        },
        {
          h: "5. Behavioural questions",
          p: [
            "Use Situation → Task → Action → Result. Example: 'I found a bank reconciliation difference, traced it to outstanding cheques, corrected the entry and closed on time.'",
            "With no work history yet, use documented simulation experience: a full cycle you completed inside a virtual company answers far better than theory.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        {
          q: "كيف أجيب عن سؤال الخبرة وأنا حديث التخرج؟",
          a: "اعرض دورة عمل كاملة نفّذتها عمليًا — مثل دورة المشتريات أو الإقفال الشهري — داخل بيئة محاكاة، واذكر القيود التي سجلتها والتقرير الذي أخرجته.",
        },
        {
          q: "ما أهم مهارة تقنية يسأل عنها المُحاور؟",
          a: "الإكسل ونظام ERP. القدرة على التنقل بين شاشات أمر الشراء وفاتورة المورد وميزان المراجعة تفصل المرشحين بسرعة.",
        },
      ],
      en: [
        {
          q: "How do I answer the experience question as a fresh graduate?",
          a: "Present a full cycle you actually executed — purchasing or month-end close — inside a simulation, and name the entries you posted and the report you produced.",
        },
        {
          q: "Which technical skill matters most in the interview?",
          a: "Excel and an ERP. Being able to move between purchase order, vendor invoice and trial balance screens separates candidates quickly.",
        },
      ],
    },
    cta: { to: "/assessment", ar: "ابدأ تقييم المهارات المجاني", en: "Start the free skills assessment" },
    related: ["ifrs-16-lease-accounting-example", "sap-fico-for-accountants"],
  },

  {
    slug: "chart-of-accounts-template",
    updated: "2026-09-09",
    category: { ar: "أدوات", en: "Tools" },
    title: {
      ar: "قالب دليل الحسابات حسب القطاع: كيف تبنيه بشكل صحيح",
      en: "Chart of Accounts Template by Industry: How to Build It Properly",
    },
    description: {
      ar: "هيكل ترقيم دليل الحسابات، الفروق بين القطاعات (مقاولات، تجزئة، خدمات، حكومي)، وقوالب جاهزة قابلة للتطبيق مباشرة.",
      en: "Account numbering structure, differences across industries (construction, retail, services, government) and ready templates you can apply directly.",
    },
    intro: {
      ar: "دليل الحسابات هو العمود الفقري لأي نظام محاسبي. تصميم سيئ اليوم يعني تقارير غير قابلة للقراءة بعد سنة. القاعدة: رقّم بالمستويات، اربط كل حساب بقائمة مالية، وأضف أبعادًا (مركز تكلفة/مشروع) بدل تفريخ حسابات.",
      en: "The chart of accounts is the backbone of any accounting system. A poor design today means unreadable reports a year later. The rule: number by levels, map every account to a financial statement, and add dimensions (cost centre, project) instead of multiplying accounts.",
    },
    blocks: {
      ar: [
        {
          h: "هيكل الترقيم القياسي",
          table: {
            head: ["النطاق", "التصنيف", "أمثلة"],
            rows: [
              ["1xxxxx", "الأصول", "النقدية، العملاء، المخزون، الأصول الثابتة"],
              ["2xxxxx", "الالتزامات", "الموردون، القروض، الضرائب المستحقة"],
              ["3xxxxx", "حقوق الملكية", "رأس المال، الأرباح المحتجزة"],
              ["4xxxxx", "الإيرادات", "مبيعات، إيرادات خدمات"],
              ["5xxxxx", "تكلفة المبيعات", "مواد، أجور مباشرة"],
              ["6xxxxx", "المصروفات التشغيلية", "رواتب، إيجار، إهلاك"],
            ],
          },
        },
        {
          h: "قواعد تصميم لا تتجاوزها",
          list: [
            "لا تنشئ حسابًا لكل عميل أو مورد — استخدم دفتر الأستاذ المساعد.",
            "استخدم أبعادًا (مركز تكلفة، مشروع، فرع) بدل حسابات مكررة لكل موقع.",
            "اترك فجوات في الترقيم (10 أو 100) لإضافات مستقبلية.",
            "اربط كل حساب بسطر في القائمة المالية منذ اليوم الأول.",
            "وحّد الدليل بين الشركات في المجموعة لتسهيل التوحيد.",
          ],
        },
        {
          h: "الاختلافات حسب القطاع",
          table: {
            head: ["القطاع", "حسابات خاصة"],
            rows: [
              ["المقاولات", "أعمال تحت التنفيذ، مستخلصات، محتجزات ضمان، تكاليف عقود"],
              ["التجزئة", "مخزون بالفروع، هالك ومردودات، خصومات موردين"],
              ["الخدمات", "إيراد غير مفوتر، أعمال قيد التنفيذ، تكلفة ساعات مهنية"],
              ["الحكومي (IPSAS)", "اعتمادات، ارتباطات، تحويلات، إيرادات غير تبادلية"],
              ["التصنيع", "مواد خام، إنتاج تحت التشغيل، تام الصنع، انحرافات التكلفة"],
            ],
          },
        },
        {
          h: "خطوات التطبيق العملي",
          p: [
            "ابدأ من قالب القطاع، احذف ما لا تحتاجه، ثم أضف الحسابات الخاصة بنشاطك فقط. اختبر الدليل بتسجيل عشرة قيود نموذجية من واقع نشاطك واستخرج ميزان مراجعة؛ إذا لم تستطع قراءة النتيجة بسهولة فالتصميم يحتاج تبسيطًا.",
            "داخل المنصة تجد قوالب دليل حسابات جاهزة لكل قطاع مع قوالب قيود مرتبطة بها ويمكن ترحيلها مباشرة داخل بيئة المحاكاة.",
          ],
        },
      ],
      en: [
        {
          h: "Standard numbering structure",
          table: {
            head: ["Range", "Class", "Examples"],
            rows: [
              ["1xxxxx", "Assets", "Cash, receivables, inventory, fixed assets"],
              ["2xxxxx", "Liabilities", "Payables, loans, accrued taxes"],
              ["3xxxxx", "Equity", "Capital, retained earnings"],
              ["4xxxxx", "Revenue", "Sales, service income"],
              ["5xxxxx", "Cost of sales", "Materials, direct labour"],
              ["6xxxxx", "Operating expenses", "Payroll, rent, depreciation"],
            ],
          },
        },
        {
          h: "Design rules not to break",
          list: [
            "Never create an account per customer or vendor — use the subsidiary ledger.",
            "Use dimensions (cost centre, project, branch) instead of duplicating accounts per location.",
            "Leave numbering gaps (10 or 100) for future additions.",
            "Map every account to a financial statement line from day one.",
            "Standardise the chart across group companies so consolidation stays simple.",
          ],
        },
        {
          h: "Industry differences",
          table: {
            head: ["Industry", "Specific accounts"],
            rows: [
              ["Construction", "Work in progress, progress billings, retentions, contract costs"],
              ["Retail", "Branch inventory, shrinkage and returns, vendor rebates"],
              ["Services", "Unbilled revenue, WIP, professional hours cost"],
              ["Government (IPSAS)", "Appropriations, commitments, transfers, non-exchange revenue"],
              ["Manufacturing", "Raw materials, WIP, finished goods, cost variances"],
            ],
          },
        },
        {
          h: "Practical rollout",
          p: [
            "Start from the industry template, delete what you do not need, then add only the accounts your activity requires. Test it by posting ten typical entries and pulling a trial balance; if the result is hard to read, simplify the design.",
            "The platform ships ready charts of accounts per industry with linked journal templates you can post inside the simulation environment.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "كم مستوى يجب أن يحتوي دليل الحسابات؟", a: "ثلاثة إلى أربعة مستويات كافية للغالبية: تصنيف رئيسي، مجموعة، حساب، حساب فرعي." },
        { q: "هل أغيّر الدليل بعد التشغيل؟", a: "يمكن الإضافة دائمًا، لكن إعادة الترقيم بعد التشغيل مكلفة — لذلك خطط الفجوات مسبقًا." },
      ],
      en: [
        { q: "How many levels should a chart of accounts have?", a: "Three to four levels are enough for most entities: class, group, account, sub-account." },
        { q: "Can I change the chart after go-live?", a: "Adding is always possible, but renumbering after go-live is expensive — plan the gaps up front." },
      ],
    },
    cta: { to: "/coa-templates", ar: "استعرض قوالب دليل الحسابات", en: "Browse the chart of accounts templates" },
    related: ["ipsas-government-accounting-guide", "sap-fico-for-accountants"],
  },

  {
    slug: "ifrs-16-lease-accounting-example",
    updated: "2026-09-09",
    category: { ar: "IFRS", en: "IFRS" },
    title: {
      ar: "IFRS 16 عقود الإيجار: مثال عملي بالقيود خطوة بخطوة",
      en: "IFRS 16 Lease Accounting: A Step-by-Step Worked Example",
    },
    description: {
      ar: "شرح مبسط لمعيار IFRS 16 مع مثال رقمي كامل: قياس الالتزام، حق الاستخدام، جدول الإطفاء، والقيود المحاسبية.",
      en: "A plain explanation of IFRS 16 with a full numeric example: liability measurement, right-of-use asset, amortisation schedule and journal entries.",
    },
    intro: {
      ar: "ألغى IFRS 16 التفرقة لدى المستأجر بين الإيجار التشغيلي والتمويلي: كل عقد إيجار يظهر في الميزانية كأصل حق استخدام مقابل التزام إيجار، مع استثناءات قصيرة الأجل ومنخفضة القيمة.",
      en: "IFRS 16 removed the lessee distinction between operating and finance leases: every lease appears on the balance sheet as a right-of-use asset against a lease liability, with short-term and low-value exemptions.",
    },
    blocks: {
      ar: [
        {
          h: "معطيات المثال",
          list: [
            "عقد إيجار مكتب لمدة 3 سنوات.",
            "دفعة سنوية 100,000 تُسدد في نهاية كل سنة.",
            "معدل الاقتراض الإضافي 10%.",
            "لا توجد تكاليف مباشرة أولية ولا حوافز إيجار.",
          ],
        },
        {
          h: "الخطوة 1: قياس التزام الإيجار",
          p: [
            "القيمة الحالية للدفعات = 100,000 × (0.9091 + 0.8264 + 0.7513) = 248,680 تقريبًا.",
            "أصل حق الاستخدام يساوي الالتزام هنا لعدم وجود تكاليف أو حوافز إضافية.",
          ],
        },
        {
          h: "الخطوة 2: قيد الإثبات الأولي",
          table: {
            head: ["الحساب", "مدين", "دائن"],
            rows: [
              ["أصل حق الاستخدام", "248,680", "—"],
              ["التزام الإيجار", "—", "248,680"],
            ],
          },
        },
        {
          h: "الخطوة 3: جدول الالتزام",
          table: {
            head: ["السنة", "رصيد أول المدة", "فائدة 10%", "الدفعة", "رصيد آخر المدة"],
            rows: [
              ["1", "248,680", "24,868", "100,000", "173,548"],
              ["2", "173,548", "17,355", "100,000", "90,903"],
              ["3", "90,903", "9,097", "100,000", "0"],
            ],
          },
        },
        {
          h: "الخطوة 4: قيود السنة الأولى",
          table: {
            head: ["الحساب", "مدين", "دائن"],
            rows: [
              ["مصروف إهلاك حق الاستخدام (248,680 ÷ 3)", "82,893", "—"],
              ["مجمع إهلاك حق الاستخدام", "—", "82,893"],
              ["مصروف فوائد", "24,868", "—"],
              ["التزام الإيجار (الجزء الأصلي من الدفعة)", "75,132", "—"],
              ["النقدية (الدفعة السنوية)", "—", "100,000"],
            ],
          },
        },
        {
          h: "الاستثناءات والأثر على المؤشرات",
          list: [
            "يجوز الإعفاء لعقود ≤ 12 شهرًا أو منخفضة القيمة، وتُحمّل كمصروف بالقسط الثابت.",
            "المصروف يصبح متناقصًا (فائدة + إهلاك) بدل مصروف إيجار ثابت.",
            "ترتفع الأصول والالتزامات، وتتأثر نسب المديونية، ويتحسن EBITDA لأن المصروف انتقل إلى الإهلاك والفوائد.",
          ],
        },
      ],
      en: [
        {
          h: "Example data",
          list: [
            "Office lease for 3 years.",
            "Annual payment of 100,000 at each year end.",
            "Incremental borrowing rate 10%.",
            "No initial direct costs and no lease incentives.",
          ],
        },
        {
          h: "Step 1: measure the lease liability",
          p: [
            "Present value = 100,000 × (0.9091 + 0.8264 + 0.7513) ≈ 248,680.",
            "The right-of-use asset equals the liability here, as there are no additional costs or incentives.",
          ],
        },
        {
          h: "Step 2: initial recognition entry",
          table: {
            head: ["Account", "Debit", "Credit"],
            rows: [
              ["Right-of-use asset", "248,680", "—"],
              ["Lease liability", "—", "248,680"],
            ],
          },
        },
        {
          h: "Step 3: liability schedule",
          table: {
            head: ["Year", "Opening", "Interest 10%", "Payment", "Closing"],
            rows: [
              ["1", "248,680", "24,868", "100,000", "173,548"],
              ["2", "173,548", "17,355", "100,000", "90,903"],
              ["3", "90,903", "9,097", "100,000", "0"],
            ],
          },
        },
        {
          h: "Step 4: year 1 entries",
          table: {
            head: ["Account", "Debit", "Credit"],
            rows: [
              ["Depreciation of ROU asset (248,680 ÷ 3)", "82,893", "—"],
              ["Accumulated depreciation — ROU", "—", "82,893"],
              ["Interest expense", "24,868", "—"],
              ["Lease liability (principal portion of the payment)", "75,132", "—"],
              ["Cash (annual payment)", "—", "100,000"],
            ],
          },
        },
        {
          h: "Exemptions and impact on ratios",
          list: [
            "Leases ≤ 12 months or of low value may be expensed straight-line.",
            "Total expense becomes front-loaded (interest + depreciation) instead of flat rent.",
            "Assets and liabilities rise, gearing ratios change, and EBITDA improves because the cost moved to depreciation and interest.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "ما معدل الخصم المستخدم؟", a: "سعر الفائدة الضمني في العقد إن أمكن تحديده، وإلا معدل الاقتراض الإضافي للمستأجر." },
        { q: "هل تغيّر معالجة المؤجر؟", a: "لا، المؤجر ما زال يصنف العقد إلى تمويلي أو تشغيلي." },
      ],
      en: [
        { q: "Which discount rate is used?", a: "The rate implicit in the lease if determinable, otherwise the lessee's incremental borrowing rate." },
        { q: "Did lessor accounting change?", a: "No, lessors still classify leases as finance or operating." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IFRS", en: "Enter the IFRS academy" },
    related: ["ifrs-15-revenue-recognition-example", "accounting-interview-questions"],
  },

  {
    slug: "ifrs-15-revenue-recognition-example",
    updated: "2026-09-09",
    category: { ar: "IFRS", en: "IFRS" },
    title: {
      ar: "IFRS 15 الاعتراف بالإيراد: الخطوات الخمس بمثال عملي",
      en: "IFRS 15 Revenue Recognition: The Five Steps with a Worked Example",
    },
    description: {
      ar: "شرح خطوات IFRS 15 الخمس مع مثال حزمة برمجيات وخدمات وتوزيع سعر المعاملة والقيود المحاسبية.",
      en: "The five IFRS 15 steps explained with a software-plus-service bundle example, transaction price allocation and journal entries.",
    },
    intro: {
      ar: "الفكرة الجوهرية في IFRS 15: الإيراد يُعترف به عند نقل السيطرة على السلعة أو الخدمة للعميل، بالمبلغ الذي تتوقع المنشأة استحقاقه.",
      en: "The core of IFRS 15: revenue is recognised when control of a good or service transfers to the customer, at the amount the entity expects to be entitled to.",
    },
    blocks: {
      ar: [
        {
          h: "الخطوات الخمس",
          list: [
            "1) تحديد العقد مع العميل.",
            "2) تحديد التزامات الأداء المنفصلة داخل العقد.",
            "3) تحديد سعر المعاملة (مع المقابل المتغير والخصومات).",
            "4) توزيع السعر على الالتزامات بنسبة أسعار البيع المستقلة.",
            "5) الاعتراف بالإيراد عند الوفاء بكل التزام.",
          ],
        },
        {
          h: "مثال: عقد بقيمة 120,000",
          p: [
            "عقد يشمل ترخيص برنامج (سعر بيع مستقل 100,000) ودعمًا فنيًا لسنة (سعر بيع مستقل 50,000)، بإجمالي مستقل 150,000 وسعر عقد 120,000.",
            "التوزيع: الترخيص = 120,000 × (100/150) = 80,000، والدعم = 120,000 × (50/150) = 40,000.",
          ],
        },
        {
          h: "توقيت الاعتراف",
          table: {
            head: ["التزام الأداء", "المبلغ", "التوقيت"],
            rows: [
              ["ترخيص البرنامج", "80,000", "عند نقطة زمنية (تسليم الترخيص)"],
              ["الدعم الفني", "40,000", "على مدار الزمن (3,333 شهريًا)"],
            ],
          },
        },
        {
          h: "القيود",
          table: {
            head: ["الحساب", "مدين", "دائن"],
            rows: [
              ["العملاء", "120,000", "—"],
              ["إيراد التراخيص", "—", "80,000"],
              ["إيراد مؤجل — دعم", "—", "40,000"],
              ["إيراد مؤجل — دعم (شهريًا)", "3,333", "—"],
              ["إيراد الدعم الفني (شهريًا)", "—", "3,333"],
            ],
          },
        },
        {
          h: "أخطاء شائعة",
          list: [
            "الاعتراف بكامل قيمة العقد عند التوقيع رغم وجود خدمات مستمرة.",
            "تجاهل المقابل المتغير مثل حوافز الأداء أو غرامات التأخير.",
            "عدم فصل الالتزامات المتمايزة داخل حزمة واحدة.",
            "إهمال تكاليف الحصول على العقد التي يجب رسملتها وإطفاؤها.",
          ],
        },
      ],
      en: [
        {
          h: "The five steps",
          list: [
            "1) Identify the contract with the customer.",
            "2) Identify the distinct performance obligations.",
            "3) Determine the transaction price (including variable consideration and discounts).",
            "4) Allocate the price to obligations on relative standalone selling prices.",
            "5) Recognise revenue as each obligation is satisfied.",
          ],
        },
        {
          h: "Example: a 120,000 contract",
          p: [
            "The contract bundles a software licence (standalone price 100,000) and one year of support (standalone price 50,000): 150,000 standalone versus a 120,000 contract price.",
            "Allocation: licence = 120,000 × (100/150) = 80,000; support = 120,000 × (50/150) = 40,000.",
          ],
        },
        {
          h: "Timing of recognition",
          table: {
            head: ["Performance obligation", "Amount", "Timing"],
            rows: [
              ["Software licence", "80,000", "Point in time (licence delivered)"],
              ["Technical support", "40,000", "Over time (3,333 per month)"],
            ],
          },
        },
        {
          h: "Journal entries",
          table: {
            head: ["Account", "Debit", "Credit"],
            rows: [
              ["Accounts receivable", "120,000", "—"],
              ["Licence revenue", "—", "80,000"],
              ["Deferred revenue — support", "—", "40,000"],
              ["Deferred revenue — support (monthly)", "3,333", "—"],
              ["Support revenue (monthly)", "—", "3,333"],
            ],
          },
        },
        {
          h: "Common mistakes",
          list: [
            "Recognising the whole contract at signature while services are still to be delivered.",
            "Ignoring variable consideration such as performance bonuses or late penalties.",
            "Failing to separate distinct obligations inside one bundle.",
            "Overlooking contract acquisition costs that must be capitalised and amortised.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "متى يكون الاعتراف على مدار الزمن؟", a: "عندما يستهلك العميل المنفعة أثناء الأداء، أو ينشأ أصل تحت سيطرته، أو لا يوجد استخدام بديل مع حق في السداد." },
        { q: "كيف أقيس التقدم؟", a: "بطريقة المخرجات (وحدات مسلّمة) أو المدخلات (تكاليف متكبدة إلى إجمالي التكاليف المتوقعة)." },
      ],
      en: [
        { q: "When is revenue recognised over time?", a: "When the customer consumes the benefit as you perform, an asset under their control is created, or there is no alternative use plus a right to payment." },
        { q: "How is progress measured?", a: "By output methods (units delivered) or input methods (costs incurred over total expected costs)." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IFRS", en: "Enter the IFRS academy" },
    related: ["ifrs-16-lease-accounting-example", "accounting-interview-questions"],
  },

  {
    slug: "sap-fico-for-accountants",
    updated: "2026-09-09",
    category: { ar: "أنظمة ERP", en: "ERP" },
    title: {
      ar: "مقدمة عملية إلى SAP FICO للمحاسبين",
      en: "A Practical Introduction to SAP FICO for Accountants",
    },
    description: {
      ar: "شرح مكونات SAP FICO وأهم الشاشات (FB50، FB60، ME21N، F-28) ودورة المشتريات والإقفال الشهري بلغة المحاسب.",
      en: "SAP FICO components, the key transaction screens (FB50, FB60, ME21N, F-28), the purchase cycle and month-end close, explained in accountant language.",
    },
    intro: {
      ar: "SAP FICO يجمع المحاسبة المالية (FI) ومحاسبة التكاليف (CO). المحاسب لا يحتاج إلى معرفة تقنية، بل إلى فهم الشاشات التي ينفذ عليها عمله اليومي وكيف ينعكس كل إجراء على دفتر الأستاذ.",
      en: "SAP FICO combines Financial Accounting (FI) and Controlling (CO). An accountant does not need technical knowledge — only the screens used for daily work and how each action hits the general ledger.",
    },
    blocks: {
      ar: [
        {
          h: "المكونات الأساسية",
          table: {
            head: ["المكوّن", "الوظيفة"],
            rows: [
              ["FI-GL", "دفتر الأستاذ العام والقيود والتقارير المالية"],
              ["FI-AP", "الموردون والفواتير والسداد"],
              ["FI-AR", "العملاء والفوترة والتحصيل"],
              ["FI-AA", "الأصول الثابتة والإهلاك"],
              ["CO-CCA", "مراكز التكلفة وتحليل الانحرافات"],
            ],
          },
        },
        {
          h: "الشاشات التي ستستخدمها يوميًا",
          table: {
            head: ["الرمز", "الاستخدام"],
            rows: [
              ["FB50", "قيد يومية في دفتر الأستاذ العام"],
              ["FB60", "تسجيل فاتورة مورد"],
              ["FB70", "تسجيل فاتورة عميل"],
              ["ME21N", "إنشاء أمر شراء"],
              ["MIGO", "استلام البضاعة"],
              ["MIRO", "التحقق من فاتورة المورد"],
              ["F-28", "تحصيل من عميل"],
              ["FS10N", "عرض أرصدة الحسابات"],
            ],
          },
        },
        {
          h: "دورة المشتريات (Procure to Pay)",
          list: [
            "طلب شراء ← أمر شراء ME21N.",
            "استلام البضاعة MIGO: مدين المخزون / دائن حساب استلام الفواتير (GR/IR).",
            "فاتورة المورد MIRO: مدين GR/IR / دائن الموردون.",
            "السداد F-53: مدين الموردون / دائن البنك.",
            "المطابقة الثلاثية تمنع السداد قبل تطابق الأمر والاستلام والفاتورة.",
          ],
        },
        {
          h: "الإقفال الشهري في SAP",
          list: [
            "ترحيل الاستحقاقات والتسويات.",
            "تشغيل الإهلاك AFAB.",
            "إعادة تقييم العملات الأجنبية.",
            "المطابقة البنكية وتسوية حسابات GR/IR.",
            "إقفال الفترة المحاسبية ثم استخراج ميزان المراجعة والقوائم.",
          ],
        },
        {
          h: "كيف تتدرب فعليًا",
          p: [
            "أفضل طريقة للتعلم هي تنفيذ دورة كاملة بنفسك. داخل المنصة يوجد محاكي بواجهة تشبه SAP S/4HANA يمكنك فيه إنشاء أمر شراء، استلام البضاعة، تسجيل فاتورة المورد، والسداد، ثم رؤية أثر كل خطوة على دفتر الأستاذ.",
          ],
        },
      ],
      en: [
        {
          h: "Core components",
          table: {
            head: ["Component", "Function"],
            rows: [
              ["FI-GL", "General ledger, journal entries and financial reporting"],
              ["FI-AP", "Vendors, invoices and payments"],
              ["FI-AR", "Customers, billing and collections"],
              ["FI-AA", "Fixed assets and depreciation"],
              ["CO-CCA", "Cost centres and variance analysis"],
            ],
          },
        },
        {
          h: "Screens you will use daily",
          table: {
            head: ["Code", "Use"],
            rows: [
              ["FB50", "Post a general ledger journal entry"],
              ["FB60", "Enter a vendor invoice"],
              ["FB70", "Enter a customer invoice"],
              ["ME21N", "Create a purchase order"],
              ["MIGO", "Goods receipt"],
              ["MIRO", "Vendor invoice verification"],
              ["F-28", "Incoming customer payment"],
              ["FS10N", "Display account balances"],
            ],
          },
        },
        {
          h: "The procure-to-pay cycle",
          list: [
            "Purchase requisition → purchase order (ME21N).",
            "Goods receipt (MIGO): debit inventory / credit GR/IR clearing.",
            "Vendor invoice (MIRO): debit GR/IR / credit accounts payable.",
            "Payment (F-53): debit accounts payable / credit bank.",
            "Three-way matching blocks payment until PO, receipt and invoice agree.",
          ],
        },
        {
          h: "Month-end close in SAP",
          list: [
            "Post accruals and adjustments.",
            "Run depreciation (AFAB).",
            "Revalue foreign currency balances.",
            "Reconcile the bank and clear GR/IR accounts.",
            "Close the period, then pull the trial balance and statements.",
          ],
        },
        {
          h: "How to actually practise",
          p: [
            "The fastest way to learn is to run a full cycle yourself. The platform includes a simulator with an SAP S/4HANA-style interface where you create a purchase order, receive goods, post the vendor invoice and pay it, then see the general ledger impact of each step.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل أحتاج شهادة SAP للتوظيف؟", a: "أغلب الوظائف تطلب القدرة على الاستخدام أكثر من الشهادة؛ إثبات تنفيذ دورة كاملة يفيد كثيرًا في المقابلة." },
        { q: "ما الفرق بين FI و CO؟", a: "FI للتقارير الخارجية وفق المعايير، وCO للتقارير الداخلية وتحليل التكاليف والانحرافات." },
      ],
      en: [
        { q: "Do I need an SAP certificate to get hired?", a: "Most roles value demonstrated usage more than a certificate; showing a completed cycle helps in the interview." },
        { q: "What is the difference between FI and CO?", a: "FI serves external reporting under the standards; CO serves internal cost and variance analysis." },
      ],
    },
    cta: { to: "/simulation", ar: "جرّب محاكي أنظمة ERP", en: "Try the ERP simulators" },
    related: ["accounting-interview-questions", "chart-of-accounts-template"],
  },

  {
    slug: "ipsas-government-accounting-guide",
    updated: "2026-09-09",
    category: { ar: "IPSAS", en: "IPSAS" },
    title: {
      ar: "IPSAS للمحاسبة الحكومية: دليل مبسّط للتطبيق",
      en: "IPSAS for Government Accounting: A Simplified Guide",
    },
    description: {
      ar: "ما هي معايير IPSAS، الفرق بينها وبين IFRS، الانتقال من الأساس النقدي إلى الاستحقاق، وأهم المعايير العملية.",
      en: "What IPSAS is, how it differs from IFRS, moving from cash basis to accrual, and the standards that matter in practice.",
    },
    intro: {
      ar: "IPSAS هي معايير المحاسبة الدولية للقطاع العام، تصدر عن مجلس IPSASB وتهدف إلى شفافية ومساءلة المال العام. كثير من نصوصها مبني على IFRS مع تعديلات تراعي طبيعة العمل الحكومي.",
      en: "IPSAS are the International Public Sector Accounting Standards issued by the IPSASB, aimed at transparency and accountability for public money. Much of the text builds on IFRS with adjustments for the nature of government activity.",
    },
    blocks: {
      ar: [
        {
          h: "الفروق الجوهرية عن IFRS",
          table: {
            head: ["الموضوع", "IFRS", "IPSAS"],
            rows: [
              ["الهدف", "مستثمرون ومقرضون", "مواطنون وجهات رقابية ومساءلة عامة"],
              ["الإيراد", "عقود مع عملاء (تبادلية)", "يشمل إيرادات غير تبادلية: ضرائب ومنح وتحويلات"],
              ["الموازنة", "غير مطلوبة في القوائم", "مقارنة الموازنة بالفعلي مطلوبة"],
              ["الأصول", "أصول مولدة للنقد", "تشمل أصول التراث والبنية التحتية والخدمية"],
            ],
          },
        },
        {
          h: "معايير عملية يجب معرفتها",
          list: [
            "IPSAS 1: عرض القوائم المالية.",
            "IPSAS 17: الممتلكات والآلات والمعدات، بما فيها البنية التحتية.",
            "IPSAS 23: الإيراد من المعاملات غير التبادلية (الضرائب والتحويلات).",
            "IPSAS 24: عرض معلومات الموازنة في القوائم المالية.",
            "IPSAS 33: تطبيق أساس الاستحقاق لأول مرة.",
          ],
        },
        {
          h: "الانتقال من النقدي إلى الاستحقاق",
          list: [
            "حصر وتقييم الأصول والالتزامات القائمة (فتح الميزانية الافتتاحية).",
            "بناء دليل حسابات متوافق مع IPSAS ومرتبط بتصنيف الموازنة.",
            "الاعتراف بالاستحقاقات: مستحقات الرواتب، الذمم، المخصصات، منافع الموظفين.",
            "الاعتراف بالإيرادات غير التبادلية عند نشوء الحق وقياسها بشكل موثوق.",
            "الإفصاح عن مقارنة الموازنة بالفعلي وتفسير الانحرافات الجوهرية.",
          ],
        },
        {
          h: "أهم التحديات في التطبيق",
          p: [
            "التحدي الأكبر عادةً ليس المعيار بل البيانات: سجلات أصول ناقصة، وأنظمة موازنة منفصلة عن النظام المحاسبي، ومحاسبة الارتباطات التي لا تظهر في القوائم المالية بل في الرقابة على الموازنة.",
            "التدرج عبر الشفافية أولًا (إفصاحات إضافية) ثم الاعتراف الكامل يقلل مخاطر التطبيق.",
          ],
        },
      ],
      en: [
        {
          h: "Key differences from IFRS",
          table: {
            head: ["Topic", "IFRS", "IPSAS"],
            rows: [
              ["Objective", "Investors and lenders", "Citizens, oversight bodies, public accountability"],
              ["Revenue", "Contracts with customers (exchange)", "Includes non-exchange revenue: taxes, grants, transfers"],
              ["Budget", "Not part of the statements", "Budget-versus-actual comparison is required"],
              ["Assets", "Cash-generating assets", "Includes heritage, infrastructure and service assets"],
            ],
          },
        },
        {
          h: "Standards worth knowing",
          list: [
            "IPSAS 1: Presentation of financial statements.",
            "IPSAS 17: Property, plant and equipment, including infrastructure.",
            "IPSAS 23: Revenue from non-exchange transactions (taxes and transfers).",
            "IPSAS 24: Presentation of budget information in the financial statements.",
            "IPSAS 33: First-time adoption of accrual basis IPSAS.",
          ],
        },
        {
          h: "Moving from cash to accrual",
          list: [
            "Identify and value existing assets and liabilities to build the opening balance sheet.",
            "Build an IPSAS-aligned chart of accounts mapped to the budget classification.",
            "Recognise accruals: payroll liabilities, receivables, provisions, employee benefits.",
            "Recognise non-exchange revenue when the right arises and can be measured reliably.",
            "Disclose budget-versus-actual and explain material variances.",
          ],
        },
        {
          h: "Practical challenges",
          p: [
            "The hardest part is usually data, not the standard: incomplete asset registers, budget systems separate from the accounting system, and commitment accounting that lives in budget control rather than the financial statements.",
            "A staged path — extra disclosure first, then full recognition — reduces implementation risk.",
          ],
        },
      ],
    },
    faq: {
      ar: [
        { q: "هل IPSAS إلزامية؟", a: "تعتمدها الدول والمنظمات الدولية طوعًا أو بقرار تنظيمي محلي؛ كثير من الحكومات تتبناها تدريجيًا." },
        { q: "هل يوجد إصدار نقدي الأساس؟", a: "نعم، هناك معيار للأساس النقدي يُستخدم كمرحلة انتقالية قبل الاستحقاق الكامل." },
      ],
      en: [
        { q: "Is IPSAS mandatory?", a: "Countries and international organisations adopt it voluntarily or by local regulation; many governments move to it in stages." },
        { q: "Is there a cash-basis version?", a: "Yes, a cash-basis standard exists and is often used as a transition step before full accrual." },
      ],
    },
    cta: { to: "/academies", ar: "ادخل أكاديمية IPSAS", en: "Enter the IPSAS academy" },
    related: ["chart-of-accounts-template", "ifrs-15-revenue-recognition-example"],
  },
  {
    slug: "bank-reconciliation-example",
    updated: "2026-10-06",
    category: { ar: "العمليات المحاسبية", en: "Accounting operations" },
    title: {
      ar: "التسوية البنكية خطوة بخطوة مع مثال محلول",
      en: "Bank Reconciliation Step by Step with a Worked Example",
    },
    description: {
      ar: "كيف تطابق كشف البنك مع دفتر النقدية، وما البنود التي تسبب الفروق، وما القيود التي تسجلها بعد التسوية.",
      en: "How to match the bank statement to the cash book, which items cause differences, and which entries to post afterwards.",
    },
    intro: {
      ar: "التسوية البنكية من أول المهام التي يُكلَّف بها المحاسب الجديد. الهدف بسيط: إثبات أن رصيد النقدية في الدفاتر يساوي رصيد البنك بعد تفسير كل فرق.",
      en: "Bank reconciliation is one of the first tasks a new accountant is given. The goal is simple: prove the cash balance in the books equals the bank balance once every difference is explained.",
    },
    blocks: {
      ar: [
        { h: "١. أسباب الفروق", list: [
          "شيكات صادرة لم تُصرف بعد (تُطرح من رصيد البنك).",
          "إيداعات في الطريق لم تظهر في الكشف (تُضاف لرصيد البنك).",
          "عمولات ومصاريف بنكية لم تُسجل في الدفاتر (تُطرح من رصيد الدفاتر).",
          "فوائد دائنة أو تحصيلات مباشرة من العملاء (تُضاف لرصيد الدفاتر).",
          "أخطاء تسجيل في أحد الطرفين.",
        ] },
        { h: "٢. مثال محلول", table: { head: ["البند", "رصيد البنك", "رصيد الدفاتر"], rows: [
          ["الرصيد قبل التسوية", "52,000", "49,300"],
          ["+ إيداع في الطريق", "+3,000", ""],
          ["− شيك صادر لم يُصرف", "−5,500", ""],
          ["− عمولة بنكية", "", "−150"],
          ["+ تحصيل مباشر من عميل", "", "+350"],
          ["الرصيد المعدّل", "49,500", "49,500"],
        ] } },
        { h: "٣. القيود بعد التسوية", list: [
          "مصروف عمولات بنكية (مدين) / البنك (دائن).",
          "البنك (مدين) / العملاء أو إيراد الفوائد (دائن).",
          "لا تُسجل قيود للشيكات المعلقة أو الإيداعات في الطريق؛ فهي فروق توقيت ستُصحح نفسها.",
        ] },
      ],
      en: [
        { h: "1. Causes of differences", list: [
          "Outstanding cheques not yet cleared (deduct from bank balance).",
          "Deposits in transit not yet on the statement (add to bank balance).",
          "Bank charges not yet recorded in the books (deduct from book balance).",
          "Interest earned or direct customer collections (add to book balance).",
          "Recording errors on either side.",
        ] },
        { h: "2. Worked example", table: { head: ["Item", "Bank", "Books"], rows: [
          ["Balance before reconciliation", "52,000", "49,300"],
          ["+ Deposit in transit", "+3,000", ""],
          ["− Outstanding cheque", "−5,500", ""],
          ["− Bank charge", "", "−150"],
          ["+ Direct customer collection", "", "+350"],
          ["Adjusted balance", "49,500", "49,500"],
        ] } },
        { h: "3. Entries after reconciliation", list: [
          "Bank charges expense (Dr) / Bank (Cr).",
          "Bank (Dr) / Receivables or Interest income (Cr).",
          "No entries for outstanding cheques or deposits in transit — they are timing differences that clear on their own.",
        ] },
      ],
    },
    faq: {
      ar: [
        { q: "كم مرة تُعد التسوية البنكية؟", a: "شهريًا على الأقل ضمن إقفال الشهر، ويوميًا في الشركات ذات الحركة العالية." },
        { q: "من يعتمد التسوية؟", a: "يُعدها محاسب ويعتمدها شخص آخر — مبدأ الفصل بين المهام في الرقابة الداخلية." },
      ],
      en: [
        { q: "How often is bank reconciliation done?", a: "At least monthly as part of month-end close, and daily in high-volume companies." },
        { q: "Who approves it?", a: "One accountant prepares it and another person approves it — segregation of duties under internal control." },
      ],
    },
    cta: { to: "/simulation", ar: "ابدأ تدريب التسوية البنكية", en: "Start the bank reconciliation drill" },
    practice: "bank-reconciliation",
    related: ["month-end-closing-checklist", "chart-of-accounts-template"],
  },
  {
    slug: "month-end-closing-checklist",
    updated: "2026-10-06",
    category: { ar: "العمليات المحاسبية", en: "Accounting operations" },
    title: {
      ar: "قائمة مراجعة إقفال نهاية الشهر للمحاسبين",
      en: "Month-End Closing Checklist for Accountants",
    },
    description: {
      ar: "خطوات إقفال الشهر بالترتيب: التسويات، الاستحقاقات، الإهلاك، ميزان المراجعة، والقوائم المالية.",
      en: "Month-end close steps in order: reconciliations, accruals, depreciation, trial balance and financial statements.",
    },
    intro: {
      ar: "الإقفال الشهري هو المكان الذي يظهر فيه الفرق بين محاسب مبتدئ ومحاسب جاهز للعمل. هذه قائمة عملية بالترتيب الذي تتبعه أقسام المالية عادة.",
      en: "Month-end close is where a junior accountant and a work-ready accountant look different. This is a practical checklist in the order finance teams usually follow.",
    },
    blocks: {
      ar: [
        { h: "١. قبل الإقفال", list: [
          "إيقاف إدخال المستندات للفترة بعد موعد محدد.",
          "التأكد من ترحيل جميع فواتير المبيعات والمشتريات.",
          "مطابقة استلام البضائع مع فواتير الموردين.",
        ] },
        { h: "٢. التسويات", list: [
          "التسوية البنكية لكل حساب.",
          "مطابقة أعمار الذمم المدينة والدائنة مع الحسابات الإجمالية.",
          "مطابقة جرد المخزون مع الدفاتر.",
        ] },
        { h: "٣. قيود التسوية", table: { head: ["القيد", "مدين", "دائن"], rows: [
          ["مصروفات مستحقة", "المصروف", "مصروفات مستحقة"],
          ["إيرادات مستحقة", "إيرادات مستحقة", "الإيراد"],
          ["مصروفات مدفوعة مقدمًا", "المصروف", "مصروفات مقدمة"],
          ["الإهلاك", "مصروف الإهلاك", "مجمع الإهلاك"],
        ] } },
        { h: "٤. المراجعة والإقفال", list: [
          "استخراج ميزان المراجعة والتأكد من توازنه.",
          "تحليل الانحرافات مقارنة بالموازنة والشهر السابق.",
          "إعداد القوائم المالية واعتمادها.",
          "إغلاق الفترة في النظام لمنع التعديل.",
        ] },
      ],
      en: [
        { h: "1. Before closing", list: [
          "Cut off document entry for the period after a set deadline.",
          "Make sure all sales and purchase invoices are posted.",
          "Match goods receipts to supplier invoices.",
        ] },
        { h: "2. Reconciliations", list: [
          "Bank reconciliation for every account.",
          "Match receivable and payable aging to the control accounts.",
          "Match inventory count to the books.",
        ] },
        { h: "3. Adjusting entries", table: { head: ["Entry", "Debit", "Credit"], rows: [
          ["Accrued expenses", "Expense", "Accrued expenses"],
          ["Accrued revenue", "Accrued revenue", "Revenue"],
          ["Prepaid expenses", "Expense", "Prepaid expenses"],
          ["Depreciation", "Depreciation expense", "Accumulated depreciation"],
        ] } },
        { h: "4. Review and close", list: [
          "Run the trial balance and confirm it balances.",
          "Analyse variances against budget and the prior month.",
          "Prepare and approve the financial statements.",
          "Lock the period in the system to prevent changes.",
        ] },
      ],
    },
    faq: {
      ar: [
        { q: "كم يستغرق الإقفال الشهري؟", a: "يختلف حسب حجم الشركة وأتمتة الأنظمة؛ الهدف تقليصه بتوحيد الإجراءات وأتمتة التسويات." },
        { q: "ما الفرق بين الإقفال الشهري والسنوي؟", a: "السنوي يضيف إقفال حسابات الإيرادات والمصروفات في الأرباح المحتجزة وتجهيز المراجعة الخارجية." },
      ],
      en: [
        { q: "How long does month-end close take?", a: "It depends on company size and automation; the aim is to shorten it by standardising steps and automating reconciliations." },
        { q: "How is year-end different?", a: "Year-end adds closing revenue and expense accounts to retained earnings and preparing for the external audit." },
      ],
    },
    cta: { to: "/simulation", ar: "ابدأ تدريب إقفال نهاية الشهر", en: "Start the month-end close drill" },
    practice: "month-end-close",
    related: ["bank-reconciliation-example", "ifrs-15-revenue-recognition-example"],
  },
  {
    slug: "vat-accounting-gcc-egypt",
    updated: "2026-10-09",
    category: { ar: "الضرائب", en: "Tax" },
    title: {
      ar: "محاسبة ضريبة القيمة المضافة في السعودية والإمارات ومصر مع قيود عملية",
      en: "VAT Accounting in Saudi Arabia, UAE and Egypt with Journal Entries",
    },
    description: {
      ar: "شرح عملي لتسجيل ضريبة المدخلات والمخرجات وتسوية الإقرار الضريبي، مع النسب الأساسية في السعودية والإمارات ومصر.",
      en: "A practical guide to recording input and output VAT and settling the VAT return, with standard rates in KSA, UAE and Egypt.",
    },
    intro: {
      ar: "ضريبة القيمة المضافة لا تُعد مصروفًا على الشركة المسجلة؛ هي أمانة تحصّلها من العميل وتسترد منها ما دفعته للمورد، ثم تسدد الفرق للجهة الضريبية.",
      en: "For a registered business VAT is not an expense: you collect it from customers, recover what you paid suppliers, and pay the difference to the tax authority.",
    },
    blocks: {
      ar: [
        { h: "النسب الأساسية العامة", table: { head: ["الدولة", "النسبة الأساسية"], rows: [["السعودية", "15%"], ["الإمارات", "5%"], ["مصر", "14%"]] } },
        { h: "القيود الأساسية (مثال بنسبة 15%)", table: { head: ["العملية", "مدين", "دائن"], rows: [
          ["بيع 10,000 + ضريبة", "العملاء 11,500", "المبيعات 10,000 / ضريبة مخرجات 1,500"],
          ["شراء 6,000 + ضريبة", "المشتريات 6,000 / ضريبة مدخلات 900", "الموردون 6,900"],
          ["تسوية الإقرار", "ضريبة مخرجات 1,500", "ضريبة مدخلات 900 / ضريبة مستحقة 600"],
          ["سداد للهيئة", "ضريبة مستحقة 600", "البنك 600"],
        ] } },
        { h: "أخطاء شائعة", list: [
          "تسجيل ضريبة المدخلات على مشتريات غير قابلة للاسترداد (مثل بعض مصروفات الضيافة).",
          "عدم مطابقة حساب الضريبة في الدفاتر مع الإقرار قبل التقديم.",
          "إصدار فواتير لا تستوفي متطلبات الفوترة الإلكترونية المحلية.",
        ] },
      ],
      en: [
        { h: "Standard rates", table: { head: ["Country", "Standard rate"], rows: [["Saudi Arabia", "15%"], ["UAE", "5%"], ["Egypt", "14%"]] } },
        { h: "Core entries (15% example)", table: { head: ["Event", "Debit", "Credit"], rows: [
          ["Sale 10,000 + VAT", "Receivables 11,500", "Sales 10,000 / Output VAT 1,500"],
          ["Purchase 6,000 + VAT", "Purchases 6,000 / Input VAT 900", "Payables 6,900"],
          ["Return settlement", "Output VAT 1,500", "Input VAT 900 / VAT payable 600"],
          ["Payment to authority", "VAT payable 600", "Bank 600"],
        ] } },
        { h: "Common mistakes", list: [
          "Claiming input VAT on non-recoverable purchases (e.g. some entertainment costs).",
          "Filing the return without reconciling the VAT ledger accounts first.",
          "Issuing invoices that miss local e-invoicing requirements.",
        ] },
      ],
    },
    faq: {
      ar: [
        { q: "هل ضريبة القيمة المضافة مصروف؟", a: "لا للشركة المسجلة؛ هي التزام أو أصل حتى التسوية، إلا الجزء غير القابل للاسترداد." },
        { q: "ماذا لو زادت المدخلات على المخرجات؟", a: "ينتج رصيد مدين قابل للاسترداد أو الترحيل للفترة التالية حسب أنظمة الدولة." },
      ],
      en: [
        { q: "Is VAT an expense?", a: "Not for a registered business; it sits as a liability or asset until settled, except the non-recoverable part." },
        { q: "What if input exceeds output VAT?", a: "You get a refundable or carry-forward balance depending on local rules." },
      ],
    },
    cta: { to: "/assessment", ar: "اختبر مستواك في المحاسبة", en: "Test your accounting level" },
    related: ["month-end-closing-checklist", "accounting-interview-questions"],
  },
  {
    slug: "financial-ratios-analysis-guide",
    updated: "2026-10-09",
    category: { ar: "التحليل المالي", en: "Financial Analysis" },
    title: {
      ar: "دليل النسب المالية: السيولة والربحية والمديونية مع أمثلة",
      en: "Financial Ratios Guide: Liquidity, Profitability and Leverage with Examples",
    },
    description: {
      ar: "أهم النسب المالية التي يُسأل عنها المحاسب في المقابلات والعمل، مع المعادلة وطريقة التفسير.",
      en: "The key financial ratios accountants are asked about at interviews and work, with formulas and interpretation.",
    },
    intro: {
      ar: "النسبة وحدها لا تكفي؛ قيمتها في مقارنتها بفترات سابقة أو بشركات القطاع نفسه.",
      en: "A ratio on its own says little; its value comes from comparing it with prior periods or industry peers.",
    },
    blocks: {
      ar: [
        { h: "النسب الأساسية", table: { head: ["النسبة", "المعادلة", "ماذا تقيس"], rows: [
          ["التداول", "الأصول المتداولة ÷ الالتزامات المتداولة", "القدرة على سداد الالتزامات القصيرة"],
          ["السريعة", "(المتداولة − المخزون) ÷ الالتزامات المتداولة", "سيولة دون الاعتماد على المخزون"],
          ["هامش صافي الربح", "صافي الربح ÷ الإيرادات", "الربحية من كل وحدة مبيعات"],
          ["العائد على حقوق الملكية", "صافي الربح ÷ متوسط حقوق الملكية", "عائد الملاك"],
          ["الديون إلى حقوق الملكية", "إجمالي الديون ÷ حقوق الملكية", "درجة الاعتماد على الاقتراض"],
          ["أيام التحصيل", "(متوسط العملاء ÷ الإيرادات) × 365", "سرعة تحصيل المبيعات الآجلة"],
        ] } },
        { h: "مثال سريع", p: ["أصول متداولة 500,000 والتزامات متداولة 250,000: نسبة التداول = 2. أي لكل ريال التزام قصير يوجد ريالان من الأصول المتداولة."] },
      ],
      en: [
        { h: "Core ratios", table: { head: ["Ratio", "Formula", "Measures"], rows: [
          ["Current", "Current assets ÷ current liabilities", "Ability to meet short-term obligations"],
          ["Quick", "(Current assets − inventory) ÷ current liabilities", "Liquidity without relying on stock"],
          ["Net margin", "Net profit ÷ revenue", "Profit per unit of sales"],
          ["Return on equity", "Net profit ÷ average equity", "Owners' return"],
          ["Debt to equity", "Total debt ÷ equity", "Reliance on borrowing"],
          ["Days sales outstanding", "(Avg receivables ÷ revenue) × 365", "Speed of collecting credit sales"],
        ] } },
        { h: "Quick example", p: ["Current assets 500,000 and current liabilities 250,000 give a current ratio of 2: two units of current assets for every unit of short-term debt."] },
      ],
    },
    faq: {
      ar: [{ q: "ما نسبة التداول المثالية؟", a: "لا توجد قيمة واحدة؛ تختلف حسب القطاع، والمقارنة بالمنافسين أهم من رقم ثابت." }],
      en: [{ q: "What is an ideal current ratio?", a: "There is no single value; it varies by industry, so peer comparison matters more than a fixed number." }],
    },
    cta: { to: "/academies", ar: "تعلّم التحليل المالي في الأكاديمية", en: "Learn financial analysis in the academy" },
    related: ["accounting-interview-questions", "month-end-closing-checklist"],
  },
  {
    slug: "ifrs-9-expected-credit-loss-example",
    updated: "2026-10-09",
    category: { ar: "المعايير الدولية", en: "IFRS" },
    title: {
      ar: "IFRS 9: حساب مخصص الخسائر الائتمانية المتوقعة بمثال عملي",
      en: "IFRS 9: Calculating Expected Credit Loss with a Practical Example",
    },
    description: {
      ar: "كيف تحسب مخصص الديون المشكوك فيها وفق IFRS 9 باستخدام مصفوفة أعمار الديون، مع القيود.",
      en: "How to calculate the bad-debt allowance under IFRS 9 using a receivables ageing matrix, with entries.",
    },
    intro: {
      ar: "IFRS 9 يطلب الاعتراف بالخسارة المتوقعة مسبقًا، لا انتظار تعثر العميل. للعملاء التجاريين يُسمح بالمنهج المبسّط عبر مصفوفة الأعمار.",
      en: "IFRS 9 requires recognising expected losses upfront rather than waiting for default. For trade receivables the simplified approach with an ageing matrix is allowed.",
    },
    blocks: {
      ar: [
        { h: "مثال مصفوفة الأعمار (نسب افتراضية للتوضيح)", table: { head: ["العمر", "الرصيد", "نسبة الخسارة", "المخصص"], rows: [
          ["غير مستحق", "100,000", "1%", "1,000"], ["1–30 يوم", "40,000", "3%", "1,200"], ["31–90 يوم", "20,000", "10%", "2,000"], ["أكثر من 90", "10,000", "40%", "4,000"], ["الإجمالي", "170,000", "", "8,200"],
        ] } },
        { h: "القيد", p: ["إذا كان رصيد المخصص الحالي 5,000: مدين مصروف الخسائر الائتمانية 3,200 / دائن مخصص الخسائر الائتمانية 3,200."] },
      ],
      en: [
        { h: "Ageing matrix example (illustrative rates)", table: { head: ["Age", "Balance", "Loss rate", "Allowance"], rows: [
          ["Not due", "100,000", "1%", "1,000"], ["1–30 days", "40,000", "3%", "1,200"], ["31–90 days", "20,000", "10%", "2,000"], ["Over 90", "10,000", "40%", "4,000"], ["Total", "170,000", "", "8,200"],
        ] } },
        { h: "The entry", p: ["With an existing allowance of 5,000: Dr Credit loss expense 3,200 / Cr Loss allowance 3,200."] },
      ],
    },
    faq: {
      ar: [{ q: "من أين تأتي نسب الخسارة؟", a: "من خبرة التحصيل التاريخية معدّلة بتوقعات مستقبلية للاقتصاد والقطاع." }],
      en: [{ q: "Where do loss rates come from?", a: "Historical collection experience adjusted for forward-looking economic and industry expectations." }],
    },
    cta: { to: "/academies", ar: "ادرس IFRS 9 في أكاديمية IFRS", en: "Study IFRS 9 in the IFRS academy" },
    related: ["ifrs-15-revenue-recognition-example", "ifrs-16-lease-accounting-example"],
  },
  {
    slug: "procure-to-pay-cycle",
    updated: "2026-10-20",
    category: { ar: "العمليات المحاسبية", en: "Accounting operations" },
    title: {
      ar: "دورة الشراء إلى السداد: المستندات والقيود والمطابقة الثلاثية",
      en: "The Procure-to-Pay Cycle: Documents, Entries and the Three-Way Match",
    },
    description: {
      ar: "من طلب الشراء حتى سداد المورد: ما المستندات المتسلسلة، ومتى يُسجل القيد، وكيف تعمل المطابقة الثلاثية كرقابة داخلية.",
      en: "From purchase requisition to vendor payment: the document chain, when entries are recorded, and how the three-way match works as an internal control.",
    },
    intro: {
      ar: "دورة الشراء إلى السداد هي أكثر دورات العمل تكرارًا في أي قسم حسابات. فهم تسلسل مستنداتها — ومتى يُسجل القيد ومتى لا يُسجل — هو الفرق بين محاسب ينفذ ومحاسب يفهم.",
      en: "The procure-to-pay cycle is the most repeated workflow in any finance department. Understanding its document chain — and when an entry is recorded and when it is not — is the difference between an accountant who executes and one who understands.",
    },
    blocks: {
      ar: [
        { h: "١. تسلسل المستندات", list: [
          "طلب الشراء: مستند داخلي من القسم الطالب يوثق الحاجة ويمر على الاعتماد. لا قيد محاسبي.",
          "أمر الشراء: التزام تعاقدي مع المورد يحدد الأصناف والكميات والأسعار. لا قيد محاسبي.",
          "محضر الاستلام: يوثق الكمية والحالة الفعلية عند وصول البضاعة، ويُطابق مع أمر الشراء.",
          "فاتورة المورد: تُسجل بعد المطابقة الثلاثية فقط.",
          "سند السداد: يغلق الذمة الدائنة عند الدفع.",
        ] },
        { h: "٢. مثال عددي (شراء 20 جهاز حاسب × 1,500)", table: { head: ["المرحلة", "القيد", "المبلغ"], rows: [
          ["عند الفاتورة", "مدين معدات حاسب", "30,000"],
          ["عند الفاتورة", "مدين ضريبة قيمة مضافة - مدخلات (15%)", "4,500"],
          ["عند الفاتورة", "دائن ذمم دائنة - موردون", "34,500"],
          ["عند السداد", "مدين ذمم دائنة - موردون", "34,500"],
          ["عند السداد", "دائن البنك", "34,500"],
        ] } },
        { h: "٣. المطابقة الثلاثية كرقابة داخلية", list: [
          "مقارنة أمر الشراء ومحضر الاستلام والفاتورة قبل تسجيل الالتزام.",
          "تمنع دفع فواتير عن بضاعة لم تُستلم أو بأسعار أعلى من المتفق عليه.",
          "الفصل بين المهام: من يطلب غير من يستلم غير من يسجل غير من يسدد.",
        ] },
      ],
      en: [
        { h: "1. The document chain", list: [
          "Purchase requisition: an internal document from the requesting department; goes through approval. No journal entry.",
          "Purchase order: a contractual commitment to the vendor stating items, quantities and prices. No journal entry.",
          "Goods receipt note: evidences actual quantity and condition on arrival; matched to the purchase order.",
          "Vendor invoice: recorded only after the three-way match.",
          "Payment voucher: settles the payable when paid.",
        ] },
        { h: "2. Worked example (20 laptops × 1,500)", table: { head: ["Stage", "Entry", "Amount"], rows: [
          ["At invoice", "Dr Computer equipment", "30,000"],
          ["At invoice", "Dr Input VAT (15%)", "4,500"],
          ["At invoice", "Cr Accounts payable", "34,500"],
          ["At payment", "Dr Accounts payable", "34,500"],
          ["At payment", "Cr Bank", "34,500"],
        ] } },
        { h: "3. The three-way match as internal control", list: [
          "Compare the purchase order, receipt note and invoice before recording the liability.",
          "Prevents paying for goods never received or prices above agreement.",
          "Segregation of duties: requester, receiver, recorder and payer are different people.",
        ] },
      ],
    },
    faq: {
      ar: [
        { q: "لماذا لا يُسجل قيد عند أمر الشراء؟", a: "لأنه التزام تعاقدي فقط؛ لم تتحرك الأصول أو الالتزامات محاسبيًا بعد. الاعتراف يتم عند الاستلام/الفاتورة." },
        { q: "ماذا لو اختلفت الفاتورة عن أمر الشراء؟", a: "تُوقف الفاتورة ويُحقق في الفرق قبل التسجيل؛ هذا جوهر المطابقة الثلاثية." },
      ],
      en: [
        { q: "Why is no entry recorded at the purchase order?", a: "It is only a contractual commitment; no asset or liability has moved yet. Recognition happens at receipt/invoice." },
        { q: "What if the invoice differs from the purchase order?", a: "The invoice is blocked and the difference investigated before recording — that is the point of the three-way match." },
      ],
    },
    cta: { to: "/simulation", ar: "ابدأ تدريب دورة الشراء إلى السداد", en: "Start the procure-to-pay drill" },
    practice: "procure-to-pay",
    related: ["month-end-closing-checklist", "bank-reconciliation-example"],
  },
];

export function getArticle(slug: string): LibraryArticle | undefined {
  return LIBRARY.find((a) => a.slug === slug);
}
