// Detailed curriculum for each academy (IFRS, IPSAS).
// Used by /academies/$slug detail route.

export type Bilingual = { ar: string; en: string };
export type BilingualList = { ar: string[]; en: string[] };

export type StandardItem = {
  code: string;
  title: Bilingual;
  /** One-line tagline shown in the card header. */
  summary: Bilingual;
  /** Effective / latest amendment date (optional). */
  effective?: string;
  /** Deep explanation sections — rendered as expandable content. */
  scope?: Bilingual;
  recognition?: Bilingual;
  measurement?: Bilingual;
  disclosure?: Bilingual;
  example?: Bilingual;
  pitfalls?: BilingualList;
  /** Links to related standards (codes). */
  related?: string[];
};

export type AcademyDetail = {
  slug: string;
  name: Bilingual;
  tagline: Bilingual;
  overview: Bilingual;
  duration: Bilingual;
  modules: { title: Bilingual; topics: BilingualList }[];
  standards: StandardItem[];
  deliverables: BilingualList;
};

// ---------------------------------------------------------------------------
// IFRS — full active standards (IFRS 1–19 + active IAS) with deep explanations
// ---------------------------------------------------------------------------

const ifrsStandards: StandardItem[] = [
  {
    code: "الإطار المفاهيمي",
    title: { ar: "الإطار المفاهيمي للتقارير المالية", en: "Conceptual Framework for Financial Reporting" },
    summary: { ar: "الأساس النظري لإعداد القوائم المالية وفق IFRS.", en: "Theoretical foundation for IFRS reporting." },
    effective: "2018 (revised)",
    scope: {
      ar: "يحدد الإطار أهداف التقارير المالية لمستخدميها الرئيسيين (المستثمرون والمقرضون والدائنون الحاليون والمحتملون)، ويصف الخصائص النوعية للمعلومات المالية المفيدة (الملاءمة، التمثيل الصادق، القابلية للمقارنة، التحقق، التوقيت المناسب، القابلية للفهم). كما يعرّف عناصر القوائم (الأصل، الالتزام، حقوق الملكية، الإيراد، المصروف) ومعايير الإثبات وإلغاء الإثبات وأسس القياس (التكلفة التاريخية، القيمة العادلة، قيمة الاستخدام، تكلفة الوفاء).",
      en: "Sets the objectives of general purpose financial reporting for primary users (existing/potential investors, lenders, creditors), and the qualitative characteristics of useful information (relevance, faithful representation, comparability, verifiability, timeliness, understandability). Defines the elements of financial statements (asset, liability, equity, income, expense) and recognition / derecognition criteria and measurement bases (historical cost, fair value, value in use, fulfilment value).",
    },
    recognition: {
      ar: "يُعترف بالعنصر عندما يكون من المرجح تدفق منافع اقتصادية إلى/من المنشأة ويمكن قياسه بموثوقية، مع مراعاة مفهومي الملاءمة والتمثيل الصادق وعدم الاعتراف الذي قد يُضلل القارئ.",
      en: "An element is recognised when probable inflow/outflow of economic benefits exists and it can be measured reliably, weighing relevance and faithful representation, and not recognising items that would mislead users.",
    },
    pitfalls: {
      ar: ["الخلط بين أهداف التقارير وأهداف الإدارة الداخلية.", "تجاهل خاصية التحقق عند استخدام تقديرات معقدة."],
      en: ["Confusing reporting objectives with internal management goals.", "Ignoring verifiability when using complex estimates."],
    },
  },
  {
    code: "IAS 1",
    title: { ar: "عرض القوائم المالية", en: "Presentation of Financial Statements" },
    summary: { ar: "هيكل ومحتوى مجموعة القوائم المالية الكاملة.", en: "Structure and content of a complete set of financial statements." },
    scope: {
      ar: "يُطبَّق على القوائم المالية ذات الغرض العام لجميع المنشآت. يُلزم بإعداد خمس قوائم: المركز المالي، الأرباح والخسائر والدخل الشامل الآخر، التغيرات في حقوق الملكية، التدفقات النقدية، والإيضاحات. كما يطلب الإفصاح عن أساس الإعداد، الالتزام بالاستمرارية، الاتساق في العرض، الأهمية النسبية، عدم المقاصة إلا حين يسمح بها معيار آخر، ومعلومات مقارنة لسنة سابقة على الأقل.",
      en: "Applies to all general purpose financial statements. Requires five statements: financial position, profit or loss & OCI, changes in equity, cash flows, and notes. Mandates disclosure of basis of preparation, going concern, presentation consistency, materiality, no offsetting unless permitted, and prior-period comparatives.",
    },
    measurement: {
      ar: "لا يحدد طرق قياس، لكنه يحكم العرض: ترتيب الأصول/الالتزامات حسب السيولة أو التداول، الفصل بين البنود الجوهرية، تصنيف المصروفات حسب الطبيعة أو الوظيفة، وعرض البنود غير العادية ضمن الدخل الشامل بشفافية.",
      en: "Does not prescribe measurement but governs presentation: ordering assets/liabilities by liquidity or current/non-current, separating material items, classifying expenses by nature or function, and transparently presenting OCI items.",
    },
    disclosure: {
      ar: "السياسات المحاسبية الهامة، الأحكام والتقديرات المؤثرة، إدارة رأس المال، توزيعات الأرباح المعلنة، والأحداث اللاحقة لتاريخ التقرير.",
      en: "Material accounting policies, critical judgements and estimates, capital management, declared dividends, and post-reporting-date events.",
    },
    example: {
      ar: "شركة تجارية تعرض المصروفات بحسب الوظيفة (تكلفة المبيعات/المصروفات الإدارية/التسويق) بدلاً من الطبيعة (أجور/إهلاك/إيجار)، وتفصح في الإيضاحات عن إجمالي الإهلاك ومصروفات الموظفين لإتاحة المقارنة.",
      en: "A trading company presents expenses by function (COGS / admin / marketing) rather than by nature (wages / depreciation / rent) and discloses total depreciation and staff costs in the notes for comparability.",
    },
    pitfalls: {
      ar: ["إغفال إيضاحات الأحكام الجوهرية.", "المقاصة بين الإيرادات والمصروفات بدون مبرر.", "عرض بنود استثنائية كـ Extraordinary Items (محظور)."],
      en: ["Omitting critical judgement disclosures.", "Offsetting income and expenses without justification.", "Labelling items as 'extraordinary' (prohibited)."],
    },
    related: ["IAS 8", "IAS 34"],
  },
  {
    code: "IAS 2",
    title: { ar: "المخزون", en: "Inventories" },
    summary: { ar: "قياس ومحاسبة المخزون بأقل من التكلفة وصافي القيمة القابلة للتحقق.", en: "Measure inventory at the lower of cost and NRV." },
    scope: {
      ar: "يشمل البضائع المعدة للبيع، الأعمال تحت التنفيذ، والمواد الخام واللوازم. لا يطبّق على الأدوات المالية، الأصول البيولوجية، ومخزون المتاجرين في السلع المقاس بالقيمة العادلة ناقصاً تكاليف البيع.",
      en: "Covers goods held for sale, work in progress, and raw materials/supplies. Excluded: financial instruments, biological assets, and commodity broker-trader inventory measured at FV less costs to sell.",
    },
    measurement: {
      ar: "التكلفة = ثمن الشراء + الرسوم الجمركية + النقل + التحويل + أي تكاليف ضرورية لجعل المخزون في موقعه وحالته الراهنة، مخصوماً منها الخصومات التجارية. يُستخدم الوارد أولاً صادر أولاً (FIFO) أو المتوسط المرجح (WAC). تكلفة LIFO ممنوعة. صافي القيمة القابلة للتحقق = سعر البيع المقدر − تكاليف الإكمال والبيع.",
      en: "Cost = purchase price + duties + freight + conversion + costs necessary to bring inventory to present location/condition, net of trade discounts. FIFO or weighted average permitted; LIFO prohibited. NRV = estimated selling price − costs to complete and sell.",
    },
    example: {
      ar: "تكلفة قطعة غيار = 1,000، صافي القيمة القابلة للتحقق = 850 → الاعتراف بخسارة هبوط 150 وتخفيض المخزون إلى 850.",
      en: "Cost of a spare part = 1,000; NRV = 850 → recognise a 150 write-down and present inventory at 850.",
    },
    pitfalls: {
      ar: ["تضمين تكاليف غير عادية للهدر ضمن التكلفة.", "نسيان تقييم صافي القيمة القابلة للتحقق دورياً.", "استخدام LIFO."],
      en: ["Capitalising abnormal waste costs.", "Forgetting periodic NRV review.", "Using LIFO."],
    },
  },
  {
    code: "IAS 7",
    title: { ar: "قائمة التدفقات النقدية", en: "Statement of Cash Flows" },
    summary: { ar: "تصنيف التدفقات النقدية إلى تشغيلية واستثمارية وتمويلية.", en: "Classify cash flows into operating, investing and financing." },
    scope: { ar: "تُطبّق على جميع المنشآت بصرف النظر عن نشاطها.", en: "Applies to all entities regardless of activity." },
    measurement: {
      ar: "الطريقة المباشرة (المتحصلات/المدفوعات النقدية الإجمالية) أو غير المباشرة (تسوية صافي الربح بحركة رأس المال العامل والبنود غير النقدية). الفوائد والأرباح الموزعة يمكن تصنيفها تشغيلياً أو تمويلياً وفق سياسة ثابتة. النقد ومرادفاته يجب أن تكون قصيرة الأجل (≤ 3 أشهر) وعالية السيولة وقليلة المخاطر.",
      en: "Direct method (gross receipts/payments) or indirect (reconcile net profit with working-capital and non-cash movements). Interest and dividends may be classified operating or financing under a consistent policy. Cash equivalents are short-term (≤3 months), highly liquid, and low risk.",
    },
    disclosure: { ar: "مكوّنات النقد ومرادفاته ومطابقتها مع المركز المالي، التدفقات النقدية المقيدة، التغيرات في الالتزامات الناشئة عن أنشطة التمويل.", en: "Components of cash and equivalents reconciled to the SFP, restricted cash, and changes in liabilities arising from financing activities." },
    pitfalls: {
      ar: ["تصنيف عمليات التمويل ضمن التشغيل.", "تضمين السحب على المكشوف ضمن النقد بدون توافر شرط جزء من إدارة النقد."],
      en: ["Classifying financing items as operating.", "Including bank overdrafts within cash without meeting the cash-management criterion."],
    },
  },
  {
    code: "IAS 8",
    title: { ar: "السياسات والتقديرات والأخطاء", en: "Accounting Policies, Estimates and Errors" },
    summary: { ar: "متى يكون التطبيق بأثر رجعي أو بأثر مستقبلي.", en: "When to apply retrospectively vs prospectively." },
    scope: { ar: "يفرّق بين تغيير السياسة (تطبيق رجعي) وتغيير التقدير (مستقبلي) وتصحيح الأخطاء الجوهرية (رجعي مع إعادة عرض المقارنات).", en: "Distinguishes a policy change (retrospective), an estimate change (prospective) and correction of material errors (retrospective with restatement of comparatives)." },
    pitfalls: { ar: ["معاملة التقدير كأنه سياسة.", "إهمال إعادة بيان المقارنات."], en: ["Treating an estimate change as a policy change.", "Failing to restate comparatives."] },
  },
  {
    code: "IAS 10",
    title: { ar: "الأحداث اللاحقة لتاريخ التقرير", en: "Events after the Reporting Period" },
    summary: { ar: "التمييز بين الأحداث المعدِّلة وغير المعدِّلة.", en: "Distinguish adjusting vs non-adjusting events." },
    scope: { ar: "الأحداث المعدِّلة تُثبت في القوائم لأنها تؤكد ظروفاً موجودة بتاريخ التقرير (مثال: إفلاس عميل بعد التقرير يؤكد ديناً معدوماً). غير المعدِّلة (مثل حريق بعد التقرير) لا تُثبت لكن يفصح عنها إن كانت جوهرية.", en: "Adjusting events confirm conditions existing at the reporting date (e.g. customer bankruptcy after year-end confirms a bad debt). Non-adjusting events (e.g. post-year-end fire) are not recognised but disclosed if material." },
  },
  {
    code: "IAS 12",
    title: { ar: "ضرائب الدخل", en: "Income Taxes" },
    summary: { ar: "الضرائب الجارية والمؤجلة باستخدام طريقة الالتزام.", en: "Current and deferred tax using the liability method." },
    scope: { ar: "يشمل الضريبة الجارية وضريبة الدخل المؤجلة الناتجة عن الفروق المؤقتة بين القيمة الدفترية والأساس الضريبي للأصول والالتزامات وخسائر مرحَّلة قابلة للاستفادة منها.", en: "Covers current tax and deferred tax arising from temporary differences between carrying amounts and tax bases, and carry-forward losses usable in the future." },
    measurement: { ar: "ضريبة مؤجلة = الفرق المؤقت × معدل الضريبة المتوقع عند العكس. التزام مؤجل يُثبت دائماً؛ الأصل المؤجل يُثبت فقط بقدر احتمال توفر أرباح مستقبلية كافية. لا تُخصم الضرائب المؤجلة لأنها بدون قيمة زمنية.", en: "Deferred tax = temporary difference × enacted/substantively-enacted tax rate at reversal. Deferred liability always recognised; deferred asset recognised only to the extent of probable future taxable profits. Not discounted." },
    example: { ar: "إهلاك دفتري 100 وضريبي 150 → فرق مؤقت 50 × 22.5% = 11.25 التزام ضريبي مؤجل.", en: "Book depreciation 100, tax depreciation 150 → temporary difference 50 × 22.5% = 11.25 deferred tax liability." },
    pitfalls: { ar: ["نسيان إثبات الضريبة على بنود الدخل الشامل الآخر ضمن نفس البند.", "خصم الضريبة المؤجلة."], en: ["Forgetting backward tracing for OCI items.", "Discounting deferred tax."] },
  },
  {
    code: "IAS 16",
    title: { ar: "الممتلكات والآلات والمعدات", en: "Property, Plant & Equipment" },
    summary: { ar: "الإثبات والقياس والإهلاك للأصول الثابتة المادية.", en: "Recognition, measurement and depreciation of tangible non-current assets." },
    scope: { ar: "الأصول المحتفظ بها للاستخدام في الإنتاج أو تقديم الخدمات أو الإيجار أو الأغراض الإدارية ولفترة تتجاوز سنة. لا يشمل الأصول البيولوجية المرتبطة بنشاط زراعي ولا الموارد المعدنية والنفطية.", en: "Assets held for use in production, services, rental, or admin purposes for more than one period. Excludes biological assets and mineral/petroleum resources." },
    measurement: {
      ar: "الإثبات الأولي بالتكلفة = ثمن الشراء + الرسوم + التركيب + الاختبار + التكاليف المباشرة + تكلفة الإزالة المخصومة. القياس اللاحق: نموذج التكلفة (التكلفة − إهلاك متراكم − هبوط) أو نموذج إعادة التقييم (قيمة عادلة بتاريخ إعادة التقييم − إهلاك متراكم). الإهلاك = قسط ثابت أو متناقص أو وحدات إنتاج، بدءاً من تاريخ التشغيل وحتى نهاية العمر الإنتاجي مع قيمة متبقية. مراجعة العمر الإنتاجي والطريقة سنوياً (تغيير تقدير).",
      en: "Initial cost = purchase price + duties + installation + testing + directly attributable costs + discounted decommissioning cost. Subsequent: cost model (cost − accumulated depreciation − impairment) or revaluation model (FV at revaluation date − subsequent depreciation). Depreciation is straight-line, diminishing balance, or units-of-production, from commissioning until end of useful life with residual value. Review useful life and method annually (change of estimate).",
    },
    example: { ar: "خط إنتاج 500,000 تكلفة + 25,000 نقل + 15,000 تركيب + 10,000 تكلفة إزالة مخصومة = 550,000. عمر إنتاجي 10 سنوات → إهلاك سنوي 55,000.", en: "Production line 500,000 + 25,000 freight + 15,000 installation + 10,000 discounted decommissioning = 550,000. UL 10 yrs → annual depreciation 55,000." },
    pitfalls: { ar: ["إضافة تكاليف تدريب أو افتتاح للأصل.", "تأجيل بدء الإهلاك حتى الاستخدام الفعلي بدلاً من الجاهزية.", "عدم فصل المكونات ذات الأعمار المختلفة."], en: ["Capitalising training or opening costs.", "Postponing depreciation past readiness-for-use.", "Failing to componentise parts with different useful lives."] },
    related: ["IAS 36", "IAS 23", "IFRS 5"],
  },
  {
    code: "IAS 19",
    title: { ar: "منافع الموظفين", en: "Employee Benefits" },
    summary: { ar: "محاسبة المنافع قصيرة وطويلة الأجل ومنافع ما بعد التوظيف.", en: "Accounting for short-term, long-term and post-employment benefits." },
    scope: { ar: "يشمل الأجور، الإجازات المدفوعة، المكافآت، خطط التقاعد ذات المساهمة المحددة والمنافع المحددة، ومنافع نهاية الخدمة.", en: "Wages, paid leave, bonuses, defined-contribution and defined-benefit pensions, and termination benefits." },
    measurement: { ar: "خطط المساهمة المحددة: مصروف بمقدار المساهمة. خطط المنافع المحددة: قياس الالتزام بطريقة وحدة الائتمان المتوقعة (PUC) مع افتراضات اكتوارية (معدل الخصم = عائد سندات الشركات عالية الجودة، نمو الأجور، التضخم، الوفيات). الفروقات الاكتوارية تُسجل في الدخل الشامل الآخر ولا تُعاد إلى الأرباح.", en: "DC plans: expense the contribution. DB plans: measure obligation via Projected Unit Credit (PUC) with actuarial assumptions (discount = high-quality corporate bond yield, salary growth, inflation, mortality). Actuarial remeasurements go to OCI and are not recycled." },
    pitfalls: { ar: ["استخدام معدل خصم غير مناسب للعملة.", "تجاهل خصم الإجازات طويلة الأجل."], en: ["Using a discount rate inconsistent with the obligation's currency.", "Failing to discount long-term leave."] },
  },
  {
    code: "IAS 20",
    title: { ar: "المنح الحكومية", en: "Government Grants" },
    summary: { ar: "إثبات المنح بصورة منهجية على مدى فترات الاعتراف بالتكاليف.", en: "Recognise grants systematically over the periods costs are recognised." },
    scope: { ar: "المنح المرتبطة بالأصول تُعرض كإيراد مؤجل أو تُخصم من تكلفة الأصل. المنح المرتبطة بالدخل تُعرض كإيراد منفصل أو تُخصم من المصروف المرتبط.", en: "Asset-related grants presented as deferred income or netted against asset cost. Income-related grants presented as separate income or deducted from the related expense." },
  },
  {
    code: "IAS 21",
    title: { ar: "آثار التغيرات في أسعار الصرف", en: "The Effects of Changes in Foreign Exchange Rates" },
    summary: { ar: "العملة الوظيفية وعملة العرض ومعالجة فروق الصرف.", en: "Functional currency, presentation currency and FX differences." },
    scope: { ar: "العملة الوظيفية: عملة البيئة الاقتصادية الأساسية. البنود النقدية يعاد تقييمها بالسعر الختامي وتُسجل الفروق في الأرباح. البنود غير النقدية بالتكلفة تبقى بالسعر التاريخي. ترجمة العمليات الأجنبية للقوائم المجمعة: الأصول/الالتزامات بسعر الإقفال، الإيرادات/المصروفات بسعر المعاملة (أو متوسط)، وفروق الترجمة في الدخل الشامل.", en: "Functional currency = primary economic environment. Monetary items retranslated at closing rate, differences to P&L. Non-monetary cost items kept at historical rate. Translating foreign operations: assets/liabilities at closing rate, revenues/expenses at transaction (or average), translation differences to OCI." },
  },
  {
    code: "IAS 23",
    title: { ar: "تكاليف الاقتراض", en: "Borrowing Costs" },
    summary: { ar: "رسملة تكاليف الاقتراض المرتبطة بأصل مؤهل.", en: "Capitalise borrowing costs directly attributable to a qualifying asset." },
    measurement: { ar: "للقروض المخصصة: التكاليف الفعلية − دخل استثمار مؤقت. للقروض العامة: متوسط مرجح لمعدل الاقتراض × النفقات المتراكمة. الرسملة تبدأ مع بدء النفقات والأنشطة وتنتهي بانتهاء الإعداد الجوهري للاستخدام.", en: "Specific borrowings: actual costs − temporary investment income. General borrowings: weighted-average borrowing rate × accumulated expenditures. Capitalisation begins when expenditures and activities start and ends when substantially ready for intended use." },
  },
  {
    code: "IAS 24",
    title: { ar: "إفصاحات الأطراف ذات العلاقة", en: "Related Party Disclosures" },
    summary: { ar: "تحديد الأطراف ذات العلاقة وطبيعة المعاملات معها.", en: "Identify related parties and the nature of transactions with them." },
  },
  {
    code: "IAS 27",
    title: { ar: "القوائم المالية المستقلة", en: "Separate Financial Statements" },
    summary: { ar: "محاسبة الاستثمارات في القوائم المستقلة (تكلفة أو قيمة عادلة أو حقوق ملكية).", en: "Account for investments in separate statements (cost, FV or equity method)." },
  },
  {
    code: "IAS 28",
    title: { ar: "الاستثمار في الشركات الزميلة والمشاريع المشتركة", en: "Investments in Associates and Joint Ventures" },
    summary: { ar: "طريقة حقوق الملكية ومتى تتوقف.", en: "Equity method application and when to discontinue." },
    measurement: { ar: "الإثبات الأولي بالتكلفة، ثم زيادة/نقص بحصة المستثمر من أرباح/خسائر المستثمر فيه، وتخفيض بتوزيعات الأرباح المستلمة. تُختبر للهبوط وفق IAS 36.", en: "Initial recognition at cost; subsequent share of investee profit/loss adjusts the carrying amount; dividends received reduce it. Impairment-tested under IAS 36." },
  },
  {
    code: "IAS 29",
    title: { ar: "التقارير المالية في الاقتصادات ذات التضخم المفرط", en: "Financial Reporting in Hyperinflationary Economies" },
    summary: { ar: "إعادة بيان القوائم بوحدة قياس جارية بتاريخ التقرير.", en: "Restate statements in the measuring unit current at the reporting date." },
  },
  {
    code: "IAS 32",
    title: { ar: "الأدوات المالية: العرض", en: "Financial Instruments: Presentation" },
    summary: { ar: "تصنيف الأدوات إلى التزام أو حقوق ملكية والمقاصة.", en: "Classify instruments as liability or equity, and offsetting rules." },
    scope: { ar: "التصنيف الجوهري: التزام تعاقدي بتقديم نقدية = التزام مالي. أداة قابلة للتحويل تحتوي على مكونين (التزام + حقوق ملكية) تُفصَل وفق طريقة المكون المتبقي.", en: "Substance over form: contractual obligation to deliver cash = financial liability. A convertible has two components (liability + equity) split using the residual method." },
  },
  {
    code: "IAS 33",
    title: { ar: "ربحية السهم", en: "Earnings per Share" },
    summary: { ar: "حساب EPS الأساسي والمخفّض.", en: "Compute basic and diluted EPS." },
    measurement: { ar: "EPS الأساسي = صافي الربح للمساهمين العاديين ÷ المتوسط المرجح لعدد الأسهم العادية. المخفّض يأخذ في الحسبان جميع الأدوات المخففة المحتملة (خيارات، تحويلية، حقوق).", en: "Basic EPS = net profit attributable to ordinary shareholders ÷ weighted-average ordinary shares. Diluted EPS includes all potential dilutive instruments (options, convertibles, warrants)." },
  },
  {
    code: "IAS 34",
    title: { ar: "التقارير المالية المرحلية", en: "Interim Financial Reporting" },
    summary: { ar: "محتوى التقارير الربعية وأسس قياسها.", en: "Content and measurement basis for interim reports." },
  },
  {
    code: "IAS 36",
    title: { ar: "الهبوط في قيمة الأصول", en: "Impairment of Assets" },
    summary: { ar: "ضمان عدم تجاوز القيمة الدفترية للمبلغ القابل للاسترداد.", en: "Ensure carrying amount does not exceed recoverable amount." },
    measurement: { ar: "المبلغ القابل للاسترداد = الأعلى من القيمة العادلة − تكاليف البيع، وقيمة الاستخدام (= القيمة الحالية للتدفقات المستقبلية مخصومة بمعدل ما قبل الضريبة). للوحدات المولِّدة للنقد (CGUs) عند عدم إمكانية اختبار الأصل منفرداً. الشهرة لا تُختبر منفصلة بل عبر CGUs، ولا تُعكس خسائرها. باقي الأصول يمكن عكس الخسارة في حدود ما كان سيكون بدون الهبوط.",
      en: "Recoverable amount = higher of FV less costs of disposal and value in use (PV of pre-tax cash flows). Tested at CGU level when not testable in isolation. Goodwill tested at CGU level; its impairment cannot be reversed. For other assets, reversal is limited to the carrying amount that would have existed without impairment." },
    example: { ar: "خط إنتاج قيمته الدفترية 800، قيمة عادلة ناقصاً تكاليف البيع 600، قيمة الاستخدام 720 → القابل للاسترداد 720 → خسارة هبوط 80.", en: "Production line CA 800, FVLCD 600, VIU 720 → recoverable 720 → impairment loss 80." },
  },
  {
    code: "IAS 37",
    title: { ar: "المخصصات والالتزامات والأصول المحتملة", en: "Provisions, Contingent Liabilities and Contingent Assets" },
    summary: { ar: "ثلاثة شروط للاعتراف بالمخصص.", en: "Three conditions to recognise a provision." },
    scope: { ar: "يُعترف بالمخصص عند: التزام حالي (قانوني أو ضمني) ناتج عن حدث ماضٍ + احتمال تدفق منافع اقتصادية + إمكانية تقدير المبلغ بشكل موثوق. تُقاس بأفضل تقدير للنفقة المطلوبة لتسوية الالتزام، مع خصم زمني للالتزامات طويلة الأجل.", en: "Recognise a provision when: present obligation (legal/constructive) from a past event + probable outflow + reliable estimate. Measured at best estimate of expenditure to settle, with time-value discounting for long-term items." },
    pitfalls: { ar: ["إثبات مخصصات لخسائر تشغيلية مستقبلية (محظور).", "تجاهل الالتزامات الضمنية الناشئة من ممارسات الإدارة."], en: ["Provisioning for future operating losses (prohibited).", "Ignoring constructive obligations arising from management practice."] },
  },
  {
    code: "IAS 38",
    title: { ar: "الأصول غير الملموسة", en: "Intangible Assets" },
    summary: { ar: "الاعتراف والقياس للأصول غير الملموسة المحددة الهوية.", en: "Recognition and measurement of identifiable intangibles." },
    measurement: { ar: "البحث: مصروف. التطوير: يُرسمل عند استيفاء 6 شروط (PIRATE): جدوى فنية، نية الإكمال، قدرة الاستخدام/البيع، منافع مستقبلية، توفر الموارد، قياس موثوق. القياس اللاحق: التكلفة أو إعادة التقييم (إذا توفر سوق نشط — نادر). العمر محدد → إطفاء؛ غير محدد → اختبار هبوط سنوي.", en: "Research = expense. Development = capitalise when 6 criteria (PIRATE) are met: technical feasibility, intent to complete, ability to use/sell, future benefits, available resources, reliable measurement. Subsequent: cost or revaluation (active market — rare). Finite life → amortise; indefinite → annual impairment test." },
  },
  {
    code: "IAS 40",
    title: { ar: "العقارات الاستثمارية", en: "Investment Property" },
    summary: { ar: "أرض/مبنى مملوك لتحقيق دخل إيجار أو نمو رأسمالي.", en: "Land/building held to earn rentals or for capital appreciation." },
    measurement: { ar: "نموذج التكلفة (مع إفصاح القيمة العادلة) أو نموذج القيمة العادلة (تغيرات في الأرباح، بدون إهلاك).", en: "Cost model (with FV disclosure) or fair value model (changes in P&L, no depreciation)." },
  },
  {
    code: "IAS 41",
    title: { ar: "الزراعة", en: "Agriculture" },
    summary: { ar: "قياس الأصول البيولوجية بالقيمة العادلة ناقصاً تكاليف البيع.", en: "Measure biological assets at FV less costs to sell." },
  },
  {
    code: "IFRS 1",
    title: { ar: "تطبيق IFRS لأول مرة", en: "First-time Adoption of IFRS" },
    summary: { ar: "كيفية الانتقال من المعايير المحلية إلى IFRS.", en: "How to transition from local GAAP to IFRS." },
    scope: { ar: "تحديد تاريخ الانتقال (بداية أقدم فترة معروضة)، إعداد ميزانية افتتاحية وفق IFRS، تطبيق إعفاءات اختيارية واستثناءات إلزامية، إعادة بيان المقارنات والإفصاح عن مطابقة حقوق الملكية والربح.", en: "Identify transition date (start of earliest comparative period), prepare an opening IFRS SFP, apply optional exemptions and mandatory exceptions, restate comparatives, and disclose reconciliations of equity and profit." },
  },
  {
    code: "IFRS 2",
    title: { ar: "الدفع على أساس الأسهم", en: "Share-based Payment" },
    summary: { ar: "محاسبة المعاملات المسددة بأدوات حقوق ملكية أو نقد مرتبط بسعر السهم.", en: "Account for equity-settled or cash-settled share-based transactions." },
    measurement: { ar: "تسوية حقوق ملكية: قياس بالقيمة العادلة بتاريخ المنح، توزع المصروف على فترة الاستحقاق. تسوية نقدية: قياس بالقيمة العادلة بتاريخ التقرير حتى التسوية مع إعادة قياس.", en: "Equity-settled: FV at grant date, expensed over vesting period. Cash-settled: FV remeasured each reporting date until settlement." },
  },
  {
    code: "IFRS 3",
    title: { ar: "اندماج الأعمال", en: "Business Combinations" },
    summary: { ar: "طريقة الاستحواذ والشهرة.", en: "Acquisition method and goodwill." },
    measurement: { ar: "خطوات: تحديد المستحوذ، تاريخ الاستحواذ، قياس المقابل المحوّل، التعرف على الأصول/الالتزامات بالقيمة العادلة، الاعتراف بالشهرة = المقابل + حصص غير مسيطرة + قيمة عادلة لحصة سابقة − صافي الأصول المُعرَّفة. الشهرة لا تُطفأ بل تُختبر للهبوط سنوياً.", en: "Steps: identify acquirer, acquisition date, measure consideration transferred, recognise identifiable assets/liabilities at FV, recognise goodwill = consideration + NCI + FV of previously held interest − net identifiable assets. Goodwill is not amortised; tested for impairment annually." },
  },
  {
    code: "IFRS 5",
    title: { ar: "الأصول غير المتداولة المحتفظ بها للبيع", en: "Non-current Assets Held for Sale and Discontinued Operations" },
    summary: { ar: "تصنيف منفصل للأصول التي يخطط للتخلص منها.", en: "Separately classify assets planned for disposal." },
    measurement: { ar: "تقاس بالأقل من القيمة الدفترية والقيمة العادلة ناقصاً تكاليف البيع، يتوقف الإهلاك، يُعرض ضمن المتداول. العمليات المتوقفة تعرض في سطر منفصل بقائمة الدخل.", en: "Measured at the lower of carrying amount and FV less costs to sell, depreciation stops, presented as current. Discontinued operations shown as a separate line in P&L." },
  },
  {
    code: "IFRS 6",
    title: { ar: "استكشاف وتقييم الموارد المعدنية", en: "Exploration for and Evaluation of Mineral Resources" },
    summary: { ar: "محاسبة مرحلة الاستكشاف والتقييم.", en: "Accounting for exploration and evaluation activities." },
  },
  {
    code: "IFRS 7",
    title: { ar: "الأدوات المالية: الإفصاحات", en: "Financial Instruments: Disclosures" },
    summary: { ar: "إفصاحات أهمية الأدوات المالية وطبيعة ودرجة المخاطر.", en: "Disclose significance of financial instruments and nature/extent of risks." },
  },
  {
    code: "IFRS 8",
    title: { ar: "القطاعات التشغيلية", en: "Operating Segments" },
    summary: { ar: "تحديد وعرض القطاعات وفق نهج الإدارة.", en: "Identify and report segments under the management approach." },
  },
  {
    code: "IFRS 9",
    title: { ar: "الأدوات المالية", en: "Financial Instruments" },
    summary: { ar: "التصنيف والقياس وخسائر الائتمان المتوقعة ومحاسبة التحوط.", en: "Classification, measurement, ECL and hedge accounting." },
    measurement: { ar: "التصنيف وفق اختبار SPPI ونموذج الأعمال: التكلفة المطفأة، القيمة العادلة من خلال OCI، أو من خلال الأرباح. نموذج ECL ثلاث مراحل: 12 شهراً، عمر الأداة بسبب زيادة جوهرية في المخاطر، الأصول المتعثرة. التحوط: تحوط القيمة العادلة، تحوط التدفقات النقدية، وتحوط صافي الاستثمار في عملية أجنبية.", en: "Classification via SPPI test and business model: amortised cost, FVOCI, or FVTPL. Three-stage ECL: 12-month, lifetime due to significant increase in credit risk, credit-impaired. Hedging: FV hedge, cash-flow hedge, net investment in foreign operation." },
  },
  {
    code: "IFRS 10",
    title: { ar: "القوائم المالية المجمعة", en: "Consolidated Financial Statements" },
    summary: { ar: "نموذج السيطرة الموحد لتحديد التابع.", en: "Single control model to identify a subsidiary." },
    scope: { ar: "السيطرة = السلطة + التعرض للعوائد المتغيرة + القدرة على التأثير في العوائد. تشمل الحقوق الفعلية، الحقوق الوقائية، وترتيبات تحكم de facto.", en: "Control = power + exposure to variable returns + ability to affect those returns. Includes substantive rights, protective rights, and de facto control." },
  },
  {
    code: "IFRS 11",
    title: { ar: "الترتيبات المشتركة", en: "Joint Arrangements" },
    summary: { ar: "التمييز بين العمليات المشتركة والمشاريع المشتركة.", en: "Distinguish joint operations from joint ventures." },
  },
  {
    code: "IFRS 12",
    title: { ar: "الإفصاح عن الحصص في المنشآت الأخرى", en: "Disclosure of Interests in Other Entities" },
    summary: { ar: "إفصاحات شاملة عن التابعة والمشاريع المشتركة والزميلة والمنشآت المهيكلة.", en: "Comprehensive disclosures on subsidiaries, JVs, associates and structured entities." },
  },
  {
    code: "IFRS 13",
    title: { ar: "قياس القيمة العادلة", en: "Fair Value Measurement" },
    summary: { ar: "تسلسل القياس (المستوى 1، 2، 3).", en: "Fair value hierarchy (Level 1, 2, 3)." },
    measurement: { ar: "القيمة العادلة = السعر المستلم لبيع أصل أو المدفوع لتحويل التزام في معاملة منظمة بين مشاركين في السوق بتاريخ القياس. مستوى 1: أسعار معلنة في أسواق نشطة. مستوى 2: مدخلات قابلة للملاحظة بشكل مباشر/غير مباشر. مستوى 3: مدخلات غير قابلة للملاحظة.", en: "FV = price received to sell an asset or paid to transfer a liability in an orderly transaction between market participants at the measurement date. Level 1: quoted prices in active markets. Level 2: observable inputs directly/indirectly. Level 3: unobservable inputs." },
  },
  {
    code: "IFRS 15",
    title: { ar: "الإيرادات من العقود مع العملاء", en: "Revenue from Contracts with Customers" },
    summary: { ar: "نموذج الخطوات الخمس.", en: "The five-step model." },
    scope: { ar: "1) تحديد العقد. 2) تحديد التزامات الأداء. 3) تحديد سعر المعاملة (مع المقابل المتغير، مكوّن التمويل، مقابل غير نقدي). 4) تخصيص السعر على الالتزامات وفق سعر البيع المستقل النسبي. 5) الاعتراف بالإيراد عند/خلال الوفاء بالتزام الأداء (نقل السيطرة). معالجة خاصة: الترخيص، إعادة الشراء، الضمانات، البيع بشرط التجربة.", en: "1) Identify the contract. 2) Identify performance obligations. 3) Determine transaction price (variable consideration, financing component, non-cash consideration). 4) Allocate price to obligations using relative stand-alone selling prices. 5) Recognise revenue at/over fulfilment of obligation (transfer of control). Special: licences, repurchases, warranties, sale with right of return." },
    example: { ar: "عقد سنوي 120,000 يتضمن منتج (سعر مستقل 80,000) وخدمة دعم سنوية (40,000) → المنتج يُعترف به عند التسليم، الدعم يوزع على 12 شهراً.", en: "Annual contract 120,000 with product (SSP 80,000) + 12-month support (40,000) → product recognised on delivery, support spread over 12 months." },
    pitfalls: { ar: ["دمج التزامات أداء يجب فصلها.", "تجاهل مكوّن التمويل الجوهري في العقود طويلة الأجل.", "خلط مفهوم نقل السيطرة مع نقل المخاطر."], en: ["Combining performance obligations that should be separated.", "Ignoring significant financing component in long-term contracts.", "Confusing transfer of control with risks-and-rewards."] },
  },
  {
    code: "IFRS 16",
    title: { ar: "عقود الإيجار", en: "Leases" },
    summary: { ar: "نموذج موحد للمستأجر يلزم بإثبات أصل حق الاستخدام والتزام الإيجار.", en: "Single lessee model: recognise a right-of-use asset and lease liability." },
    measurement: { ar: "المستأجر: ROU = القيمة الحالية لمدفوعات الإيجار + المدفوعات السابقة + التكاليف المباشرة + تكلفة الإزالة − حوافز. الالتزام يُقاس بالقيمة الحالية بمعدل الفائدة الضمني أو معدل الاقتراض الإضافي. الاستثناءات: إيجار قصير الأجل ≤12 شهراً، أصل منخفض القيمة. المؤجر: يحتفظ بنموذج تشغيلي/تمويلي.", en: "Lessee: ROU = PV of lease payments + prepayments + initial direct costs + decommissioning − incentives. Liability discounted at implicit rate or incremental borrowing rate. Exemptions: short-term ≤12m, low-value assets. Lessor: keeps operating/finance distinction." },
    example: { ar: "إيجار سيارة 5 سنوات بقسط سنوي 10,000، معدل اقتراض 8% → التزام ≈ 39,927، ROU ≈ 39,927، إهلاك سنوي 7,985.", en: "Car lease 5 yrs at 10,000/yr, IBR 8% → liability ≈ 39,927, ROU ≈ 39,927, annual depreciation 7,985." },
  },
  {
    code: "IFRS 17",
    title: { ar: "عقود التأمين", en: "Insurance Contracts" },
    summary: { ar: "نموذج عام (GMM) ونموذج تخصيص أقساط (PAA) للعقود قصيرة الأجل.", en: "General Measurement Model (GMM) and Premium Allocation Approach (PAA) for short-term contracts." },
  },
  {
    code: "IFRS 18",
    title: { ar: "العرض والإفصاح في القوائم المالية", en: "Presentation and Disclosure in Financial Statements" },
    summary: { ar: "يحل محل IAS 1 (نافذ من 2027) — يقدم فئات الدخل الجديدة (التشغيل، الاستثمار، التمويل) وقياسات الأداء الإدارية MPMs.", en: "Replaces IAS 1 (effective 2027) — introduces new income categories (operating, investing, financing) and Management-defined Performance Measures (MPMs)." },
  },
  {
    code: "IFRS 19",
    title: { ar: "إفصاحات الشركات التابعة دون مساءلة عامة", en: "Subsidiaries without Public Accountability: Disclosures" },
    summary: { ar: "إعفاءات إفصاح للتابعة التي تُدمَج في قوائم الأم المتوافقة مع IFRS.", en: "Disclosure relief for subsidiaries consolidated into IFRS-compliant parent statements." },
  },
];

// ---------------------------------------------------------------------------
// IPSAS — full active standards with deep explanations
// ---------------------------------------------------------------------------

const ipsasStandards: StandardItem[] = [
  {
    code: "الإطار المفاهيمي IPSAS",
    title: { ar: "الإطار المفاهيمي للتقارير المالية للقطاع العام", en: "Conceptual Framework for General Purpose Financial Reporting by Public Sector Entities" },
    summary: { ar: "الأساس النظري لتقارير القطاع العام مع تركيز مزدوج على المساءلة واتخاذ القرار.", en: "Theoretical foundation for public-sector reporting with dual focus on accountability and decision usefulness." },
    effective: "2014",
    scope: {
      ar: "يغطي القوائم المالية ذات الأغراض العامة (GPFRs) للجهات الحكومية والوحدات شبه الحكومية والمنظمات الدولية غير الربحية. مستخدموه الرئيسيون هم متلقو الخدمات (المواطنون)، مقدمو الموارد (دافعو الضرائب، الجهات المانحة)، وممثلوهم في المجالس التشريعية. يميز بين المعاملات التبادلية واللاتبادلية، ويعالج عناصر خاصة بالقطاع العام كالسلطة الضريبية والأصول التراثية والبنية التحتية والالتزامات الاجتماعية.",
      en: "Covers General Purpose Financial Reports (GPFRs) of governments, quasi-government bodies and international non-profit organisations. Primary users are service recipients (citizens), resource providers (taxpayers, donors), and their legislative representatives. Distinguishes exchange from non-exchange transactions and addresses public-sector-specific elements such as taxing power, heritage assets, infrastructure, and social obligations.",
    },
    recognition: {
      ar: "يُعترف بالعنصر عندما يستوفي تعريف الأصل/الالتزام ويوفر معلومات ملائمة تمثل الظاهرة بصدق. لا يشترط تدفق منافع اقتصادية بل يكفي إمكانية الخدمة (Service Potential) — أي قدرة الأصل على المساهمة في تحقيق أهداف الجهة الحكومية.",
      en: "Recognise when the item meets an element's definition and yields information that is relevant and faithfully represents the phenomenon. Economic benefits are not required; service potential (the asset's capacity to contribute to the entity's objectives) suffices.",
    },
    measurement: {
      ar: "أسس قياس متعددة: التكلفة التاريخية، تكلفة الاستبدال (الأنسب للأصول غير المولِّدة للنقد)، السعر السوقي، صافي القيمة القابلة للتحقق، القيمة الحالية للتدفقات النقدية، تكلفة الافتراض (Assumption Cost). اختيار الأساس يعتمد على أهداف التقرير والخصائص النوعية.",
      en: "Multiple measurement bases: historical cost, replacement cost (most relevant for non-cash-generating assets), market value, net selling price, present value of cash flows, assumption cost. Basis selected in line with reporting objectives and qualitative characteristics.",
    },
    disclosure: {
      ar: "GPFRs تتجاوز القوائم المالية لتشمل تقارير الأداء الخدمي، الاستدامة المالية طويلة الأجل، ومعلومات مقارنة الموازنة بالفعلي.",
      en: "GPFRs go beyond financial statements to include service performance information, long-term fiscal sustainability, and budget vs actual data.",
    },
    example: {
      ar: "طريق سريع مموّل من الضرائب لا يولد تدفقات نقدية مباشرة لكنه يوفر إمكانية خدمة كبيرة → يُعترف به كأصل بنية تحتية ويُقاس بالتكلفة التاريخية أو تكلفة استبدال مهلكة.",
      en: "A tax-funded highway generates no direct cash flows but provides substantial service potential → recognised as infrastructure asset measured at historical cost or depreciated replacement cost.",
    },
    pitfalls: {
      ar: ["الخلط بين مستخدمي القطاع الخاص (المستثمرين) ومستخدمي القطاع العام (المواطنين)", "إهمال إمكانية الخدمة كأساس للاعتراف بالأصل", "قصر الإفصاح على القوائم المالية فقط دون تقارير الأداء الخدمي"],
      en: ["Confusing private-sector users (investors) with public-sector users (citizens)", "Ignoring service potential as an asset recognition basis", "Restricting disclosure to financial statements without service performance reports"],
    },
  },
  {
    code: "IPSAS 1",
    title: { ar: "عرض القوائم المالية", en: "Presentation of Financial Statements" },
    summary: { ar: "هيكل القوائم المالية الكاملة للجهة الحكومية.", en: "Structure of a public-sector entity's complete financial statements." },
    scope: {
      ar: "خمس قوائم أساسية: (1) قائمة المركز المالي، (2) قائمة الأداء المالي، (3) قائمة التغيرات في صافي الأصول/حقوق الملكية، (4) قائمة التدفقات النقدية، (5) مقارنة الموازنة بالتنفيذ (عند تطبيق IPSAS 24)، بالإضافة إلى الإيضاحات وملخص السياسات المحاسبية الجوهرية.",
      en: "Five primary statements: (1) statement of financial position, (2) statement of financial performance, (3) statement of changes in net assets/equity, (4) cash flow statement, (5) comparison of budget and actual (when IPSAS 24 applies), plus notes and summary of significant accounting policies.",
    },
    recognition: {
      ar: "أساس الاستحقاق مطلوب. مبدأ الاستمرارية (Going Concern) يُطبق مع تكييف: قد تكون الجهة الحكومية مستمرة حتى مع عجز مستمر بسبب قدرتها على فرض الضرائب أو الحصول على تمويل حكومي.",
      en: "Accrual basis required. Going concern applied with adaptation: a public entity may continue despite ongoing deficits due to its taxing power or access to government funding.",
    },
    measurement: {
      ar: "التوافق المستمر مع IPSAS بشكل صريح وغير متحفظ. الإفصاح عن الحكم في تطبيق السياسات وأسباب أي تراجع (departure) نادر في حالات استثنائية جداً.",
      en: "Explicit, unreserved statement of compliance with IPSAS. Disclose judgements in applying policies and the rare exceptional departures.",
    },
    disclosure: {
      ar: "الحد الأدنى: تصنيف الأصول/الالتزامات إلى متداولة وغير متداولة، عرض حقوق المشاركين، الإفصاحات المقارنة، اسم الجهة، تاريخ التقرير، عملة العرض، مستوى التقريب.",
      en: "Minimum: current/non-current classification, controlling interests, comparative figures, entity name, reporting date, presentation currency, level of rounding.",
    },
    example: {
      ar: "وزارة الصحة تقدم قوائمها المجمعة مع كافة المستشفيات التابعة، وتصنف الأدوية ضمن المخزون المتداول، والمباني ضمن الممتلكات غير المتداولة.",
      en: "A Ministry of Health presents consolidated statements including all subsidiary hospitals, classifying pharmaceuticals as current inventory and buildings as non-current PPE.",
    },
    pitfalls: {
      ar: ["الاكتفاء بأربع قوائم دون قائمة مقارنة الموازنة", "عدم الإفصاح الصريح عن التوافق مع IPSAS", "الخلط بين حقوق المشاركين وصافي الأصول"],
      en: ["Presenting only four statements without budget comparison", "Missing explicit IPSAS compliance statement", "Confusing controlling interests with net assets"],
    },
    related: ["IPSAS 24", "IPSAS 33"],
  },
  {
    code: "IPSAS 2",
    title: { ar: "قائمة التدفقات النقدية", en: "Cash Flow Statements" },
    summary: { ar: "تصنيف تدفقات القطاع العام إلى تشغيلية واستثمارية وتمويلية.", en: "Classify public-sector flows into operating, investing and financing." },
    scope: { ar: "إلزامية لجميع الجهات المطبقة لأساس الاستحقاق. تشمل النقد وما في حكمه (استثمارات قصيرة عالية السيولة، إيداعات قصيرة).", en: "Mandatory for all accrual-basis entities. Covers cash and cash equivalents (highly-liquid short-term investments and deposits)." },
    recognition: { ar: "أنشطة تشغيلية: الضرائب المحصلة، رسوم الخدمات، مدفوعات الأجور، مدفوعات الموردين. أنشطة استثمارية: شراء/بيع البنية التحتية والاستثمارات. أنشطة تمويلية: القروض الحكومية، السندات، سداد الديون، تحويلات من الحكومة المركزية.", en: "Operating: taxes collected, service fees, salary payments, supplier payments. Investing: purchase/sale of infrastructure and investments. Financing: government loans, bonds, debt repayments, transfers from central government." },
    measurement: { ar: "طريقة مباشرة مُشجَّعة (إفصاح فئات المقبوضات والمدفوعات) أو طريقة غير مباشرة. الفوائد والتوزيعات تُصنّف باتساق كتشغيلية أو استثمارية.", en: "Direct method encouraged (disclose gross classes of receipts/payments) or indirect method. Interest and dividends consistently classified as operating or investing." },
    disclosure: { ar: "الإفصاح عن مكونات النقد وما في حكمه، تسوية مع قائمة المركز المالي، والمعاملات غير النقدية الجوهرية (كتحويل أصول أو مقايضات).", en: "Disclose components of cash and equivalents, reconciliation to statement of financial position, and material non-cash transactions (asset transfers, swaps)." },
    example: { ar: "بلدية استلمت منحة رأسمالية 10 مليون لشراء معدات → مقبوض في التمويلي، مدفوع في الاستثماري. رسوم النظافة المحصلة تشغيلية، وسداد قسط قرض تمويلي.", en: "A municipality receives a 10M capital grant to buy equipment → inflow in financing, outflow in investing. Sanitation fees are operating; loan repayment is financing." },
    pitfalls: { ar: ["إدراج التحويلات بين الوحدات الحكومية كتدفقات خارجية", "الخلط بين النقد وما في حكمه والاستثمارات قصيرة الأجل", "تصنيف غير متسق للفوائد بين السنوات"], en: ["Treating intra-government transfers as external flows", "Confusing cash equivalents with short-term investments", "Inconsistent classification of interest between periods"] },
  },
  {
    code: "IPSAS 3",
    title: { ar: "السياسات المحاسبية والتغيرات في التقديرات المحاسبية والأخطاء", en: "Accounting Policies, Changes in Accounting Estimates and Errors" },
    summary: { ar: "التمييز بين تغيّر السياسة، تغيّر التقدير، وتصحيح الخطأ مع أثرها المحاسبي المختلف.", en: "Distinguish policy changes, estimate changes, and error corrections with different accounting effects." },
    scope: { ar: "يطبَّق على اختيار وتغيير السياسات المحاسبية، معالجة تغيرات التقديرات، وتصحيح أخطاء الفترات السابقة في جهات القطاع العام.", en: "Applies to selecting and changing accounting policies, treating estimate changes, and correcting prior-period errors in public-sector entities." },
    recognition: { ar: "تغيّر السياسة: تطبيق بأثر رجعي وإعادة عرض المقارنات. تغيّر التقدير: تطبيق مستقبلي فقط. تصحيح الخطأ الجوهري: إعادة عرض بأثر رجعي مع تعديل الأرصدة الافتتاحية.", en: "Policy change: retrospective, restate comparatives. Estimate change: prospective only. Material error: retrospective restatement with opening-balance adjustment." },
    measurement: { ar: "التعديل الرجعي يتم عن طريق أقدم فترة معروضة عملياً. عدم الإمكانية العملية (Impracticability) يسمح بتطبيق مستقبلي مع إفصاح مبرر.", en: "Retrospective adjustment through the earliest practicable period. Impracticability allows prospective application with justified disclosure." },
    disclosure: { ar: "الإفصاح عن طبيعة التغيّر، أسبابه، مبالغ التعديل لكل بند متأثر، وأثره على السنوات المقارنة.", en: "Disclose nature and reasons of change, adjustment amounts for each affected line, and impact on comparative years." },
    example: { ar: "بلدية غيّرت طريقة إهلاك المباني من القسط الثابت إلى المتناقص → تغيّر تقدير (مستقبلي). أما تحوّل من التكلفة إلى إعادة التقييم للأصول → تغيّر سياسة (بأثر رجعي).", en: "A municipality switches building depreciation from straight-line to reducing-balance → estimate change (prospective). Moving from cost to revaluation model → policy change (retrospective)." },
    pitfalls: { ar: ["معاملة تغيّر التقدير كتغيير سياسة", "إغفال التمييز بين خطأ جوهري وغير جوهري", "عدم إعادة عرض المقارنات عند تصحيح الأخطاء"], en: ["Treating estimate changes as policy changes", "Failing to distinguish material vs immaterial errors", "Not restating comparatives when correcting errors"] },
  },
  {
    code: "IPSAS 4",
    title: { ar: "آثار التغيرات في أسعار صرف العملات الأجنبية", en: "The Effects of Changes in Foreign Exchange Rates" },
    summary: { ar: "معالجة المعاملات بالعملات الأجنبية وترجمة العمليات الأجنبية.", en: "Account for foreign currency transactions and translation of foreign operations." },
    scope: { ar: "معاملات الجهة الحكومية بالعملات الأجنبية (منح، قروض، مشتريات)، ترجمة الوحدات الأجنبية (سفارات، بعثات، فروع خارجية).", en: "Public-entity foreign currency transactions (grants, loans, purchases), translation of foreign operations (embassies, missions, overseas branches)." },
    recognition: { ar: "المعاملة تُثبت بالسعر السائد عند التاريخ. البنود النقدية تُعاد ترجمتها بسعر الإقفال، وغير النقدية بالتكلفة التاريخية بسعرها الأصلي أو بسعر تاريخ إعادة التقييم إن كانت بالقيمة العادلة.", en: "Transaction recorded at spot rate on date. Monetary items retranslated at closing rate; non-monetary items at cost use original rate, or at fair-value revaluation date if measured at FV." },
    measurement: { ar: "فروق الصرف على البنود النقدية تُثبت في فائض/عجز الفترة. فروق ترجمة العمليات الأجنبية تُدرج في صافي الأصول/حقوق الملكية إلى حين استبعاد العملية.", en: "Exchange differences on monetary items go to surplus/deficit. Translation differences of foreign operations go to net assets/equity until disposal." },
    disclosure: { ar: "مبلغ فروق الصرف المعترف بها في الفائض/العجز، تلك في صافي الأصول، والعملة الوظيفية إن اختلفت عن العملة العرض.", en: "Amount of exchange differences in surplus/deficit, those in net assets, and functional currency if different from presentation currency." },
    example: { ar: "سفارة تستلم موازنتها بالدولار وتنفق باليورو → تُترجم دوريّاً بسعر متوسط للمصروفات وسعر الإقفال للأرصدة، وفروق الترجمة في صافي الأصول.", en: "An embassy funded in USD but spending in EUR → translated periodically using average rate for expenses and closing rate for balances, with translation differences in net assets." },
    pitfalls: { ar: ["إعادة ترجمة البنود غير النقدية بسعر الإقفال", "إدراج فروق ترجمة العمليات الأجنبية في الفائض بدلاً من صافي الأصول", "إهمال تحديد العملة الوظيفية للوحدة الأجنبية"], en: ["Retranslating non-monetary items at closing rate", "Recording foreign-operation translation differences in surplus instead of net assets", "Failing to determine the foreign operation's functional currency"] },
  },
  {
    code: "IPSAS 5",
    title: { ar: "تكاليف الاقتراض", en: "Borrowing Costs" },
    summary: { ar: "خيار المصروف الفوري أو الرسملة على الأصول المؤهلة.", en: "Option to expense immediately or capitalise on qualifying assets." },
    scope: { ar: "تكاليف الفوائد والعمولات المرتبطة بقروض الجهة الحكومية (سندات سيادية، قروض دولية، تسهيلات بنكية) الموجّهة لتمويل أصول مؤهلة (بنية تحتية، مستشفيات، مدارس).", en: "Interest and fees on public borrowings (sovereign bonds, international loans, banking facilities) financing qualifying assets (infrastructure, hospitals, schools)." },
    recognition: { ar: "الأسلوب المعياري: مصروف فوري. الأسلوب البديل المسموح به: رسملة تكاليف الاقتراض المنسوبة مباشرة لاقتناء أو إنشاء أصل مؤهل خلال فترة التجهيز.", en: "Benchmark: expense immediately. Allowed alternative: capitalise borrowing costs directly attributable to acquisition/construction of a qualifying asset during preparation period." },
    measurement: { ar: "الرسملة تبدأ عند اجتماع (نفقات + تكاليف اقتراض + أنشطة تجهيز)، تُوقف مؤقتاً أثناء التوقفات الطويلة، وتنتهي عند اكتمال الأصل بشكل جوهري.", en: "Capitalisation starts when expenditures + borrowing costs + preparation activities coincide, suspends during extended interruptions, and ends when asset is substantially complete." },
    disclosure: { ar: "السياسة المتبعة، مبلغ تكاليف الاقتراض المرسملة، ومعدل الرسملة المستخدم.", en: "Policy adopted, amount of borrowing costs capitalised, and capitalisation rate used." },
    example: { ar: "قرض 100 مليون بفائدة 6% لتمويل مستشفى تستغرق 3 سنوات → رسملة 6 مليون سنوياً على تكلفة المستشفى، ثم إهلاك ضمن الأصل عند التشغيل.", en: "A 100M loan at 6% funding a hospital taking 3 years → capitalise 6M annually to hospital cost, then depreciate with the asset when in service." },
    pitfalls: { ar: ["الرسملة أثناء التوقف الطويل للتنفيذ", "خلط تكاليف الاقتراض العامة بالخاصة دون تخصيص", "استمرار الرسملة بعد الاكتمال الجوهري"], en: ["Capitalising during extended stoppages", "Mixing general and specific borrowings without allocation", "Continuing capitalisation past substantial completion"] },
  },
  {
    code: "IPSAS 9",
    title: { ar: "الإيراد من المعاملات التبادلية", en: "Revenue from Exchange Transactions" },
    summary: { ar: "الإيراد من بيع السلع وتقديم الخدمات والفوائد والعوائد والتوزيعات بمقابل مكافئ.", en: "Revenue from sale of goods, services, interest, royalties, and dividends with equivalent consideration." },
    scope: { ar: "المعاملات التي تحصل فيها الجهة الحكومية على مقابل يقارب القيمة العادلة (رسوم خدمات، إيجارات، مبيعات مطبوعات، بيع نفايات).", en: "Transactions where the public entity receives approximately fair-value consideration (service fees, rentals, publication sales, waste sales)." },
    recognition: { ar: "بيع سلع: نقل المخاطر والمنافع + عدم الاحتفاظ بالإدارة الفعالة + قياس موثوق + احتمال تدفق منافع + قياس التكاليف. تقديم خدمات: طريقة نسبة الإتمام إن أمكن قياس النتيجة بموثوقية.", en: "Goods: risks/rewards transferred + no continuing managerial involvement + reliable measurement + probable inflow + costs measurable. Services: percentage of completion when outcome reliably measurable." },
    measurement: { ar: "بالقيمة العادلة للمقابل المستلم أو المستحق بعد خصم الحسومات التجارية. المعاملات المؤجلة تُخصم بمعدل السوق لعزل مكوّن التمويل.", en: "Fair value of consideration received/receivable net of trade discounts. Deferred consideration discounted at market rate to separate financing component." },
    disclosure: { ar: "السياسات المحاسبية، مبلغ كل فئة إيراد جوهرية (رسوم، إيجارات، فوائد)، ومبلغ الإيراد من تبادل السلع بالخدمات.", en: "Accounting policies, amount of each material revenue class (fees, rentals, interest), and revenue from exchanges of goods for services." },
    example: { ar: "بلدية تؤجر قاعة أفراح بـ 20 ألف شهرياً → إيراد شهري 20 ألف بأساس الاستحقاق. رسوم إصدار رخصة بناء تعالج كإيراد عند تقديم الخدمة الفعلية.", en: "A municipality rents a hall at 20K/month → 20K monthly revenue on accrual. Building permit fees recognised when service actually rendered." },
    pitfalls: { ar: ["خلط الإيراد التبادلي مع الإيراد اللاتبادلي (IPSAS 23)", "الاعتراف بالإيراد فور الاستلام النقدي دون تقديم الخدمة", "عدم فصل مكوّن التمويل في المعاملات المؤجلة"], en: ["Confusing exchange with non-exchange revenue (IPSAS 23)", "Recognising revenue on cash receipt before service rendered", "Failing to separate financing component in deferred transactions"] },
    related: ["IPSAS 23"],
  },
  {
    code: "IPSAS 12",
    title: { ar: "المخزون", en: "Inventories" },
    summary: { ar: "قياس مخزون الجهات الحكومية سواء للبيع أو للتوزيع أو للاستهلاك الداخلي.", en: "Measure public-sector inventories held for sale, distribution or internal consumption." },
    scope: { ar: "يغطي: مخزون البيع (كتب حكومية)، مخزون التوزيع بدون مقابل أو بمقابل رمزي (أدوية، مساعدات إنسانية، لقاحات)، ومخزون الاستهلاك (قرطاسية، وقود).", en: "Covers: goods for sale (government publications), inventory held for distribution at no/nominal charge (medicines, humanitarian aid, vaccines), and consumables (stationery, fuel)." },
    measurement: { ar: "المخزون التجاري: أقل من التكلفة وصافي القيمة القابلة للتحقق. مخزون التوزيع الحكومي: أقل من التكلفة وتكلفة الاستبدال الحالية (لأن NRV غير ملائم عند التوزيع المجاني).", en: "Commercial inventory: lower of cost and NRV. Public distribution inventory: lower of cost and current replacement cost (NRV is not meaningful for free distribution)." },
    recognition: { ar: "التكلفة تشمل الشراء والتحويل والنقل إلى الموقع الحالي. طرق التدفق: FIFO أو المتوسط المرجح — LIFO محظور.", en: "Cost includes purchase, conversion and bringing to present location. Cost formulas: FIFO or weighted average — LIFO prohibited." },
    disclosure: { ar: "السياسات، المبلغ الدفتري لكل فئة، مخزون بالقيمة العادلة − تكاليف البيع، تكلفة المخزون المعترف بها كمصروف، وتخفيض القيمة (Write-down) وأسبابه.", en: "Policies, carrying amount per class, inventories at FVLCD, cost recognised as expense, write-down amount and reasons." },
    example: { ar: "وزارة الصحة تشتري لقاحات بـ 500 ألف للتطعيم المجاني → تُقاس بأقل من التكلفة وتكلفة الاستبدال. عند التوزيع تُثبت مصروفاً حكومياً.", en: "A Ministry of Health buys vaccines at 500K for free vaccination → measured at lower of cost and replacement cost. Upon distribution, expensed as public expenditure." },
    pitfalls: { ar: ["استخدام NRV للمخزون الموزع مجاناً", "إهمال تخفيض القيمة عند التقادم أو التلف", "استخدام LIFO المحظور"], en: ["Using NRV for freely distributed inventory", "Ignoring write-downs on obsolescence/damage", "Using prohibited LIFO"] },
  },
  {
    code: "IPSAS 13",
    title: { ar: "عقود الإيجار", en: "Leases" },
    summary: { ar: "النموذج المزدوج (تشغيلي/تمويلي) قبل التحوّل إلى IPSAS 43.", en: "Dual model (operating/finance) before transition to IPSAS 43." },
    scope: { ar: "لا يزال معمولاً به لدى الجهات التي لم تتبنَّ IPSAS 43 بعد. يميز بين الإيجار التمويلي (نقل المخاطر والمنافع الجوهرية) والتشغيلي.", en: "Still applied by entities that have not yet adopted IPSAS 43. Distinguishes finance lease (transfer of substantially all risks/rewards) from operating." },
    recognition: { ar: "التمويلي: يعترف المستأجر بأصل والتزام بأقل من القيمة العادلة والقيمة الحالية للحد الأدنى من الدفعات. التشغيلي: مصروف على أساس القسط الثابت.", en: "Finance: lessee recognises asset and liability at lower of FV and PV of minimum lease payments. Operating: expense on straight-line basis." },
    measurement: { ar: "معدل الخصم: معدل الفائدة الضمني في العقد، وإن تعذر فمعدل الاقتراض الإضافي. الإهلاك على العمر النافع أو مدة العقد أيهما أقصر إن لم ينتقل التملك.", en: "Discount rate: implicit rate; if impractical, incremental borrowing rate. Depreciate over useful life or lease term, whichever shorter if no title transfer." },
    disclosure: { ar: "التزامات الإيجار حسب استحقاقها (سنة، 2–5، أكثر)، الوصف العام للترتيبات، والدفعات المتغيرة.", en: "Lease commitments by maturity (1yr, 2-5, >5), general description of arrangements, and variable payments." },
    example: { ar: "وزارة تستأجر مبنى بعقد 20 سنة مع خيار شراء رمزي → إيجار تمويلي: إثبات مبنى بحق استخدام والتزام مالي مخصوم.", en: "A ministry leases a building for 20 years with nominal purchase option → finance lease: recognise ROU building and discounted financial liability." },
    pitfalls: { ar: ["الاعتماد على الشكل القانوني بدل الجوهر", "عدم رسملة الإيجارات التمويلية طويلة الأجل", "استخدام معدل خصم غير مناسب"], en: ["Relying on legal form over substance", "Failing to capitalise long-term finance leases", "Using inappropriate discount rate"] },
    related: ["IPSAS 43"],
  },
  {
    code: "IPSAS 14",
    title: { ar: "الأحداث بعد تاريخ التقرير", en: "Events After the Reporting Date" },
    summary: { ar: "التمييز بين الأحداث المعدِّلة وغير المعدِّلة بين تاريخ التقرير وتاريخ اعتماد الإصدار.", en: "Distinguish adjusting from non-adjusting events between reporting date and authorisation for issue." },
    scope: { ar: "الفترة من نهاية السنة المالية إلى اعتماد الإصدار (من الجهة التشريعية أو المجلس). في القطاع العام قد تمتد هذه الفترة لأشهر بسبب مراجعة ديوان المحاسبة.", en: "Period from year-end to authorisation for issue (by legislature or council). May extend for months in the public sector due to audit-office review." },
    recognition: { ar: "المعدِّلة: توفر دليلاً على ظروف كانت قائمة في تاريخ التقرير → تعديل المبالغ (مثال: تسوية دعوى قضائية بمبلغ محدد بعد التقرير عن نزاع سابق). غير المعدِّلة: ظروف نشأت بعد التقرير → إفصاح فقط (مثال: قرار حكومي جديد، كارثة طبيعية بعد التقرير).", en: "Adjusting: evidence of conditions existing at reporting date → adjust amounts (e.g., settling a pre-existing lawsuit for a specific amount). Non-adjusting: conditions arising after → disclose only (e.g., new government decision, post-report natural disaster)." },
    measurement: { ar: "استمرارية الجهة تُعاد تقييمها إذا كانت هناك مؤشرات بعد التقرير على انقطاعها (نادر في الحكومة). الأحداث الجوهرية غير المعدِّلة تُفصح مع تقدير الأثر المالي إن أمكن.", en: "Reassess going concern if post-report indicators suggest cessation (rare in government). Material non-adjusting events disclosed with estimated financial impact if determinable." },
    disclosure: { ar: "تاريخ اعتماد الإصدار والجهة المعتمدة، وطبيعة كل حدث غير معدِّل جوهري وأثره المتوقع.", en: "Date of authorisation and authorising body, and nature and estimated impact of each material non-adjusting event." },
    example: { ar: "بلدية تعلن في مارس عن كارثة فيضان أضرت بأصولها بعد تقريرها في ديسمبر → إفصاح غير معدِّل مع تقدير أضرار. لكن مطالبة قضائية سُوّيت في فبراير عن نزاع قائم في نوفمبر → تعديل المخصص.", en: "A municipality reports March floods damaging assets after December year-end → non-adjusting disclosure with damage estimate. But a February settlement of a November lawsuit → adjust the provision." },
    pitfalls: { ar: ["معاملة أحداث غير معدِّلة كأحداث معدِّلة", "إغفال تاريخ اعتماد الإصدار", "عدم مراجعة الاستمرارية عند تدهور المركز المالي"], en: ["Treating non-adjusting events as adjusting", "Omitting authorisation date", "Failing to reassess going concern on deterioration"] },
  },
  {
    code: "IPSAS 17",
    title: { ar: "الممتلكات والآلات والمعدات", en: "Property, Plant and Equipment" },
    summary: { ar: "الإثبات والقياس والإهلاك للأصول المادية الحكومية بما فيها البنية التحتية والأصول التراثية.", en: "Recognition, measurement and depreciation of public-sector tangible assets including infrastructure and heritage." },
    scope: {
      ar: "يشمل: (1) الأصول التشغيلية العادية (مباني، أجهزة)، (2) البنية التحتية (طرق، جسور، شبكات صرف، مياه)، (3) المعدات العسكرية والدفاعية، (4) الأصول التراثية (متاحف، آثار، مباني تاريخية) إن اختارت الجهة الاعتراف بها.",
      en: "Covers: (1) ordinary operational assets (buildings, equipment), (2) infrastructure (roads, bridges, sewage, water), (3) military and defence equipment, (4) heritage assets (museums, artefacts, historic buildings) if entity elects recognition.",
    },
    recognition: { ar: "الأصل الحكومي يُعترف به عندما (يوفر منافع أو إمكانية خدمة + قياس التكلفة موثوق). التكلفة تشمل الشراء، الرسوم، النقل، التركيب، والتفكيك المستقبلي.", en: "Public asset recognised when (provides benefits or service potential + cost reliably measurable). Cost includes purchase, duties, transport, installation, and future dismantling." },
    measurement: {
      ar: "بعد الاعتراف: نموذج التكلفة (التكلفة − الإهلاك − الهبوط) أو نموذج إعادة التقييم (القيمة العادلة بتاريخ التقييم − إهلاك لاحق). عند الانتقال لأول مرة: يمكن استخدام التكلفة المعتبرة (Deemed Cost) عبر القيمة العادلة أو تكلفة الاستبدال المهلكة.",
      en: "Post-recognition: cost model (cost − depreciation − impairment) or revaluation model (FV at revaluation date − subsequent depreciation). On first-time transition: deemed cost via FV or depreciated replacement cost.",
    },
    disclosure: { ar: "أساس القياس، طرق الإهلاك، الأعمار النافعة، جدول التوفيق (Reconciliation) للأصول (رصيد أول، إضافات، استبعادات، إهلاك، إعادة تقييم، رصيد آخر)، والقيود على الملكية.", en: "Measurement basis, depreciation methods, useful lives, reconciliation table (opening, additions, disposals, depreciation, revaluation, closing), and restrictions on title." },
    example: { ar: "بلدية أنشأت طريقاً بتكلفة 50 مليون → يُعترف كأصل بنية تحتية بعمر 30 سنة، إهلاك سنوي 1.67 مليون. عند إعادة تقييمه بعد 10 سنوات لـ 40 مليون → فرق إعادة التقييم في صافي الأصول.", en: "A municipality builds a road at 50M → recognised as infrastructure asset, 30-year life, 1.67M annual depreciation. Revalued after 10 years at 40M → revaluation surplus in net assets." },
    pitfalls: { ar: ["تحميل البنية التحتية كمصروف بدل الرسملة", "إهمال مكوّن التفكيك المستقبلي (Decommissioning)", "استخدام أعمار موحّدة لأصول ذات طبيعة مختلفة", "عدم إعادة النظر في الأعمار النافعة سنوياً"], en: ["Expensing infrastructure instead of capitalising", "Ignoring future decommissioning component", "Applying uniform lives to differing assets", "Not reassessing useful lives annually"] },
    related: ["IPSAS 21", "IPSAS 31"],
  },
  {
    code: "IPSAS 18",
    title: { ar: "التقارير القطاعية", en: "Segment Reporting" },
    summary: { ar: "إفصاح عن قطاعات الخدمة الرئيسية والقطاعات الجغرافية للجهة الحكومية.", en: "Disclose main service segments and geographic segments of the public entity." },
    scope: { ar: "قطاعات الخدمة: التعليم، الصحة، الدفاع، النقل، الأمن. قطاعات جغرافية: إقليمية، محلية، دولية. الغرض: تمكين مستخدمي التقارير من تقييم أداء كل خدمة/إقليم.", en: "Service segments: education, health, defence, transport, security. Geographic: regional, local, international. Purpose: enable users to assess each service/region's performance." },
    recognition: { ar: "القطاع يُفصح عنه عندما يمثّل جزءاً متميزاً من الأنشطة يخدم غرضاً محدداً وقابلاً للقياس بشكل منفصل.", en: "Segment disclosed when it represents a distinct part of activities serving a specific, separately measurable purpose." },
    measurement: { ar: "بنفس السياسات المحاسبية المستخدمة للقوائم المالية للجهة. توزيع التكاليف المشتركة يجب أن يكون منطقياً ومتسقاً.", en: "Using the same policies as the entity's financial statements. Allocation of shared costs must be logical and consistent." },
    disclosure: { ar: "إيرادات القطاع (تبادلية ولاتبادلية)، مصروفاته، نتائجه، أصوله، التزاماته، والإفصاح المقارن للسنة السابقة.", en: "Segment revenues (exchange and non-exchange), expenses, results, assets, liabilities, and comparative for prior year." },
    example: { ar: "وزارة النقل تعرض قطاع الطرق، قطاع السكك الحديدية، وقطاع المطارات بشكل منفصل مع إيرادات ومصروفات كل قطاع.", en: "A Ministry of Transport separately reports roads, railways, and airports segments with each segment's revenues and expenses." },
    pitfalls: { ar: ["تجميع قطاعات مختلفة الغرض في قطاع واحد", "توزيع تعسفي للتكاليف المشتركة", "تغيير حدود القطاعات دون إفصاح"], en: ["Aggregating differing-purpose segments into one", "Arbitrary allocation of shared costs", "Changing segment boundaries without disclosure"] },
  },
  {
    code: "IPSAS 19",
    title: { ar: "المخصصات والالتزامات المحتملة والأصول المحتملة", en: "Provisions, Contingent Liabilities and Contingent Assets" },
    summary: { ar: "المخصص عندما (التزام حالي + احتمال تدفق + تقدير موثوق)، وإلا فإفصاح كالتزام محتمل.", en: "Provision when (present obligation + probable outflow + reliable estimate); otherwise disclose as contingent liability." },
    scope: { ar: "التزامات القطاع العام مثل: دعاوى قضائية ضد الحكومة، ضمانات سيادية، تعهدات إصلاح بيئي، تفكيك منشآت، إعادة هيكلة.", en: "Public-sector obligations such as: lawsuits against government, sovereign guarantees, environmental remediation, decommissioning, restructuring." },
    recognition: { ar: "الفعل الملزم قد يكون قانونياً أو استدلالياً (Constructive) نتيجة ممارسات حكومية معتادة أو إعلانات علنية أوجدت توقعاً مشروعاً لدى الأطراف.", en: "Obligating event may be legal or constructive from established government practices or public statements creating valid expectations." },
    measurement: { ar: "أفضل تقدير للنفقة المطلوبة لتسوية الالتزام الحالي في تاريخ التقرير، مخصوم إن كان أثر الزمن جوهرياً. مراجعة سنوية وإعادة قياس.", en: "Best estimate of expenditure required to settle present obligation at reporting date, discounted if time value material. Reviewed and remeasured annually." },
    disclosure: { ar: "لكل فئة مخصص: القيمة الدفترية أول وآخر، الإضافات، الاستخدامات، عكسها، تغيّرات الخصم. للالتزامات المحتملة: طبيعتها، تقدير الأثر، درجة عدم اليقين.", en: "Each provision class: opening and closing carrying amount, additions, usage, reversals, discount changes. Contingent liabilities: nature, estimated impact, uncertainty." },
    example: { ar: "الحكومة أعطت ضماناً لقرض شركة عامة بمليار → ضمان محتمل يُفصح ما لم تصبح احتمالية الدفع مرجحة. دعوى تعويض 5 مليون بنسبة نجاح 70% → مخصص 5 مليون.", en: "Government guarantees a public company's 1B loan → contingent liability disclosed unless payment becomes probable. A 5M compensation lawsuit with 70% success → provision of 5M." },
    pitfalls: { ar: ["الاعتراف بالمخصصات دون التزام حالي", "عدم خصم الالتزامات طويلة الأجل", "الخلط بين الالتزام المحتمل والمخصص", "الاعتراف بالأصول المحتملة"], en: ["Recognising provisions without present obligation", "Not discounting long-term liabilities", "Confusing contingent liability with provision", "Recognising contingent assets"] },
  },
  {
    code: "IPSAS 20",
    title: { ar: "إفصاحات الأطراف ذات العلاقة", en: "Related Party Disclosures" },
    summary: { ar: "إفصاح عن العلاقات والمعاملات مع أطراف مؤثرة على القرارات الحكومية.", en: "Disclose relationships and transactions with parties influencing government decisions." },
    scope: { ar: "الأطراف ذات العلاقة تشمل: الوزراء، رؤساء الوحدات، كبار المسؤولين وأفراد أسرهم، الوحدات الحكومية المرتبطة، والشركات المملوكة للدولة. المعاملات الجوهرية تُفصح حتى لو تمت بشروط تجارية.", en: "Related parties include: ministers, unit heads, senior officials and family members, related government units, and state-owned enterprises. Material transactions disclosed even if at arm's length." },
    recognition: { ar: "الإفصاح لازم عن طبيعة العلاقة، حجم المعاملة، سياسة التسعير، الأرصدة المستحقة، والضمانات المقدمة أو المستلمة.", en: "Disclose nature of relationship, transaction volume, pricing policy, outstanding balances, and guarantees given or received." },
    measurement: { ar: "مكافآت كبار المسؤولين تشمل الرواتب، البدلات، المكافآت، المنافع العينية، ومنافع ما بعد التوظيف، ويُفصح مبلغ إجمالي للفئة.", en: "Key personnel remuneration includes salaries, allowances, bonuses, in-kind benefits, and post-employment benefits, disclosed as an aggregate class." },
    disclosure: { ar: "عدد الأفراد في فئة كبار المسؤولين، إجمالي التعويضات، القروض الممنوحة لهم بشروط تفضيلية، وأي معاملات مع أقاربهم.", en: "Number of key personnel, total remuneration, preferential loans granted, and any transactions with their relatives." },
    example: { ar: "وزير يمتلك شركة عائلية تُقدم استشارات للوزارة بـ 500 ألف سنوياً → إفصاح كطرف ذي علاقة مع تفاصيل التعاقد.", en: "A minister whose family firm provides 500K/year consultancy to the ministry → disclosed as related party with contract details." },
    pitfalls: { ar: ["الاكتفاء بمعيار الاستقلال القانوني", "إغفال معاملات أفراد الأسرة", "دمج مكافآت مختلفة الطبيعة"], en: ["Relying only on legal independence", "Omitting family-member transactions", "Combining different-nature remunerations"] },
  },
  {
    code: "IPSAS 21",
    title: { ar: "هبوط الأصول غير المولّدة للنقد", en: "Impairment of Non-Cash-Generating Assets" },
    summary: { ar: "هبوط الأصول التي غرضها الأساسي تقديم خدمة عامة بدل توليد النقد.", en: "Impairment of assets whose primary purpose is delivering public service rather than generating cash." },
    scope: { ar: "المدارس، المستشفيات، المتاحف، المكتبات، البنية التحتية، المرافق البلدية. تُستثنى الأصول المولّدة للنقد (تخضع لـ IPSAS 26).", en: "Schools, hospitals, museums, libraries, infrastructure, municipal facilities. Excludes cash-generating assets (covered by IPSAS 26)." },
    recognition: { ar: "تُجرى اختبارات هبوط عند وجود مؤشرات: توقف عن الاستخدام، تلف مادي، تغيّر سلبي في الطريقة أو حجم الاستخدام، قرار إنهاء الخدمة، تدهور مادي.", en: "Impairment testing when indicators exist: cessation of use, physical damage, adverse change in method or extent of use, discontinuance decision, physical deterioration." },
    measurement: {
      ar: "المبلغ القابل للاسترداد بأسلوب الخدمة = الأعلى من (القيمة العادلة − تكاليف البيع) و(القيمة الحالية بأسلوب الخدمة). الأخيرة تُحسب بأحد ثلاث طرق: تكلفة الاستبدال المهلكة، تكلفة إعادة الإنتاج المهلكة، تكلفة الإصلاح.",
      en: "Recoverable service amount = higher of (FV − costs to sell) and (service-based value in use). The latter uses one of three methods: depreciated replacement cost, depreciated reproduction cost, or restoration cost.",
    },
    disclosure: { ar: "لكل فئة أصول: مبالغ خسائر الهبوط وعكسها، المؤشرات التي أدت للاختبار، طريقة تحديد القيمة، والأصول الفردية الجوهرية.", en: "For each class: impairment losses and reversals, indicators triggering testing, valuation method, and material individual assets." },
    example: { ar: "مستشفى بتكلفة 100 مليون تعرض لحريق أنقص طاقته إلى النصف → تكلفة استبدال مهلكة 50 مليون → خسارة هبوط 50 مليون.", en: "A 100M hospital damaged by fire, halving its capacity → depreciated replacement cost 50M → impairment loss of 50M." },
    pitfalls: { ar: ["تطبيق IPSAS 26 على أصول غير مولّدة للنقد", "استخدام DCF التقليدي بدلاً من أسلوب الخدمة", "إهمال مؤشرات الهبوط الداخلية"], en: ["Applying IPSAS 26 to non-cash-generating assets", "Using conventional DCF instead of service approach", "Ignoring internal impairment indicators"] },
    related: ["IPSAS 26", "IPSAS 17"],
  },
  {
    code: "IPSAS 22",
    title: { ar: "الإفصاح عن معلومات قطاع الحكومة العام (GGS)", en: "Disclosure of Financial Information about the General Government Sector" },
    summary: { ar: "إفصاح اختياري عن الحكومة العامة متوافق مع إحصاءات المالية الحكومية (GFS).", en: "Optional disclosure aligned with Government Finance Statistics (GFS)." },
    scope: { ar: "يطبَّق فقط إذا اختارت الحكومة إعداد تقارير مجمعة لقطاع الحكومة العام (GGS) الذي يشمل جميع الوحدات المشاركة في السياسة العامة وإعادة توزيع الدخل.", en: "Applied only if government elects to prepare consolidated reports for the General Government Sector (GGS) — units engaged in public policy and income redistribution." },
    recognition: { ar: "الجهات المشاركة في السلطة السيادية غير المخصصة للبيع بأسعار تجارية. تُستبعد الشركات العامة والمؤسسات المالية العامة.", en: "Entities exercising sovereign authority not selling at commercial prices. Public corporations and public financial institutions excluded." },
    measurement: { ar: "التوفيق بين GGS والقوائم المالية المجمعة للحكومة يجب إجراؤه وعرضه للمستخدمين.", en: "Reconciliation between GGS and whole-of-government financial statements must be performed and presented." },
    disclosure: { ar: "قائمة الجهات المكوّنة، السياسات، معلومات مالية رئيسية، التوفيق مع IPSAS.", en: "List of constituent entities, policies, key financial information, and reconciliation with IPSAS." },
    example: { ar: "حكومة تعرض معلومات GGS تضم الوزارات والبلديات دون شركات الاتصالات والكهرباء المملوكة للدولة (التي تعمل تجارياً).", en: "A government presents GGS covering ministries and municipalities, excluding state-owned telecom and power companies (commercial)." },
    pitfalls: { ar: ["ضم شركات عامة تجارية في GGS", "غياب توفيق مع القوائم المجمعة الرئيسية", "الخلط بين GGS و whole-of-government"], en: ["Including commercial public corporations in GGS", "Missing reconciliation with whole-of-government", "Confusing GGS with whole-of-government"] },
  },
  {
    code: "IPSAS 23",
    title: { ar: "الإيراد من المعاملات اللاتبادلية (الضرائب والتحويلات)", en: "Revenue from Non-Exchange Transactions (Taxes and Transfers)" },
    summary: { ar: "أهم معايير القطاع العام: يعالج الضرائب والمنح والتحويلات بدون مقابل مكافئ.", en: "The most distinctive public-sector standard: addresses taxes, grants and transfers without equivalent consideration." },
    scope: {
      ar: "يشمل: الضرائب (دخل، VAT، جمارك، عقارية)، الغرامات، التبرعات، المنح من الحكومات الأجنبية والمنظمات الدولية، الخدمات العينية، الاشتراكات الإلزامية. المستقبل يعطي قيمة أعلى مما يعطيه مباشرة أو لا يعطي شيئاً بالمقابل.",
      en: "Covers: taxes (income, VAT, customs, property), fines, donations, grants from foreign governments and international organisations, services in kind, mandatory contributions. Recipient gives value less than received, or nothing at all.",
    },
    recognition: {
      ar: "خطوتان: (1) الاعتراف بالأصل عند (السيطرة عليه + احتمال تدفق منافع + قياس موثوق). (2) الاعتراف بالإيراد ما لم توجد شروط (Conditions) تفرض التزاماً مقابلاً — عندئذٍ يُثبت التزام مؤجل يُحول للإيراد تدريجياً مع الوفاء بالشروط.",
      en: "Two steps: (1) Recognise asset when (controlled + probable inflow + reliably measurable). (2) Recognise revenue unless conditions impose an offsetting liability — then a deferred liability is recognised and released to revenue as conditions are met.",
    },
    measurement: {
      ar: "الأصل يُقاس بالقيمة العادلة في تاريخ الاقتناء. الضرائب تُقاس بمعدل الضريبة × الوعاء الخاضع بعد خصم استرداد متوقع. المنح العينية بقيمتها العادلة في تاريخ الاستلام.",
      en: "Asset measured at fair value at acquisition. Taxes measured at tax rate × taxable base net of expected refunds. In-kind grants at fair value on receipt date.",
    },
    disclosure: { ar: "لكل فئة إيراد لاتبادلي: المبلغ، طبيعة المعاملة، الشروط غير المُوفاة، والالتزامات المعلقة.", en: "For each non-exchange revenue class: amount, transaction nature, unfulfilled conditions, and pending liabilities." },
    example: {
      ar: "منظمة دولية منحت حكومة 20 مليون دولار مشروطة ببناء 50 مدرسة → تسجيل نقد 20م والتزام مؤجل 20م. مع كل مدرسة (تكلفة 400 ألف) → إيراد 400 ألف من الالتزام.",
      en: "An international organisation grants government USD 20M conditional on building 50 schools → record cash 20M and deferred liability 20M. Per school (400K cost) → 400K revenue released from liability.",
    },
    pitfalls: { ar: ["الخلط بين الشرط (Condition) والقيد (Restriction) — الأخير لا يمنع الاعتراف بالإيراد", "الاعتراف بالضرائب على أساس نقدي فقط", "تجاهل الخدمات العينية"], en: ["Confusing conditions with restrictions — restrictions don't defer revenue", "Recognising taxes on pure cash basis only", "Ignoring services in kind"] },
    related: ["IPSAS 9"],
  },
  {
    code: "IPSAS 24",
    title: { ar: "عرض معلومات الموازنة في القوائم المالية", en: "Presentation of Budget Information in Financial Statements" },
    summary: { ar: "إلزامية مقارنة الموازنة المعتمدة بالتنفيذ الفعلي — سمة فريدة للقطاع العام.", en: "Mandatory comparison of approved budget vs actual — a distinctive public-sector feature." },
    scope: { ar: "يطبَّق عندما تكون الموازنة المعتمدة متاحة للعموم. تُعرض المقارنة إما في قائمة أساسية أو كإفصاح.", en: "Applies when approved budget is publicly available. Comparison presented as primary statement or as disclosure." },
    recognition: { ar: "الفروق المادية بين الموازنة الأصلية والنهائية، وبين النهائية والفعلية، يجب تفسيرها في الإيضاحات.", en: "Material differences between original and final budget, and between final and actual, must be explained in notes." },
    measurement: {
      ar: "المقارنة تُعرض بنفس أساس إعداد الموازنة (قد يكون نقدياً بينما القوائم بالاستحقاق). في هذه الحالة يلزم إعداد توفيق بين الفعلي على أساس الموازنة والفعلي على أساس الاستحقاق.",
      en: "Comparison on same basis as budget (may be cash while statements on accrual). In that case, reconcile actual on budget basis to actual on accrual basis.",
    },
    disclosure: { ar: "الموازنة الأصلية، الموازنة النهائية، التنفيذ الفعلي، الفروقات، شرح الفروقات المادية، الفترة، أساس الإعداد، والوحدات المشمولة.", en: "Original budget, final budget, actual, variances, explanations of material variances, period, preparation basis, and entities covered." },
    example: {
      ar: "بلدية موازنة أصلية 100م، نهائية 110م (بعد إضافات)، تنفيذ فعلي 105م → فرق موازنة 10م (تفسير: مشروع طارئ)، فرق تنفيذ 5م (تفسير: تأخر في مقاول).",
      en: "Municipality: original 100M, final 110M (after amendments), actual 105M → budget variance 10M (explanation: emergency project), execution variance 5M (explanation: contractor delay).",
    },
    pitfalls: { ar: ["مقارنة الموازنة بالفعلي على أسس مختلفة دون توفيق", "غياب تفسير الفروق المادية", "عدم عرض الموازنة الأصلية"], en: ["Comparing on differing bases without reconciliation", "Missing explanations for material variances", "Not presenting original budget"] },
  },
  {
    code: "IPSAS 25",
    title: { ar: "منافع الموظفين (مُستبدَل)", en: "Employee Benefits (Superseded)" },
    summary: { ar: "حُلَّ محله IPSAS 39.", en: "Superseded by IPSAS 39." },
    scope: { ar: "لم يعد ساري المفعول للجهات التي تبنَّت IPSAS 39.", en: "No longer effective for entities that adopted IPSAS 39." },
    related: ["IPSAS 39"],
  },
  {
    code: "IPSAS 26",
    title: { ar: "هبوط الأصول المولّدة للنقد", en: "Impairment of Cash-Generating Assets" },
    summary: { ar: "هبوط الأصول الحكومية التي تولّد تدفقات نقدية مستقلة عن بقية الأصول.", en: "Impairment of public-sector assets generating cash flows independently." },
    scope: { ar: "شركات عامة تجارية، مطارات، موانئ، شبكات كهرباء تبيع الخدمة بأسعار السوق. القاعدة: النية التجارية لتوليد عائد اقتصادي.", en: "Commercial public entities, airports, ports, power grids selling at market prices. Rule: commercial intent to generate economic return." },
    recognition: { ar: "اختبار عند وجود مؤشرات خارجية (انخفاض قيمة سوقية، تغيّرات تكنولوجية) أو داخلية (تلف، أداء أسوأ من المتوقع).", en: "Testing when external (market drop, technology change) or internal (damage, worse-than-expected performance) indicators exist." },
    measurement: { ar: "المبلغ القابل للاسترداد = الأعلى من (القيمة العادلة − تكاليف البيع) و(قيمة الاستخدام بـ DCF). معدل الخصم يعكس تقييمات السوق الحالية للقيمة الزمنية والمخاطر.", en: "Recoverable amount = higher of (FV − costs to sell) and (DCF value in use). Discount rate reflects current market assessments of time value and risk." },
    disclosure: { ar: "لكل فئة: خسائر الهبوط في الفائض/العجز، عكسها، وحدة توليد النقد (CGU) وطرق التقييم.", en: "Per class: impairment losses in surplus/deficit, reversals, cash-generating unit (CGU) and valuation methods." },
    example: { ar: "شركة كهرباء عامة تدير محطة توليد بتكلفة 200م ← تدفقاتها المستقبلية المخصومة 150م → هبوط 50م. لكن مستشفى حكومي مجاني لا ينطبق عليه هذا المعيار (يخضع لـ IPSAS 21).", en: "A public power company runs a 200M plant with 150M DCF → impairment 50M. But a free public hospital doesn't apply this standard (falls under IPSAS 21)." },
    pitfalls: { ar: ["استخدامه لأصول غير مولّدة للنقد", "معدل خصم غير معدَّل للمخاطر", "إغفال إعادة تقييم دورية"], en: ["Applying to non-cash-generating assets", "Discount rate not risk-adjusted", "Missing periodic reassessment"] },
    related: ["IPSAS 21"],
  },
  {
    code: "IPSAS 27",
    title: { ar: "الزراعة", en: "Agriculture" },
    summary: { ar: "محاسبة الأصول الحيوية والمنتجات الزراعية في القطاع العام.", en: "Accounting for biological assets and agricultural produce in the public sector." },
    scope: { ar: "الغابات الحكومية، المحميات، مزارع الأبحاث، الماشية العامة، المصائد المحمية. يستثني الأصول التراثية والغابات المحمية بيئياً.", en: "Government forests, reserves, research farms, public livestock, protected fisheries. Excludes heritage assets and environmentally protected forests." },
    recognition: { ar: "يُعترف بالأصل الحيوي عندما (تسيطر عليه الجهة + احتمال تدفق منافع/إمكانية خدمة + قياس القيمة العادلة موثوق).", en: "Biological asset recognised when (entity controls it + probable benefits/service potential + FV reliably measurable)." },
    measurement: { ar: "بالقيمة العادلة − تكاليف البيع في كل تاريخ تقرير. تغيّرات القيمة في الفائض/العجز. إذا تعذر قياس القيمة العادلة بشكل موثوق → التكلفة − إهلاك متراكم − هبوط.", en: "At FV − costs to sell at each reporting date. Changes in surplus/deficit. If FV not reliably measurable → cost − accumulated depreciation − impairment." },
    disclosure: { ar: "وصف كل مجموعة أصول حيوية، أساليب قياس القيمة العادلة، الفروق في القيمة، والأنشطة الرئيسية.", en: "Description of each biological asset group, FV measurement methods, value changes, and main activities." },
    example: { ar: "وزارة الزراعة تدير محمية أشجار بغرض إنتاج أخشاب → قياس بالقيمة العادلة السنوية مع إثبات فروق القيمة.", en: "A Ministry of Agriculture manages a forest for timber production → measured annually at FV with value changes recognised." },
    pitfalls: { ar: ["تطبيقه على غابات محمية بيئياً", "قياس بالتكلفة عند إمكانية قياس القيمة العادلة", "إغفال تكاليف البيع"], en: ["Applying to environmentally protected forests", "Using cost when FV is measurable", "Ignoring costs to sell"] },
  },
  {
    code: "IPSAS 28",
    title: { ar: "الأدوات المالية: العرض", en: "Financial Instruments: Presentation" },
    summary: { ar: "تصنيف الأدوات المالية الحكومية إلى مطلوبات وحقوق ملكية وقواعد المقاصة.", en: "Classify public-sector financial instruments into liabilities and equity, and offsetting rules." },
    scope: { ar: "السندات السيادية، القروض الحكومية، الأدوات المشتقة (مقايضات فائدة، عقود عملات)، أدوات مركبة (سندات قابلة للتحويل).", en: "Sovereign bonds, government loans, derivatives (interest swaps, currency contracts), compound instruments (convertible bonds)." },
    recognition: { ar: "الجوهر الاقتصادي يفوق الشكل القانوني. أداة قابلة للاسترداد قسراً = التزام، بينما الحصص الدائمة = حقوق ملكية.", en: "Substance over form. Mandatorily redeemable instrument = liability; permanent shares = equity." },
    measurement: { ar: "المقاصة مسموحة عندما (حق قانوني ملزم + النية بالتسوية بالصافي أو التسوية المتزامنة). الفوائد والأرباح تُصنّف حسب طبيعة الأداة.", en: "Offsetting when (legally enforceable right + intent to settle net or simultaneously). Interest and gains classified per instrument nature." },
    disclosure: { ar: "أهمية الأدوات، الشروط والأحكام، معالجة أدوات مركبة، تحوط، وإدارة رأس المال.", en: "Instrument significance, terms and conditions, compound instrument treatment, hedging, and capital management." },
    example: { ar: "حكومة أصدرت سنداً قابلاً للتحويل إلى أسهم شركة عامة → مكوّن التزام (خصم التدفقات النقدية) + مكوّن حقوق (الفرق).", en: "Government issues a bond convertible to public-company shares → liability component (discounted cash flows) + equity component (residual)." },
    pitfalls: { ar: ["تصنيف الحقوق حسب الشكل القانوني فقط", "المقاصة دون حق قانوني ملزم", "إغفال فصل مكونات الأداة المركبة"], en: ["Classifying equity by legal form only", "Offsetting without legal right", "Failing to bifurcate compound instruments"] },
    related: ["IPSAS 30", "IPSAS 41"],
  },
  {
    code: "IPSAS 29",
    title: { ar: "الأدوات المالية: الاعتراف والقياس (مُستبدَل)", en: "Financial Instruments: Recognition and Measurement (Superseded)" },
    summary: { ar: "حُلَّ محله IPSAS 41.", en: "Superseded by IPSAS 41." },
    related: ["IPSAS 41"],
  },
  {
    code: "IPSAS 30",
    title: { ar: "الأدوات المالية: الإفصاحات", en: "Financial Instruments: Disclosures" },
    summary: { ar: "إفصاحات نوعية وكمية عن أهمية الأدوات المالية وطبيعة مخاطرها.", en: "Qualitative and quantitative disclosures on significance and risk nature of financial instruments." },
    scope: { ar: "كل الأدوات المالية للجهة الحكومية سواء في المركز المالي أم خارج الميزانية (كالضمانات السيادية).", en: "All financial instruments of the public entity whether on-balance or off (e.g., sovereign guarantees)." },
    recognition: { ar: "التغطية تشمل مخاطر الائتمان، السيولة، السوق (فائدة، عملة، أسعار). لكل خطر: تعرّض، سياسات إدارة، تحليل حساسية.", en: "Covers credit, liquidity, market (interest, currency, price) risks. Per risk: exposure, management policies, sensitivity analysis." },
    measurement: { ar: "القيمة الدفترية والقيمة العادلة لكل فئة أدوات، الخسائر الائتمانية المتوقعة (ECL)، والتحوطات المطبقة.", en: "Carrying amount and FV per class, expected credit losses (ECL), and hedges applied." },
    disclosure: { ar: "جدول استحقاق للسيولة، مصفوفة تركيز الائتمان، تحليل حساسية للسوق، بنود التحوط.", en: "Liquidity maturity table, credit concentration matrix, market sensitivity analysis, hedging items." },
    example: { ar: "حكومة تفصح عن تعرضها للفائدة على قروضها الأجنبية بتحليل حساسية: كل 1% ارتفاع → 50 مليون مصروف إضافي.", en: "Government discloses interest exposure on foreign loans via sensitivity: each 1% rise → 50M additional expense." },
    pitfalls: { ar: ["إفصاحات كمية دون سياق نوعي", "تجاهل الأدوات خارج الميزانية", "غياب تحليل الحساسية"], en: ["Quantitative disclosures without qualitative context", "Ignoring off-balance instruments", "Missing sensitivity analysis"] },
    related: ["IPSAS 28", "IPSAS 41"],
  },
  {
    code: "IPSAS 31",
    title: { ar: "الأصول غير الملموسة", en: "Intangible Assets" },
    summary: { ar: "الاعتراف بالأصول غير الملموسة الحكومية القابلة للتحديد والقياس.", en: "Recognise identifiable and measurable public-sector intangibles." },
    scope: {
      ar: "برامج حاسوب حكومية، تراخيص، براءات اختراع بحثية، حقوق النشر، قواعد بيانات، أنظمة تشغيلية. يستثني: الأصول التراثية غير الملموسة (مثل التراث الثقافي المسجل)، سلطة فرض الضرائب، السلطة السيادية، الشهرة الداخلية.",
      en: "Government software, licences, research patents, copyrights, databases, operating systems. Excludes: intangible heritage (recorded cultural heritage), taxation power, sovereign authority, internal goodwill.",
    },
    recognition: { ar: "قابل للتحديد + السيطرة + منافع مستقبلية أو إمكانية خدمة. البحث → مصروف. التطوير → رسملة عند 6 شروط (جدوى فنية، نية، قدرة، منافع، موارد، قياس التكلفة).", en: "Identifiable + control + future benefits or service potential. Research → expense. Development → capitalise if 6 criteria (feasibility, intent, ability, benefits, resources, cost measurement)." },
    measurement: { ar: "نموذج التكلفة أو إعادة التقييم (يتطلب سوقاً نشطاً — نادر). الإطفاء على العمر النافع إذا كان محدداً؛ غير المحدد → اختبار هبوط سنوي دون إطفاء.", en: "Cost model or revaluation (requires active market — rare). Amortise over finite life; indefinite → annual impairment test without amortisation." },
    disclosure: { ar: "الأعمار النافعة، طرق الإطفاء، جدول التوفيق، الأصول ذات العمر غير المحدد وأسباب ذلك.", en: "Useful lives, amortisation methods, reconciliation, indefinite-life assets and reasons." },
    example: { ar: "وزارة طورت نظام ERP بتكلفة إجمالية 8 مليون (3م بحث + 5م تطوير) → مصروف 3م، رسملة 5م بعمر 10 سنوات = إطفاء سنوي 500 ألف.", en: "A ministry develops ERP for 8M total (3M research + 5M development) → expense 3M, capitalise 5M over 10 years = 500K annual amortisation." },
    pitfalls: { ar: ["رسملة مرحلة البحث", "الاعتراف بالسلطة السيادية كأصل", "إطفاء الأصول ذات العمر غير المحدد"], en: ["Capitalising research phase", "Recognising sovereign authority as asset", "Amortising indefinite-life assets"] },
  },
  {
    code: "IPSAS 32",
    title: { ar: "ترتيبات الامتياز للخدمات: المانح", en: "Service Concession Arrangements: Grantor" },
    summary: { ar: "معالجة الشراكات بين القطاعين العام والخاص (PPP) من منظور الحكومة المانحة.", en: "Public-Private Partnerships (PPP) accounting from the grantor's perspective." },
    scope: { ar: "يطبَّق عندما تسيطر الحكومة على (الخدمات التي يقدمها المشغل + الحصة المتبقية الجوهرية في الأصل). أمثلة: مطارات، طرق بمقابل، مستشفيات مبنية بنظام PPP.", en: "Applied when government controls (services provided by operator + significant residual interest in asset). Examples: airports, toll roads, PPP-built hospitals." },
    recognition: { ar: "الحكومة تعترف بأصل الامتياز والالتزام المقابل. طبيعة الالتزام: (أ) مالي إذا كانت الحكومة تدفع للمشغل، (ب) إيراد مؤجل إذا كان المشغل يستوفي من المستخدمين.", en: "Grantor recognises concession asset and offsetting liability. Nature: (a) financial if government pays operator, (b) unearned revenue if operator collects from users." },
    measurement: { ar: "الأصل بالقيمة العادلة إن كان جديداً، أو بتكلفته الحالية إن كان موجوداً. الإطفاء وفق IPSAS 17 على مدة الامتياز أو العمر النافع أيهما أقصر.", en: "Asset at FV if new, or at existing carrying amount if existing. Depreciation per IPSAS 17 over concession term or useful life, whichever shorter." },
    disclosure: { ar: "وصف الترتيب، مدته، الحقوق والالتزامات، أساس تحديد المدفوعات، وأصول الامتياز.", en: "Description, term, rights/obligations, payment determination basis, and concession assets." },
    example: { ar: "حكومة منحت شركة امتياز إدارة طريق بمقابل 30 سنة مقابل بناءه بتكلفة 500 مليون → الحكومة تثبت الطريق كأصل 500م والتزام إيراد مؤجل يُحرر مع مدة الامتياز.", en: "Government grants a 30-year toll road concession for 500M construction → grantor recognises road asset at 500M and deferred revenue liability released over concession term." },
    pitfalls: { ar: ["عدم الاعتراف بأصل PPP عند سيطرة الحكومة", "الخلط بين نموذجَي الالتزام المالي والإيراد المؤجل", "إطفاء يفوق مدة الامتياز"], en: ["Not recognising PPP asset under government control", "Confusing financial liability and unearned revenue models", "Depreciating beyond concession term"] },
    related: ["IPSAS 17"],
  },
  {
    code: "IPSAS 33",
    title: { ar: "تبني IPSAS لأول مرة على أساس الاستحقاق", en: "First-time Adoption of Accrual Basis IPSAS" },
    summary: { ar: "إعفاءات انتقالية لتسهيل الانتقال من الأساس النقدي إلى أساس الاستحقاق.", en: "Transitional reliefs to ease shift from cash to accrual basis." },
    scope: { ar: "الجهات التي تتبنى IPSAS بالكامل لأول مرة. يعطي فترة انتقالية حتى 3 سنوات لبعض المعايير (مثل IPSAS 17 للبنية التحتية).", en: "Entities adopting IPSAS in full for the first time. Grants transition period up to 3 years for some standards (e.g. IPSAS 17 infrastructure)." },
    recognition: { ar: "بيان تبني صريح في أول قوائم مالية وفق IPSAS. القوائم الافتتاحية تُعد بأثر رجعي، مع استخدام تكلفة معتبرة (Deemed Cost) للأصول القائمة.", en: "Explicit adoption statement in first IPSAS statements. Opening statement retrospectively prepared, with deemed cost for existing assets." },
    measurement: { ar: "التكلفة المعتبرة يمكن أن تكون: القيمة العادلة، تكلفة الاستبدال المهلكة، أو أي قيمة موثوقة أخرى في تاريخ الانتقال.", en: "Deemed cost can be: FV, depreciated replacement cost, or any other reliable value at transition date." },
    disclosure: { ar: "توفيق تفصيلي بين الأرصدة القديمة والجديدة، الإعفاءات المستخدمة، والأثر على صافي الأصول والفائض.", en: "Detailed reconciliation of old vs new balances, exemptions used, and impact on net assets and surplus." },
    example: { ar: "دولة تنتقل من الأساس النقدي إلى IPSAS: تستخدم تكلفة استبدال مهلكة لتقدير أصول الطرق التي لم تكن تُثبت سابقاً، وتُفصح عن الأثر (مثلاً 10 مليار إضافة إلى الأصول).", en: "A country transitions from cash to IPSAS: uses depreciated replacement cost for previously unrecognised roads, disclosing impact (e.g., 10B added to assets)." },
    pitfalls: { ar: ["استمرار الإعفاءات بعد انتهاء الفترة الانتقالية", "غياب توفيق شامل مع القوائم القديمة", "بيان تبني غير صريح"], en: ["Using exemptions past transition period", "Missing full reconciliation with old statements", "Non-explicit adoption statement"] },
  },
  {
    code: "IPSAS 34",
    title: { ar: "القوائم المالية المستقلة", en: "Separate Financial Statements" },
    summary: { ar: "المحاسبة عن الاستثمارات في وحدات مسيطر عليها ومشتركة وزميلة في القوائم المستقلة.", en: "Accounting for investments in controlled, joint and associate entities in separate statements." },
    scope: { ar: "يطبَّق عندما تُعد الجهة الحكومية قوائم مالية مستقلة إلى جانب المجمعة (أو وحدها).", en: "Applied when a public entity prepares separate financial statements alongside consolidated (or standalone)." },
    recognition: { ar: "الاختيار بين: (أ) التكلفة، (ب) وفق IPSAS 41 (القيمة العادلة)، (ج) طريقة حقوق الملكية. الاختيار يطبَّق بشكل متسق لكل فئة استثمار.", en: "Choice between: (a) cost, (b) per IPSAS 41 (FV), (c) equity method. Applied consistently per investment category." },
    measurement: { ar: "التوزيعات تُعالج كإيراد ما لم تكن ردَّ استثمار. عند بيع الاستثمار: الفرق بين المتحصلات والمبلغ الدفتري في الفائض/العجز.", en: "Distributions treated as revenue unless a return of investment. On disposal: difference between proceeds and carrying amount in surplus/deficit." },
    disclosure: { ar: "قائمة بالاستثمارات، الحصة المئوية، بلد النشاط، طريقة المحاسبة المختارة، وسبب اختيارها.", en: "List of investments, ownership %, country of operation, accounting method chosen, and reason." },
    example: { ar: "وزارة مالية تمتلك 100% في شركة اتصالات و45% في شركة كهرباء → القوائم المستقلة قد تعرض الاستثمارين بالتكلفة، بينما القوائم المجمعة تدمج الأولى وتطبق حقوق الملكية على الثانية.", en: "A finance ministry owns 100% of a telecom and 45% of a power company → separate statements may show both at cost; consolidated consolidates the first and equity-accounts the second." },
    pitfalls: { ar: ["الخلط بين القوائم المستقلة والمجمعة", "استخدام طرق مختلفة لاستثمارات من نفس الفئة", "معاملة رد الاستثمار كإيراد"], en: ["Confusing separate with consolidated", "Different methods for same-category investments", "Treating return of investment as revenue"] },
    related: ["IPSAS 35", "IPSAS 36"],
  },
  {
    code: "IPSAS 35",
    title: { ar: "القوائم المالية المجمعة", en: "Consolidated Financial Statements" },
    summary: { ar: "نموذج السيطرة الحكومي: (سلطة + منافع/إمكانية خدمة + قدرة الربط).", en: "Public-sector control model: (power + benefits/service potential + ability to link)." },
    scope: { ar: "الحكومة الأم تُعد قوائم مجمعة تشمل كل الوحدات المسيطر عليها (وزارات، مؤسسات، شركات عامة). الاستثناءات: أدوات استثمارية معدَّة للبيع، صناديق تقاعد.", en: "Parent government prepares consolidated statements covering all controlled entities (ministries, agencies, public companies). Exemptions: investment vehicles held for sale, pension funds." },
    recognition: { ar: "السيطرة الحكومية قد تكون بدون حصة ملكية بل عبر قوانين تعطي حق التوجيه واستيفاء المنافع أو تحقيق أهداف الخدمة.", en: "Government control may exist without ownership — via laws granting direction rights and benefits/service objectives." },
    measurement: { ar: "توحيد السياسات المحاسبية، حذف المعاملات البينية، تحديد الحصص غير المسيطرة (نادر في الحكومة). تاريخ التقرير الموحد إن أمكن.", en: "Uniform accounting policies, elimination of intragroup transactions, non-controlling interests (rare in government). Unified reporting date if possible." },
    disclosure: { ar: "قائمة الوحدات المجمعة، أساس السيطرة (خصوصاً غير التقليدي)، القيود على التحويلات، والاستثناءات.", en: "List of consolidated entities, control basis (especially non-traditional), transfer restrictions, and exemptions." },
    example: { ar: "حكومة تسيطر على مؤسسة نقدية عبر تعيين مجلس إدارتها بقانون → يتم توحيدها رغم عدم وجود حصة ملكية.", en: "Government controls a monetary authority by legally appointing its board → consolidated despite no ownership stake." },
    pitfalls: { ar: ["الاعتماد على معيار الملكية فقط", "غياب توحيد السياسات المحاسبية", "عدم حذف المعاملات البينية"], en: ["Relying only on ownership criterion", "Missing accounting policy uniformity", "Not eliminating intragroup transactions"] },
    related: ["IPSAS 34", "IPSAS 38"],
  },
  {
    code: "IPSAS 36",
    title: { ar: "الاستثمارات في الزميلة والمشاريع المشتركة", en: "Investments in Associates and Joint Ventures" },
    summary: { ar: "تطبيق طريقة حقوق الملكية على الاستثمارات ذات التأثير الجوهري أو السيطرة المشتركة.", en: "Apply equity method to investments with significant influence or joint control." },
    scope: { ar: "التأثير الجوهري = حصة 20% أو أكثر (افتراض) + قدرة على المشاركة في السياسات دون سيطرة. السيطرة المشتركة = اتفاق تعاقدي بموافقة إجماعية للأطراف.", en: "Significant influence = 20%+ (presumption) + ability to participate in policies without control. Joint control = contractual agreement requiring unanimous consent." },
    recognition: { ar: "الاستثمار يُثبت أولياً بالتكلفة ثم يُعدَّل بحصة المستثمر في التغيرات اللاحقة في صافي أصول المستثمَر فيها.", en: "Investment initially at cost then adjusted for investor's share in subsequent changes in investee's net assets." },
    measurement: { ar: "توزيعات = تخفض المبلغ الدفتري. حصة الفائض/العجز = تعدل المبلغ الدفتري وتُدرج في نتائج المستثمر. اختبار هبوط عند وجود مؤشرات.", en: "Distributions = reduce carrying amount. Share of surplus/deficit = adjust carrying amount and include in investor's results. Impairment testing when indicated." },
    disclosure: { ar: "قائمة الاستثمارات، طبيعة العلاقة، الحصة، معلومات مالية ملخصة، وأي قيود على التحويلات.", en: "List of investments, relationship nature, share, summary financials, and transfer restrictions." },
    example: { ar: "بلدية تمتلك 30% في شركة نفايات إقليمية → إثبات الاستثمار وزيادته/إنقاصه سنوياً بحصة 30% من صافي أرباح/خسائر الشركة.", en: "A municipality owns 30% in a regional waste company → recognise investment and annually adjust by 30% share of company's net surplus/deficit." },
    pitfalls: { ar: ["تطبيق الطريقة على استثمارات دون تأثير جوهري", "تجاهل توحيد السياسات مع المستثمَر فيها", "إغفال اختبار الهبوط"], en: ["Applying method without significant influence", "Not aligning policies with investee", "Skipping impairment test"] },
    related: ["IPSAS 37"],
  },
  {
    code: "IPSAS 37",
    title: { ar: "الترتيبات المشتركة", en: "Joint Arrangements" },
    summary: { ar: "التمييز بين العمليات المشتركة (حقوق في الأصول) والمشاريع المشتركة (حقوق في صافي الأصول).", en: "Distinguish joint operations (rights to assets) from joint ventures (rights to net assets)." },
    scope: { ar: "ترتيبات ينشأ فيها التزام مشترك تعاقدي بين أطراف: عمليات تعليم مشتركة بين حكومات، تحالفات صحة إقليمية، شراكات صناعية عامة.", en: "Arrangements with contractual sharing among parties: joint education operations between governments, regional health alliances, public industrial partnerships." },
    recognition: { ar: "عملية مشتركة: تعترف كل جهة بحصتها من الأصول والالتزامات والإيرادات والمصروفات. مشروع مشترك: يُحاسب بطريقة حقوق الملكية (IPSAS 36).", en: "Joint operation: each party recognises its share of assets, liabilities, revenues and expenses. Joint venture: equity method per IPSAS 36." },
    measurement: { ar: "التمييز يعتمد على الحقوق والالتزامات لكل طرف: هل له حق مباشر في أصول محددة أم في صافي أصول ناتج عن الترتيب؟", en: "Distinction based on each party's rights and obligations: direct right to specific assets, or right to net assets from arrangement?" },
    disclosure: { ar: "طبيعة الترتيبات، شكلها القانوني، الحصة، أسباب التصنيف كعملية أو مشروع.", en: "Nature of arrangements, legal form, share, and reasons for operation vs venture classification." },
    example: { ar: "وزارتان أنشأتا مركز بحث مشترك يقتسم كل منهما 50% من معداته وموازنته → عملية مشتركة: كل وزارة تُثبت حصتها 50% من الأصول والمصروفات.", en: "Two ministries create a joint research centre sharing 50% each of equipment and budget → joint operation: each recognises 50% of assets and expenses." },
    pitfalls: { ar: ["تصنيف كل الترتيبات كمشاريع مشتركة", "تجاهل التزامات مباشرة على الحصة", "إغفال الشكل القانوني في التقييم"], en: ["Classifying all arrangements as joint ventures", "Ignoring direct obligations on share", "Overlooking legal form in assessment"] },
    related: ["IPSAS 36"],
  },
  {
    code: "IPSAS 38",
    title: { ar: "الإفصاح عن الحصص في المنشآت الأخرى", en: "Disclosure of Interests in Other Entities" },
    summary: { ar: "إفصاحات موحّدة عن كل أنواع العلاقات مع المنشآت الأخرى.", en: "Unified disclosures on all types of relationships with other entities." },
    scope: { ar: "الوحدات المسيطر عليها، الزميلة، المشاريع المشتركة، الترتيبات المشتركة، المنشآت الهيكلية غير المجمعة (SPEs غير مسيطر عليها لكن ذات مخاطر).", en: "Controlled entities, associates, joint arrangements, unconsolidated structured entities (SPEs not controlled but bearing risks)." },
    recognition: { ar: "لكل نوع علاقة: الطبيعة، مخاطر التعرض، الأحكام والقيود، التركيبة القانونية والمالية.", en: "Per relationship type: nature, exposure risks, terms and restrictions, legal and financial structure." },
    measurement: { ar: "الأحكام المتخذة في تصنيف العلاقة (سيطرة، تأثير جوهري، سيطرة مشتركة)، خاصةً إذا كانت مخالفة للافتراضات المعيارية.", en: "Judgements made in classifying relationships (control, significant influence, joint control), especially when contrary to standard presumptions." },
    disclosure: { ar: "المعلومات المالية الملخصة للوحدات الجوهرية، الحصص غير المسيطرة الجوهرية، القيود على النقل، والمخاطر من المنشآت غير المجمعة.", en: "Summary financials for material entities, material non-controlling interests, transfer restrictions, and risks from unconsolidated entities." },
    example: { ar: "حكومة تفصح عن 15 وحدة مسيطر عليها مع بيان مالي مختصر لكل منها، و3 استثمارات ذات تأثير جوهري مع أسباب اعتبارها كذلك رغم حصة أقل من 20%.", en: "Government discloses 15 controlled entities with summary financials each, and 3 significant-influence investments explaining classification despite <20% stake." },
    pitfalls: { ar: ["إفصاحات مجمعة دون تفصيل الوحدات الجوهرية", "غياب الأحكام المتخذة في تصنيف علاقات ملتبسة", "إغفال المنشآت الهيكلية"], en: ["Aggregate disclosures without material entity details", "Missing judgements on ambiguous classifications", "Overlooking structured entities"] },
    related: ["IPSAS 35", "IPSAS 36", "IPSAS 37"],
  },
  {
    code: "IPSAS 39",
    title: { ar: "منافع الموظفين", en: "Employee Benefits" },
    summary: { ar: "محاسبة منافع الموظفين الحكوميين بما فيها التقاعد المحدد والمكافآت طويلة الأجل.", en: "Public-sector employee benefits including defined-benefit pensions and long-term rewards." },
    scope: {
      ar: "المنافع قصيرة الأجل (رواتب، إجازات، حوافز)، منافع ما بعد التوظيف (تقاعد محدد المنافع أو محدد الاشتراكات، رعاية صحية متقاعدين)، منافع طويلة الأجل الأخرى (خدمة طويلة)، منافع إنهاء الخدمة (تسريح، تقاعد مبكر).",
      en: "Short-term benefits (salaries, leave, incentives), post-employment (defined benefit or contribution, retiree healthcare), other long-term (long-service), termination (redundancy, early retirement).",
    },
    recognition: {
      ar: "قصيرة الأجل: مصروف عند تقديم الخدمة. محدد الاشتراكات: مصروف بمبلغ الاشتراك. محدد المنافع: قياس اكتواري باستخدام Projected Unit Credit، وإثبات (تكلفة الخدمة الحالية + الفائدة الصافية) في الفائض/العجز، وفروق إعادة القياس في صافي الأصول/حقوق الملكية.",
      en: "Short-term: expense when service rendered. Defined contribution: expense = contribution. Defined benefit: actuarial via Projected Unit Credit; recognise (current service cost + net interest) in surplus/deficit, and remeasurements in net assets/equity.",
    },
    measurement: {
      ar: "معدل الخصم = عائد سندات حكومية عالية الجودة بنفس عملة والتزام. الأصول الخطة بالقيمة العادلة. فرق تمويل الخطة = صافي التزام/أصل.",
      en: "Discount rate = high-quality government bond yield in same currency as obligation. Plan assets at FV. Funding difference = net liability/asset.",
    },
    disclosure: { ar: "خصائص الخطط، افتراضات اكتوارية، تحليل حساسية، توزيع أصول الخطة، وتوقعات النفقات المستقبلية.", en: "Plan characteristics, actuarial assumptions, sensitivity analysis, plan-asset allocation, and future funding expectations." },
    example: { ar: "خطة تقاعد حكومية للموظفين: تقييم اكتواري سنوي، مصروف الخدمة 100م، صافي فائدة على التزام صافي 800م بمعدل 4% = 32م → إثبات في العجز، فروق افتراضات في صافي الأصول.", en: "Government pension plan: annual actuarial valuation, service cost 100M, net interest on 800M net liability at 4% = 32M → recognised in deficit, assumption changes in net assets." },
    pitfalls: { ar: ["استخدام معدل خصم غير مناسب", "إثبات فروق إعادة القياس في الفائض", "معاملة خطة محددة المنافع كخطة محددة الاشتراكات"], en: ["Inappropriate discount rate", "Recognising remeasurements in surplus", "Treating defined-benefit as defined-contribution"] },
  },
  {
    code: "IPSAS 40",
    title: { ar: "اندماج جهات القطاع العام", en: "Public Sector Combinations" },
    summary: { ar: "معيار خاص بالقطاع العام يميّز بين نوعين: الاستحواذ والاندماج المتماثل (Amalgamation).", en: "Distinctive public-sector standard separating two types: acquisitions and amalgamations." },
    scope: {
      ar: "الاستحواذ: عملية تسيطر فيها جهة على جهة أخرى (كضم بلدية صغيرة لأخرى كبرى بقرار سياسي مع مقابل). الاندماج: دمج جهتين أو أكثر لإنشاء جهة جديدة، أو دمج تحت جهة قائمة، دون سيطرة طرف على آخر.",
      en: "Acquisition: entity gains control of another (e.g., political merger of small municipality into larger with consideration). Amalgamation: two or more entities combine to form new entity, or absorbed under existing one, without one controlling the other.",
    },
    recognition: {
      ar: "الاستحواذ: طريقة الاستحواذ (Acquisition Method) مماثلة لـ IFRS 3 — قياس الأصول والالتزامات المكتسبة بقيمتها العادلة، والفرق شهرة أو مكسب صفقة. الاندماج: طريقة تجميع الحصص المعدَّلة (Modified Pooling) — تجمع الأصول والالتزامات بمبالغها الدفترية دون إعادة قياس، ودون شهرة.",
      en: "Acquisition: Acquisition Method (similar to IFRS 3) — measure assets and liabilities at FV; residual = goodwill or bargain purchase gain. Amalgamation: Modified Pooling — combine assets/liabilities at carrying amounts, no remeasurement, no goodwill.",
    },
    measurement: { ar: "طبيعة العملية تُقيَّم من واقع الجوهر الاقتصادي وليس فقط الشكل القانوني. عمليات إعادة الهيكلة الحكومية عادةً تكون اندماجات.", en: "Nature assessed by economic substance, not just legal form. Government restructurings typically qualify as amalgamations." },
    disclosure: { ar: "طبيعة العملية، أطرافها، اعتبار الاستحواذ أو الاندماج، الأصول والالتزامات المدمجة، والأثر على القوائم.", en: "Nature, parties, acquisition vs amalgamation, combined assets/liabilities, and financial impact." },
    example: { ar: "دمج ثلاث بلديات صغيرة في بلدية جديدة بقرار قانوني بدون مقابل → اندماج: تجميع بالمبالغ الدفترية. لكن ضم مؤسسة خاصة بقرار حكومي وتعويض مالكيها → استحواذ: قياس بقيمة عادلة.", en: "Legal merger of three small municipalities into a new one with no consideration → amalgamation: combine at carrying amounts. But absorbing a private institution with compensation to owners → acquisition: FV measurement." },
    pitfalls: { ar: ["استخدام طريقة الاستحواذ في اندماج حقيقي", "إثبات شهرة في اندماج", "الاعتماد على الشكل القانوني فقط"], en: ["Using acquisition method in true amalgamation", "Recognising goodwill in amalgamation", "Relying solely on legal form"] },
  },
  {
    code: "IPSAS 41",
    title: { ar: "الأدوات المالية", en: "Financial Instruments" },
    summary: { ar: "النظير الحكومي لـ IFRS 9: تصنيف على أساس نموذج الأعمال و SPPI، وخسائر ائتمانية متوقعة (ECL).", en: "Public-sector counterpart of IFRS 9: classification via business model and SPPI, and expected credit losses (ECL)." },
    scope: { ar: "قروض حكومية، سندات سيادية، حسابات مستحقة القبض ضريبية، ضمانات، مشتقات (نادرة لكن موجودة في إدارة الديون).", en: "Government loans, sovereign bonds, tax receivables, guarantees, derivatives (rare but present in debt management)." },
    recognition: {
      ar: "أصول مالية تُصنف: (أ) تكلفة مطفأة، (ب) قيمة عادلة عبر صافي الأصول (FVTNA)، (ج) قيمة عادلة عبر الفائض/العجز (FVTS). التصنيف يتحدد من نموذج الأعمال (احتفاظ لتحصيل، احتفاظ للتحصيل والبيع، أو غيره) + اختبار SPPI.",
      en: "Financial assets classified as: (a) amortised cost, (b) FV through net assets (FVTNA), (c) FV through surplus/deficit (FVTS). Determined by business model (hold-to-collect, hold-to-collect-and-sell, other) + SPPI test.",
    },
    measurement: {
      ar: "الخسائر الائتمانية المتوقعة (ECL): (1) 12 شهراً للأصول عالية الجودة، (2) العمر الكامل عند تدهور جوهري في الائتمان. لضمانات الحكومة السيادية معالجة خاصة.",
      en: "ECL: (1) 12-month for high-quality assets, (2) lifetime on significant credit deterioration. Sovereign guarantees have special treatment.",
    },
    disclosure: { ar: "التصنيف والقياس، تحليل ECL، افتراضات النموذج، وتحوطات إن وجدت.", en: "Classification and measurement, ECL analysis, model assumptions, and hedges if any." },
    example: { ar: "مستحقات ضريبية 100م بعمر متوسط 6 أشهر → ECL 12 شهراً بنسبة 2% = 2م مخصص. عند تدهور الوضع الائتماني → ECL عمر كامل.", en: "Tax receivables 100M average 6-month age → 12-month ECL at 2% = 2M provision. On credit deterioration → lifetime ECL." },
    pitfalls: { ar: ["استخدام نموذج الخسارة المتكبدة (المُلغى)", "إغفال SPPI في التصنيف", "معدلات ECL غير مبنية على بيانات تاريخية"], en: ["Using superseded incurred-loss model", "Ignoring SPPI in classification", "ECL rates not based on historical data"] },
    related: ["IPSAS 28", "IPSAS 30"],
  },
  {
    code: "IPSAS 42",
    title: { ar: "المنافع الاجتماعية", en: "Social Benefits" },
    summary: { ar: "أول معيار عالمي يعالج محاسبة المنافع الاجتماعية (تأمين اجتماعي، رعاية صحية عامة، إعانات).", en: "First global standard on social benefits accounting (social security, public healthcare, welfare)." },
    scope: {
      ar: "المنافع النقدية التي تقدمها الحكومة للمواطنين لتخفيف حاجات اجتماعية (بطالة، عجز، شيخوخة، أطفال، فقر). لا يشمل المنافع مقابل خدمات (رواتب، مقاولات) ولا الرعاية الصحية العينية بالكامل.",
      en: "Cash benefits government provides to citizens to mitigate social needs (unemployment, disability, old-age, children, poverty). Excludes benefits for services (salaries, contracts) and full in-kind healthcare.",
    },
    recognition: {
      ar: "نهج إثبات الالتزام (Liability Recognition Approach): يُعترف بالالتزام فقط عند استحقاق الدفعة التالية للمستفيد المؤهل، وليس بكل المنافع المستقبلية المحتملة.",
      en: "Liability Recognition Approach: recognise liability only when next payment becomes due to eligible beneficiary — not all potential future benefits.",
    },
    measurement: {
      ar: "المبلغ = قيمة الدفعة التالية للمستفيدين المؤهلين والمعتمدين في تاريخ التقرير. إذا كانت الدورة سنوية والدفع شهرياً → التزام دفعة واحدة تالية.",
      en: "Amount = value of next payment to eligible, approved beneficiaries at reporting date. Annual cycle with monthly payment → liability for one next payment.",
    },
    disclosure: { ar: "خصائص كل برنامج، عدد المستفيدين، معدلات الإنفاق، مبلغ الالتزام المعترف به، والالتزامات المحتملة طويلة الأجل.", en: "Program characteristics, beneficiary count, spending rates, recognised liability, and long-term contingent liabilities." },
    example: { ar: "برنامج معاشات كبار السن يدفع شهرياً لمليون مستفيد بمعدل 500 ريال → التزام معترف به في تاريخ التقرير = 500 مليون (دفعة الشهر التالي). التزامات السنوات القادمة تُفصح فقط.", en: "Old-age pension program paying monthly to 1M beneficiaries at 500 → recognised liability at reporting date = 500M (next month). Future years' obligations only disclosed." },
    pitfalls: { ar: ["الاعتراف بكل الالتزامات المستقبلية كالتزام حالي", "إغفال إفصاح الاستدامة طويلة الأجل", "معاملة الرواتب كمنفعة اجتماعية"], en: ["Recognising all future obligations as current", "Missing long-term sustainability disclosure", "Treating salaries as social benefits"] },
  },
  {
    code: "IPSAS 43",
    title: { ar: "عقود الإيجار", en: "Leases" },
    summary: { ar: "نموذج المستأجر الموحد: أصل حق الاستخدام + التزام إيجار (النظير الحكومي لـ IFRS 16).", en: "Single lessee model: ROU asset + lease liability (public-sector counterpart of IFRS 16)." },
    scope: {
      ar: "جميع عقود إيجار الجهات الحكومية سواء كمستأجر أو مؤجر. إعفاءات: إيجارات قصيرة (≤12 شهراً) وأصول منخفضة القيمة (سياسة الجهة).",
      en: "All public entity leases as lessee or lessor. Exemptions: short-term (≤12 months) and low-value assets (entity policy).",
    },
    recognition: {
      ar: "المستأجر يعترف بأصل حق الاستخدام + التزام إيجار في بداية العقد. المؤجر يميّز بين إيجار تشغيلي (إيراد ثابت) وتمويلي (استبعاد الأصل وإثبات مستحق).",
      en: "Lessee recognises ROU asset + lease liability at commencement. Lessor distinguishes operating (straight-line income) from finance (derecognise asset, recognise receivable).",
    },
    measurement: {
      ar: "الالتزام = القيمة الحالية للدفعات المتبقية بمعدل الاقتراض الإضافي أو الضمني. أصل حق الاستخدام = الالتزام + دفعات مقدمة + تكاليف مباشرة + استعادة، ناقص حوافز.",
      en: "Liability = PV of remaining payments at IBR or implicit rate. ROU asset = liability + prepayments + direct costs + restoration, less incentives.",
    },
    disclosure: { ar: "قيمة أصول حق الاستخدام لكل فئة، مصروف الفائدة، الإهلاك، تحليل استحقاق الالتزامات، الإيجارات المستثناة، وحوافز.", en: "ROU asset values per class, interest expense, depreciation, liability maturity analysis, exempted leases, and incentives." },
    example: { ar: "وزارة استأجرت مبنى بـ 100 ألف شهرياً لـ 10 سنوات، معدل خصم 5% → التزام = القيمة الحالية ≈ 9.4م، أصل حق استخدام 9.4م، إهلاك سنوي 940 ألف + فائدة تنازلية.", en: "A ministry leases a building at 100K/month for 10 years, 5% discount → liability ≈ 9.4M PV, ROU asset 9.4M, 940K annual depreciation + declining interest." },
    pitfalls: { ar: ["الاستمرار في تطبيق IPSAS 13 دون انتقال", "إغفال خيارات التمديد المحتملة", "معدل خصم غير مناسب"], en: ["Continuing IPSAS 13 without transition", "Ignoring likely extension options", "Inappropriate discount rate"] },
    related: ["IPSAS 13"],
  },
  {
    code: "IPSAS 44",
    title: { ar: "الأصول غير المتداولة المحتفظ بها للبيع والعمليات المتوقفة", en: "Non-current Assets Held for Sale and Discontinued Operations" },
    summary: { ar: "قياس منفصل للأصول التي قررت الحكومة بيعها والإفصاح عن العمليات المتوقفة.", en: "Separate measurement for assets government decided to sell and disclosure of discontinued operations." },
    scope: { ar: "أصول أو مجموعات استبعاد قررت الحكومة بيعها في إطار خصخصة، إعادة هيكلة، أو التخلص من أنشطة تجارية غير رئيسية. عمليات متوقفة تشمل مكوّناً جوهرياً تم أو سيتم استبعاده.", en: "Assets/disposal groups government decided to sell via privatisation, restructuring, or exit of non-core commercial activities. Discontinued operations include material components disposed or planned for disposal." },
    recognition: { ar: "تصنيف الأصل كمحتفظ به للبيع إذا (متاح للبيع فوراً + بيع مرجّح خلال 12 شهراً + إجراءات فعلية للبيع + سعر معقول).", en: "Classified as held-for-sale if (available for immediate sale + probable sale within 12 months + active sale actions + reasonable price)." },
    measurement: { ar: "بأقل من (المبلغ الدفتري) و(القيمة العادلة − تكاليف البيع). يوقَف الإهلاك. الفرق يُثبت خسارة هبوط.", en: "At lower of (carrying amount) and (FV − costs to sell). Depreciation ceases. Difference recognised as impairment loss." },
    disclosure: { ar: "وصف الأصل/العملية، أسباب البيع، الأحداث المتوقعة، والأثر المالي. للعملية المتوقفة: عرض منفصل في الفائض/العجز.", en: "Description of asset/operation, sale reasons, expected events, and financial impact. Discontinued operations: separately presented in surplus/deficit." },
    example: { ar: "حكومة قررت خصخصة شركة كهرباء عامة → إعادة تصنيف أصولها كمحتفظ بها للبيع، إيقاف الإهلاك، قياس بأقل التكلفة والقيمة العادلة، وعرض نتائجها كعملية متوقفة.", en: "Government decides to privatise a public power company → reclassify assets as held-for-sale, cease depreciation, measure at lower of cost and FV, present results as discontinued operations." },
    pitfalls: { ar: ["استمرار الإهلاك بعد التصنيف", "تصنيف دون التزام فعلي بالبيع", "عدم عرض العملية المتوقفة بشكل منفصل"], en: ["Continuing depreciation post-classification", "Classifying without actual sale commitment", "Not presenting discontinued operations separately"] },
  },
];

// ---------------------------------------------------------------------------

export const academies: AcademyDetail[] = [
  {
    slug: "ifrs",
    name: { ar: "أكاديمية IFRS", en: "IFRS Academy" },
    tagline: {
      ar: "إتقان معايير التقارير المالية الدولية بالتطبيق العملي",
      en: "Master the International Financial Reporting Standards by doing",
    },
    overview: {
      ar: "برنامج شامل لتغطية معايير IFRS النشطة (40+ معياراً) مع شرح عميق لكل معيار (النطاق، الإثبات، القياس، الإفصاح، أمثلة عملية، أخطاء شائعة)، وتطبيقات داخل بيئة محاكاة لشركات افتراضية متعددة القطاعات (تجارة، صناعة، مقاولات، خدمات، مالية)، واختبارات تقييم مرحلية. مناسب للمحاسبين والمراجعين والمحللين الماليين الراغبين في الحصول على مهارة معترف بها دولياً.",
      en: "A comprehensive program covering all active IFRS standards (40+) with deep per-standard explanations (scope, recognition, measurement, disclosure, worked examples, pitfalls), simulation-based applications across multi-sector virtual companies (trading, manufacturing, construction, services, financial) and milestone assessments. Suited for accountants, auditors and analysts seeking an internationally recognised skill.",
    },
    duration: { ar: "16 أسبوعاً", en: "16 weeks" },
    modules: [
      {
        title: { ar: "الإطار المفاهيمي وأساسيات IFRS", en: "Conceptual Framework & IFRS Basics" },
        topics: {
          ar: [
            "الإطار المفاهيمي للتقارير المالية (2018)",
            "أهداف وخصائص المعلومات المالية المفيدة",
            "تعريف وإثبات وقياس عناصر القوائم",
            "IAS 1 عرض القوائم المالية",
            "IAS 8 السياسات والتقديرات والأخطاء",
            "IAS 10 الأحداث اللاحقة لتاريخ التقرير",
          ],
          en: [
            "Conceptual Framework (2018)",
            "Objectives and qualitative characteristics",
            "Definition, recognition and measurement of elements",
            "IAS 1 Presentation",
            "IAS 8 Policies, estimates and errors",
            "IAS 10 Events after reporting date",
          ],
        },
      },
      {
        title: { ar: "الأصول غير المالية", en: "Non-financial Assets" },
        topics: {
          ar: [
            "IAS 16 الممتلكات والآلات والمعدات",
            "IAS 38 الأصول غير الملموسة",
            "IAS 40 العقارات الاستثمارية",
            "IAS 36 الهبوط في قيمة الأصول",
            "IFRS 5 الأصول المحتفظ بها للبيع",
            "IAS 2 المخزون",
            "IAS 23 تكاليف الاقتراض",
          ],
          en: [
            "IAS 16 PPE",
            "IAS 38 Intangible Assets",
            "IAS 40 Investment Property",
            "IAS 36 Impairment",
            "IFRS 5 Held for Sale",
            "IAS 2 Inventories",
            "IAS 23 Borrowing Costs",
          ],
        },
      },
      {
        title: { ar: "الإيرادات والعقود والإيجار", en: "Revenue, Contracts & Leases" },
        topics: {
          ar: [
            "IFRS 15 الإيرادات من العقود مع العملاء — نموذج الخطوات الخمس",
            "تطبيقات عقود الإنشاءات",
            "IFRS 16 عقود الإيجار — المستأجر والمؤجر",
            "IFRS 17 عقود التأمين (مقدمة)",
          ],
          en: [
            "IFRS 15 five-step revenue model",
            "Construction contract applications",
            "IFRS 16 Leases — lessee and lessor",
            "IFRS 17 Insurance Contracts (intro)",
          ],
        },
      },
      {
        title: { ar: "الأدوات المالية والالتزامات", en: "Financial Instruments & Liabilities" },
        topics: {
          ar: [
            "IFRS 9 التصنيف والقياس واختبار SPPI ونموذج الأعمال",
            "نموذج الخسائر الائتمانية المتوقعة ECL ثلاث مراحل",
            "محاسبة التحوط",
            "IAS 32 العرض و IFRS 7 الإفصاح و IFRS 13 القيمة العادلة",
            "IAS 37 المخصصات والالتزامات المحتملة",
          ],
          en: [
            "IFRS 9 classification, SPPI test and business model",
            "Three-stage ECL model",
            "Hedge accounting",
            "IAS 32 / IFRS 7 / IFRS 13",
            "IAS 37 Provisions",
          ],
        },
      },
      {
        title: { ar: "الضرائب والمنافع والقطاعات", en: "Tax, Benefits & Segments" },
        topics: {
          ar: [
            "IAS 12 الضرائب الجارية والمؤجلة",
            "IAS 19 منافع الموظفين والمنافع المحددة",
            "IFRS 2 الدفع على أساس الأسهم",
            "IFRS 8 القطاعات التشغيلية",
            "IAS 33 ربحية السهم",
          ],
          en: [
            "IAS 12 Current & Deferred Tax",
            "IAS 19 Employee Benefits",
            "IFRS 2 Share-based Payment",
            "IFRS 8 Operating Segments",
            "IAS 33 EPS",
          ],
        },
      },
      {
        title: { ar: "الترجمة والتجميع", en: "Translation & Group Reporting" },
        topics: {
          ar: [
            "IAS 21 آثار التغيرات في أسعار الصرف",
            "IFRS 3 اندماج الأعمال وحساب الشهرة",
            "IFRS 10 القوائم المالية المجمعة",
            "IFRS 11 الترتيبات المشتركة و IAS 28 الزميلة",
            "IFRS 12 الإفصاح عن الحصص",
          ],
          en: [
            "IAS 21 FX",
            "IFRS 3 Business Combinations & Goodwill",
            "IFRS 10 Consolidation",
            "IFRS 11 / IAS 28",
            "IFRS 12 Disclosures",
          ],
        },
      },
      {
        title: { ar: "العرض الجديد والتطبيقات النهائية", en: "New Presentation & Capstone" },
        topics: {
          ar: [
            "IFRS 18 العرض والإفصاح الجديد (نافذ 2027)",
            "IFRS 19 إعفاءات إفصاح التابعة",
            "إعداد قوائم مالية كاملة لشركة افتراضية",
            "ملاحظات الإيضاحات الكاملة",
            "اختبار محاكاة الفحص الفني",
          ],
          en: [
            "IFRS 18 Presentation (effective 2027)",
            "IFRS 19 Subsidiary Disclosures",
            "Full IFRS statements for a virtual company",
            "Complete note disclosures",
            "Technical review simulation",
          ],
        },
      },
    ],
    standards: ifrsStandards,
    deliverables: {
      ar: [
        "شهادة إتمام أكاديمية IFRS من BMK",
        "ملف عمل كامل لشركة افتراضية مطبقة عليها المعايير",
        "تقرير أداء وتقييم تفصيلي بكل معيار",
        "إدراج الإنجاز في سجل الخبرة الافتراضية",
      ],
      en: [
        "BMK IFRS Academy certificate",
        "Full workfile of a virtual company applying the standards",
        "Detailed performance report per standard",
        "Entry in your Virtual Experience transcript",
      ],
    },
  },
  {
    slug: "ipsas",
    name: { ar: "أكاديمية IPSAS", en: "IPSAS Academy" },
    tagline: {
      ar: "متخصصة في معايير المحاسبة الدولية للقطاع العام",
      en: "Specialised in International Public Sector Accounting Standards",
    },
    overview: {
      ar: "برنامج موجه للعاملين في الجهات الحكومية والوحدات شبه الحكومية والمنظمات الدولية. يغطي جميع معايير IPSAS النشطة (40+ معياراً) مع شرح عميق لكل معيار وتطبيقات عملية على وحدة حكومية افتراضية: إعداد الموازنة، تنفيذها، إعداد التقارير، إدارة الأصول الحكومية، الإيرادات الضريبية وغير الضريبية، والمنافع الاجتماعية.",
      en: "Targeted at staff in government entities, semi-governmental units and international organisations. Covers all active IPSAS standards (40+) with deep per-standard explanations and practical applications on a virtual government unit: budget preparation, execution, reporting, government asset management, tax and non-tax revenue, and social benefits.",
    },
    duration: { ar: "14 أسبوعاً", en: "14 weeks" },
    modules: [
      {
        title: { ar: "مدخل ومحاسبة القطاع العام", en: "Introduction to Public Sector Accounting" },
        topics: {
          ar: [
            "خصائص القطاع العام والفرق عن الخاص",
            "أساس الاستحقاق مقابل الأساس النقدي",
            "الإطار المفاهيمي IPSAS",
            "هيكل الحسابات الحكومي (GFS)",
            "IPSAS 33 تبني IPSAS لأول مرة",
          ],
          en: [
            "Public vs private sector characteristics",
            "Accrual vs cash basis",
            "IPSAS Conceptual Framework",
            "Government Finance Statistics (GFS)",
            "IPSAS 33 First-time adoption",
          ],
        },
      },
      {
        title: { ar: "العرض والإفصاح والموازنة", en: "Presentation, Disclosure & Budget" },
        topics: {
          ar: [
            "IPSAS 1 عرض القوائم المالية",
            "IPSAS 2 قائمة التدفقات النقدية",
            "IPSAS 3 السياسات والتقديرات",
            "IPSAS 24 عرض الموازنة",
            "IPSAS 14 الأحداث اللاحقة",
          ],
          en: [
            "IPSAS 1 Presentation",
            "IPSAS 2 Cash Flows",
            "IPSAS 3 Policies & Estimates",
            "IPSAS 24 Budget Presentation",
            "IPSAS 14 Subsequent Events",
          ],
        },
      },
      {
        title: { ar: "الأصول الحكومية", en: "Public Sector Assets" },
        topics: {
          ar: [
            "IPSAS 12 المخزون",
            "IPSAS 17 الممتلكات والآلات والمعدات والبنية التحتية",
            "IPSAS 31 الأصول غير الملموسة",
            "IPSAS 21 و 26 الهبوط في الأصول",
            "إدارة الأصول التراثية",
          ],
          en: [
            "IPSAS 12 Inventories",
            "IPSAS 17 PPE & infrastructure",
            "IPSAS 31 Intangibles",
            "IPSAS 21 & 26 Impairment",
            "Heritage assets",
          ],
        },
      },
      {
        title: { ar: "الإيرادات والمصروفات والمنافع", en: "Revenues, Expenses & Benefits" },
        topics: {
          ar: [
            "IPSAS 9 إيرادات معاملات التبادل",
            "IPSAS 23 إيرادات اللاتبادل (الضرائب والتحويلات)",
            "محاسبة المنح والإعانات",
            "IPSAS 39 منافع الموظفين",
            "IPSAS 42 المنافع الاجتماعية",
          ],
          en: [
            "IPSAS 9 Exchange revenue",
            "IPSAS 23 Non-exchange revenue",
            "Grants accounting",
            "IPSAS 39 Employee benefits",
            "IPSAS 42 Social benefits",
          ],
        },
      },
      {
        title: { ar: "الأدوات المالية والإيجار وPPP", en: "Financial Instruments, Leases & PPP" },
        topics: {
          ar: [
            "IPSAS 28/30 العرض والإفصاح للأدوات المالية",
            "IPSAS 41 الأدوات المالية (ECL)",
            "IPSAS 43 عقود الإيجار (ROU)",
            "IPSAS 32 ترتيبات الامتياز للخدمات (المانح)",
          ],
          en: [
            "IPSAS 28/30 FI Presentation & Disclosures",
            "IPSAS 41 FI (ECL)",
            "IPSAS 43 Leases (ROU)",
            "IPSAS 32 Service Concessions (grantor)",
          ],
        },
      },
      {
        title: { ar: "التجميع والمنشآت الحكومية", en: "Consolidation & Public Entities" },
        topics: {
          ar: [
            "IPSAS 34 المستقلة",
            "IPSAS 35 المجمعة",
            "IPSAS 36 الزميلة والمشاريع المشتركة",
            "IPSAS 37 الترتيبات المشتركة",
            "IPSAS 38 الإفصاح عن الحصص",
            "IPSAS 40 اندماج جهات القطاع العام",
          ],
          en: [
            "IPSAS 34 Separate",
            "IPSAS 35 Consolidated",
            "IPSAS 36 Associates/JVs",
            "IPSAS 37 Joint Arrangements",
            "IPSAS 38 Interests Disclosure",
            "IPSAS 40 Public Sector Combinations",
          ],
        },
      },
      {
        title: { ar: "تطبيق نهائي على جهة حكومية", en: "Capstone on a Government Entity" },
        topics: {
          ar: [
            "إعداد موازنة سنوية كاملة",
            "تنفيذ الموازنة ومحاسبة الالتزامات",
            "إعداد القوائم المالية الحكومية النهائية",
            "تقرير المطابقة بين الموازنة والتنفيذ (IPSAS 24)",
          ],
          en: [
            "Full annual budget preparation",
            "Budget execution & commitment accounting",
            "Final government statements",
            "Budget-execution reconciliation (IPSAS 24)",
          ],
        },
      },
    ],
    standards: ipsasStandards,
    deliverables: {
      ar: [
        "شهادة إتمام أكاديمية IPSAS من BMK",
        "ملف موازنة سنوية كاملة لجهة حكومية افتراضية",
        "تقارير مالية حكومية مطبقة عملياً",
        "تقييم تفصيلي بكل معيار",
      ],
      en: [
        "BMK IPSAS Academy certificate",
        "Full annual budget workfile for a virtual government entity",
        "Practically applied public-sector financial reports",
        "Detailed per-standard assessment",
      ],
    },
  },
  // ======================== LEVEL 1: Basic Accounting ========================
  {
    slug: "basic-accounting",
    name: { ar: "أساسيات المحاسبة", en: "Basic Accounting" },
    tagline: { ar: "ابدأ من الصفر — المدين والدائن والمعادلة المحاسبية", en: "Start from zero — debits, credits & the accounting equation" },
    overview: {
      ar: "أكاديمية الأساسيات تبني قاعدتك المحاسبية من الصفر: المدين والدائن، دليل الحسابات، القيود اليومية، والمعادلة المحاسبية. كل درس يرتبط بتدريب عملي داخل بيئة المحاكاة.",
      en: "Build your accounting foundation from scratch: debits and credits, chart of accounts, journal entries, and the accounting equation. Each lesson links to hands-on practice in the simulation.",
    },
    duration: { ar: "٤ دروس · ~٨٠ دقيقة", en: "4 lessons · ~80 min" },
    modules: [
      { title: { ar: "المدين والدائن", en: "Debits & Credits" }, topics: { ar: ["تعريف المدين والدائن", "أنواع الحسابات وطبيعتها", "أمثلة عملية"], en: ["Defining debits and credits", "Account types and normal balances", "Worked examples"] } },
      { title: { ar: "دليل الحسابات", en: "Chart of Accounts" }, topics: { ar: ["تصميم دليل الحسابات", "الترقيم والتصنيف", "أفضل الممارسات"], en: ["COA design", "Numbering and classification", "Best practices"] } },
      { title: { ar: "القيود اليومية", en: "Journal Entries" }, topics: { ar: ["تسجيل المعاملات", "الترحيل لدفتر الأستاذ", "اكتشاف الأخطاء"], en: ["Recording transactions", "Posting to the ledger", "Error detection"] } },
      { title: { ar: "المعادلة المحاسبية", en: "The Accounting Equation" }, topics: { ar: ["الأصول = الالتزامات + حقوق الملكية", "أثر المعاملات", "الميزانية العمومية"], en: ["Assets = Liabilities + Equity", "Transaction impact", "The balance sheet"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["فهم كامل للمدين والدائن", "تصميم دليل حسابات", "تسجيل قيود يومية بشكل صحيح", "شهادة إتمام المستوى الأول"],
      en: ["Full understanding of debits and credits", "Design a chart of accounts", "Record journal entries correctly", "Level 1 completion certificate"],
    },
  },
  // ======================== LEVEL 2: Accounting Cycle ========================
  {
    slug: "accounting-cycle",
    name: { ar: "الدورة المحاسبية", en: "The Accounting Cycle" },
    tagline: { ar: "من ميزان المراجعة إلى القوائم المالية", en: "From trial balance to financial statements" },
    overview: {
      ar: "تعلّم الدورة المحاسبية الكاملة: ميزان المراجعة، قيود التسوية، قيود الإقفال، وإعداد القوائم المالية الأربع.",
      en: "Master the full accounting cycle: trial balance, adjusting entries, closing entries, and preparing the four financial statements.",
    },
    duration: { ar: "٣ دروس · ~٧٥ دقيقة", en: "3 lessons · ~75 min" },
    modules: [
      { title: { ar: "ميزان المراجعة", en: "Trial Balance" }, topics: { ar: ["إعداد ميزان المراجعة", "اكتشاف الأخطاء", "حدود ميزان المراجعة"], en: ["Preparing the trial balance", "Error detection", "Limitations"] } },
      { title: { ar: "قيود التسوية", en: "Adjusting Entries" }, topics: { ar: ["المستحقات والمؤجلات", "الإهلاك", "أثر التسويات على القوائم"], en: ["Accruals and deferrals", "Depreciation", "Impact on statements"] } },
      { title: { ar: "الإقفال والقوائم المالية", en: "Closing & Statements" }, topics: { ar: ["قيود الإقفال", "القوائم المالية الأربع", "الحسابات الدائمة والمؤقتة"], en: ["Closing entries", "The four financial statements", "Permanent vs temporary accounts"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["إعداد ميزان مراجعة كامل", "تسجيل قيود التسوية والإقفال", "إعداد القوائم المالية", "شهادة إتمام المستوى الثاني"],
      en: ["Prepare a full trial balance", "Record adjusting and closing entries", "Prepare financial statements", "Level 2 completion certificate"],
    },
  },
  // ======================== LEVEL 3: Financial Accounting ========================
  {
    slug: "financial-accounting",
    name: { ar: "المحاسبة المالية", en: "Financial Accounting" },
    tagline: { ar: "الإطار المفاهيمي وتطبيقات IFRS الأساسية", en: "Conceptual Framework & core IFRS applications" },
    overview: {
      ar: "تعمّق في الإطار المفاهيمي لـ IFRS، الاعتراف بالإيراد (IFRS 15)، وقياس المخزون (IAS 2) مع تطبيقات عملية.",
      en: "Deep dive into the IFRS Conceptual Framework, revenue recognition (IFRS 15), and inventory measurement (IAS 2) with practical applications.",
    },
    duration: { ar: "٣ دروس · ~٧٠ دقيقة", en: "3 lessons · ~70 min" },
    modules: [
      { title: { ar: "الإطار المفاهيمي", en: "Conceptual Framework" }, topics: { ar: ["الخصائص النوعية", "عناصر القوائم", "أسس القياس"], en: ["Qualitative characteristics", "Statement elements", "Measurement bases"] } },
      { title: { ar: "IFRS 15 — الإيراد", en: "IFRS 15 — Revenue" }, topics: { ar: ["النموذج من خمس خطوات", "التزامات الأداء", "الاعتراف بمرور الوقت"], en: ["Five-step model", "Performance obligations", "Over-time recognition"] } },
      { title: { ar: "IAS 2 — المخزون", en: "IAS 2 — Inventory" }, topics: { ar: ["تكلفة المخزون", "FIFO والمتوسط المرجح", "صافي القيمة القابلة للتحقق"], en: ["Inventory cost", "FIFO and weighted average", "Net realizable value"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["تطبيق الإطار المفاهيمي", "حالات عملية IFRS 15", "قياس المخزون وفق IAS 2", "شهادة إتمام المستوى الثالث"],
      en: ["Apply the Conceptual Framework", "IFRS 15 case studies", "IAS 2 inventory measurement", "Level 3 completion certificate"],
    },
  },
  // ======================== LEVEL 4: Cost Accounting ========================
  {
    slug: "cost-accounting",
    name: { ar: "محاسبة التكاليف", en: "Cost Accounting" },
    tagline: { ar: "تكاليف الأوامر والمراحل وتحليل التعادل", en: "Job/process costing, ABC & break-even analysis" },
    overview: {
      ar: "أتقن تقنيات محاسبة التكاليف: تكاليف الأوامر والمراحل، التكاليف على أساس الأنشطة (ABC)، وتحليل التكلفة-الحجم-الربح.",
      en: "Master cost accounting techniques: job and process costing, activity-based costing (ABC), and cost-volume-profit analysis.",
    },
    duration: { ar: "٣ دروس · ~٨٠ دقيقة", en: "3 lessons · ~80 min" },
    modules: [
      { title: { ar: "تكاليف الأوامر والمراحل", en: "Job & Process Costing" }, topics: { ar: ["بطاقة تكلفة الأمر", "الوحدات المكافئة", "متى نستخدم كل نظام"], en: ["Job cost sheet", "Equivalent units", "When to use each system"] } },
      { title: { ar: "التكاليف على أساس الأنشطة", en: "Activity-Based Costing" }, topics: { ar: ["محركات التكلفة", "مجمعات الأنشطة", "دقة أعلى في التكاليف"], en: ["Cost drivers", "Activity cost pools", "More accurate costing"] } },
      { title: { ar: "تحليل التعادل", en: "CVP Analysis" }, topics: { ar: ["هامش المساهمة", "نقطة التعادل", "هامش الأمان"], en: ["Contribution margin", "Break-even point", "Margin of safety"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["حساب تكاليف منتجات بطرق مختلفة", "تطبيق ABC", "تحليل التعادل والقرارات", "شهادة إتمام المستوى الرابع"],
      en: ["Calculate product costs with different methods", "Apply ABC", "Break-even and decision analysis", "Level 4 completion certificate"],
    },
  },
  // ======================== LEVEL 5: Management Accounting ========================
  {
    slug: "management-accounting",
    name: { ar: "المحاسبة الإدارية", en: "Management Accounting" },
    tagline: { ar: "الموازنات والانحرافات والقرارات", en: "Budgets, variances & decision-making" },
    overview: {
      ar: "أدوات المحاسبة الإدارية: إعداد الموازنات، تحليل الانحرافات، واتخاذ القرارات باستخدام التكاليف ذات الصلة.",
      en: "Management accounting tools: budgeting, variance analysis, and relevant-cost decision making.",
    },
    duration: { ar: "٣ دروس · ~٨٠ دقيقة", en: "3 lessons · ~80 min" },
    modules: [
      { title: { ar: "الموازنات", en: "Budgeting" }, topics: { ar: ["الموازنة الرئيسية", "الموازنات المرنة", "موازنة النقد"], en: ["Master budget", "Flexible budgets", "Cash budget"] } },
      { title: { ar: "تحليل الانحرافات", en: "Variance Analysis" }, topics: { ar: ["انحرافات المواد والعمل", "انحرافات الأعباء", "موافق وغير موافق"], en: ["Materials and labor variances", "Overhead variances", "Favorable vs unfavorable"] } },
      { title: { ar: "اتخاذ القرارات", en: "Decision Making" }, topics: { ar: ["التكاليف ذات الصلة", "الصنع أو الشراء", "الموارد المقيدة"], en: ["Relevant costs", "Make or buy", "Constrained resources"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["إعداد موازنة شاملة", "تحليل انحرافات كامل", "تقرير قرارات بالتكاليف ذات الصلة", "شهادة إتمام المستوى الخامس"],
      en: ["Prepare a comprehensive budget", "Full variance analysis", "Relevant-cost decision report", "Level 5 completion certificate"],
    },
  },
  // ======================== LEVEL 6: Auditing ========================
  {
    slug: "auditing",
    name: { ar: "المراجعة والتدقيق", en: "Auditing" },
    tagline: { ar: "تخطيط المراجعة والأدلة وتقرير المراجع", en: "Audit planning, evidence & the audit report" },
    overview: {
      ar: "تعلّم أساسيات المراجعة وفق معايير ISA: تخطيط المراجعة وتقييم المخاطر، أدلة المراجعة والإجراءات، الرقابة الداخلية وتقرير المراجعة.",
      en: "Learn audit fundamentals per ISA standards: planning and risk assessment, audit evidence and procedures, internal controls and the audit report.",
    },
    duration: { ar: "٣ دروس · ~٨٠ دقيقة", en: "3 lessons · ~80 min" },
    modules: [
      { title: { ar: "تخطيط المراجعة", en: "Audit Planning" }, topics: { ar: ["تقييم المخاطر (ISA 315)", "الأهمية النسبية (ISA 320)", "مخاطر المراجعة"], en: ["Risk assessment (ISA 315)", "Materiality (ISA 320)", "Audit risk model"] } },
      { title: { ar: "أدلة المراجعة", en: "Audit Evidence" }, topics: { ar: ["الكفاية والملاءمة", "إجراءات المراجعة السبعة", "موثوقية الأدلة"], en: ["Sufficiency and appropriateness", "Seven audit procedures", "Evidence reliability"] } },
      { title: { ar: "الرقابة والتقرير", en: "Controls & Report" }, topics: { ar: ["إطار COSO", "أنواع آراء المراجعة", "ISA 700/705"], en: ["COSO framework", "Types of audit opinions", "ISA 700/705"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["خطة مراجعة كاملة", "تقييم مخاطر وتحديد أهمية نسبية", "صياغة تقرير مراجعة", "شهادة إتمام المستوى السادس"],
      en: ["Complete audit plan", "Risk assessment and materiality determination", "Draft an audit report", "Level 6 completion certificate"],
    },
  },
  // ======================== LEVEL 7: Taxation ========================
  {
    slug: "taxation",
    name: { ar: "الضرائب", en: "Taxation" },
    tagline: { ar: "ضريبة القيمة المضافة وضريبة الدخل والتخطيط الضريبي", en: "VAT, income tax & tax planning" },
    overview: {
      ar: "أساسيات الضرائب: ضريبة القيمة المضافة، ضريبة الدخل والاستقطاع، والتخطيط الضريبي والامتثال.",
      en: "Tax fundamentals: VAT mechanics, income and withholding tax, and tax planning and compliance.",
    },
    duration: { ar: "٣ دروس · ~٧٠ دقيقة", en: "3 lessons · ~70 min" },
    modules: [
      { title: { ar: "ضريبة القيمة المضافة", en: "VAT" }, topics: { ar: ["آلية عمل الضريبة", "المدخلات والمخرجات", "المعفاة والصفرية"], en: ["How VAT works", "Input and output VAT", "Exempt vs zero-rated"] } },
      { title: { ar: "ضريبة الدخل", en: "Income Tax" }, topics: { ar: ["الدخل الخاضع", "الفروق الدائمة والمؤقتة", "الضريبة المؤجلة (IAS 12)"], en: ["Taxable income", "Permanent and temporary differences", "Deferred tax (IAS 12)"] } },
      { title: { ar: "التخطيط والامتثال", en: "Planning & Compliance" }, topics: { ar: ["التخطيط الضريبي المشروع", "أسعار التحويل", "متطلبات الامتثال"], en: ["Legitimate tax planning", "Transfer pricing", "Compliance requirements"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["حساب ضريبة القيمة المضافة", "إعداد إقرار ضريبة دخل", "خطة تخطيط ضريبي", "شهادة إتمام المستوى السابع"],
      en: ["Calculate VAT", "Prepare an income tax return", "Tax planning strategy", "Level 7 completion certificate"],
    },
  },
  // ======================== LEVEL 10: Financial Leadership ========================
  {
    slug: "financial-leadership",
    name: { ar: "القيادة المالية", en: "Financial Leadership" },
    tagline: { ar: "التخطيط الاستراتيجي والاندماجات والمحاسبة الجنائية", en: "Strategic planning, M&A & forensic accounting" },
    overview: {
      ar: "المستوى النهائي: التخطيط المالي الاستراتيجي، الاندماجات والاستحواذات وإعادة الهيكلة، والمحاسبة الجنائية واكتشاف الاحتيال.",
      en: "The capstone level: strategic financial planning, mergers & acquisitions, and forensic accounting and fraud detection.",
    },
    duration: { ar: "٣ دروس · ~٩٥ دقيقة", en: "3 lessons · ~95 min" },
    modules: [
      { title: { ar: "التخطيط المالي الاستراتيجي", en: "Strategic Financial Planning" }, topics: { ar: ["التنبؤ المالي", "هيكل رأس المال", "الموازنة الرأسمالية"], en: ["Financial forecasting", "Capital structure", "Capital budgeting"] } },
      { title: { ar: "الاندماجات والاستحواذات", en: "Mergers & Acquisitions" }, topics: { ar: ["التقييم والفحص النافي للجهالة", "IFRS 3 — اندماج الأعمال", "تخطيط الدمج"], en: ["Valuation and due diligence", "IFRS 3 — Business combinations", "Integration planning"] } },
      { title: { ar: "المحاسبة الجنائية", en: "Forensic Accounting" }, topics: { ar: ["مثلث الاحتيال", "علامات التحذير", "تقنيات الاكتشاف (بنفورد)"], en: ["The fraud triangle", "Red flags", "Detection techniques (Benford's Law)"] } },
    ],
    standards: [],
    deliverables: {
      ar: ["تقييم استثماري (NPV/IRR)", "تحليل اندماج كامل", "تقرير محاسبة جنائية", "شهادة إتمام المستوى العاشر"],
      en: ["Investment appraisal (NPV/IRR)", "Full M&A analysis", "Forensic accounting report", "Level 10 completion certificate"],
    },
  },
];

export function getAcademyBySlug(slug: string) {
  return academies.find((a) => a.slug === slug);
}
