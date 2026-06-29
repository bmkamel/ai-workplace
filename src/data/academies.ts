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
    title: { ar: "الإطار المفاهيمي للقطاع العام", en: "IPSAS Conceptual Framework" },
    summary: { ar: "أهداف التقارير المالية للجهات الحكومية ومستخدميها.", en: "Objectives of public-sector financial reporting and its users." },
    scope: { ar: "يركز على المساءلة عن استخدام الموارد العامة بجانب اتخاذ القرار. يحدد عناصر فريدة للقطاع العام مثل الموارد الخاضعة للرقابة بدون منافع اقتصادية مباشرة، والالتزامات المفروضة بقوة القانون أو السياسة العامة.", en: "Emphasises accountability for public resources alongside decision making. Identifies public-sector elements such as service-potential resources without direct economic benefits, and legally/policy-imposed obligations." },
  },
  {
    code: "IPSAS 1",
    title: { ar: "عرض القوائم المالية", en: "Presentation of Financial Statements" },
    summary: { ar: "هيكل قوائم الجهة الحكومية الكاملة.", en: "Structure of a public-sector entity's full statements." },
    scope: { ar: "خمس قوائم: المركز المالي، الأداء المالي، التغيرات في صافي الأصول/حقوق الملكية، التدفقات النقدية، مقارنة الموازنة بالتنفيذ (إن طُبق IPSAS 24)، والإيضاحات.", en: "Five statements: financial position, financial performance, changes in net assets/equity, cash flows, budget vs actual (if IPSAS 24 applied), and notes." },
  },
  {
    code: "IPSAS 2",
    title: { ar: "قائمة التدفقات النقدية", en: "Cash Flow Statements" },
    summary: { ar: "تصنيف التدفقات الحكومية إلى تشغيلية واستثمارية وتمويلية.", en: "Classify government cash flows into operating, investing and financing." },
  },
  {
    code: "IPSAS 3",
    title: { ar: "السياسات والتقديرات والأخطاء", en: "Accounting Policies, Estimates and Errors" },
    summary: { ar: "موازٍ لـ IAS 8 مع تكييف للقطاع العام.", en: "Mirrors IAS 8, tailored for the public sector." },
  },
  {
    code: "IPSAS 4",
    title: { ar: "آثار التغيرات في أسعار الصرف", en: "Effects of Changes in Foreign Exchange Rates" },
    summary: { ar: "العملة الوظيفية للجهة الحكومية وفروق الترجمة.", en: "Functional currency for a public entity and translation differences." },
  },
  {
    code: "IPSAS 5",
    title: { ar: "تكاليف الاقتراض", en: "Borrowing Costs" },
    summary: { ar: "خيار المصروف الفوري أو الرسملة على الأصول المؤهلة.", en: "Option to expense or capitalise on qualifying assets." },
  },
  {
    code: "IPSAS 9",
    title: { ar: "الإيرادات من معاملات التبادل", en: "Revenue from Exchange Transactions" },
    summary: { ar: "بيع سلع، تقديم خدمات، فوائد، عوائد، توزيعات.", en: "Sale of goods, rendering of services, interest, royalties, dividends." },
    measurement: { ar: "يُقاس الإيراد بالقيمة العادلة للمقابل المستلم أو المستحق. يُعترف به عند تحويل المخاطر والمنافع الجوهرية ويمكن قياسه بشكل موثوق وتدفق المنافع محتمل.", en: "Revenue measured at FV of consideration received or receivable. Recognised when significant risks/rewards transfer, reliable measurement, and probable inflow." },
  },
  {
    code: "IPSAS 12",
    title: { ar: "المخزون", en: "Inventories" },
    summary: { ar: "أقل من التكلفة وصافي القيمة القابلة للتحقق أو القيمة الحالية للاستبدال.", en: "Lower of cost and NRV, or current replacement cost." },
  },
  {
    code: "IPSAS 13",
    title: { ar: "عقود الإيجار", en: "Leases" },
    summary: { ar: "النموذج المعدّل قبل تبني IFRS 16 مع IPSAS 43 لاحقاً.", en: "Pre-IFRS 16 model; superseded by IPSAS 43 on adoption." },
  },
  {
    code: "IPSAS 14",
    title: { ar: "الأحداث اللاحقة لتاريخ التقرير", en: "Events After the Reporting Date" },
    summary: { ar: "تمييز الأحداث المعدِّلة عن غير المعدِّلة.", en: "Distinguish adjusting vs non-adjusting events." },
  },
  {
    code: "IPSAS 17",
    title: { ar: "الممتلكات والآلات والمعدات", en: "Property, Plant and Equipment" },
    summary: { ar: "الإثبات والقياس والإهلاك للأصول الحكومية المادية.", en: "Recognition, measurement and depreciation of public-sector PPE." },
    scope: { ar: "يشمل البنية التحتية (طرق، جسور، شبكات صرف)، الأصول التراثية (إن اختير الاعتراف بها)، ومعدات الدفاع. للقطاع العام مرونة في قياس الأصول الموروثة عبر تكلفة بديلة عند الانتقال.", en: "Includes infrastructure (roads, bridges, sewage), heritage assets (if recognition is elected), and defence equipment. Public-sector flexibility in measuring inherited assets via deemed cost on transition." },
  },
  {
    code: "IPSAS 18",
    title: { ar: "تقارير قطاعات", en: "Segment Reporting" },
    summary: { ar: "إفصاح عن قطاعات الخدمة وقطاعات جغرافية.", en: "Service and geographic segment disclosures." },
  },
  {
    code: "IPSAS 19",
    title: { ar: "المخصصات والالتزامات والأصول المحتملة", en: "Provisions, Contingent Liabilities and Contingent Assets" },
    summary: { ar: "موازٍ لـ IAS 37.", en: "Mirrors IAS 37." },
  },
  {
    code: "IPSAS 20",
    title: { ar: "إفصاحات الأطراف ذات العلاقة", en: "Related Party Disclosures" },
    summary: { ar: "يشمل الوزراء وكبار المسؤولين والوحدات الحكومية ذات الصلة.", en: "Includes ministers, key officials and related government units." },
  },
  {
    code: "IPSAS 21",
    title: { ar: "هبوط الأصول غير المولِّدة للنقد", en: "Impairment of Non-Cash-Generating Assets" },
    summary: { ar: "للأصول التي يكون هدفها الأساسي تقديم خدمة عامة.", en: "For assets whose primary purpose is delivering public service." },
    measurement: { ar: "المبلغ القابل للاسترداد = الأعلى من القيمة العادلة − تكاليف البيع وقيمة الاستخدام بأسلوب الخدمة (تكلفة الاستبدال المهلكة، أو إعادة الإنتاج، أو إعادة الإصلاح).", en: "Recoverable service amount = higher of FVLCD and service-based VIU (depreciated replacement cost, reproduction cost, or restoration cost approach)." },
  },
  {
    code: "IPSAS 22",
    title: { ar: "الإفصاح عن قطاع الحكومة العام (GGS)", en: "Disclosure of General Government Sector Information" },
    summary: { ar: "إفصاح اختياري عن الحكومة العامة وفق GFS.", en: "Optional disclosure of GGS information aligned with GFS." },
  },
  {
    code: "IPSAS 23",
    title: { ar: "الإيرادات من معاملات اللاتبادل", en: "Revenue from Non-Exchange Transactions" },
    summary: { ar: "الضرائب والتحويلات والمنح بدون مقابل مكافئ.", en: "Taxes, transfers and grants without an equivalent return." },
    scope: { ar: "تشمل الضرائب (ضريبة الدخل، VAT، الجمارك)، الغرامات، التبرعات، والمنح من المانحين. يُعترف بالأصل عند السيطرة عليه + احتمال التدفق + قياس موثوق. الإيراد يُعترف به ما لم يوجد التزام يقابله بسبب شروط مفروضة على المنحة.", en: "Includes taxes (income, VAT, customs), fines, donations, donor grants. Recognise asset when controlled + probable inflow + reliably measurable. Revenue recognised unless an offsetting liability arises from stipulations attached." },
    example: { ar: "منحة بقيمة 5 مليون مشروطة بإنشاء مدارس → الاعتراف بأصل نقدي 5 مليون والتزام مقابل، وتحويل الالتزام إلى إيراد بقدر تقدم تنفيذ المشروع.", en: "A 5M grant conditional on building schools → recognise cash asset 5M and offsetting liability; release liability to revenue as project progresses." },
  },
  {
    code: "IPSAS 24",
    title: { ar: "عرض معلومات الموازنة في القوائم", en: "Presentation of Budget Information in Financial Statements" },
    summary: { ar: "إلزامية مقارنة الموازنة المعتمدة بالتنفيذ الفعلي.", en: "Compare approved budget vs actual execution." },
    scope: { ar: "إذا كانت الموازنة المعتمدة متاحة للعموم، فيجب عرض مقارنة بين أرقام الموازنة الأصلية، المعدّلة، والمنفّذة فعلياً، بنفس أساس إعداد الموازنة، مع إيضاح فروق الجوهرية وتفسيرها.", en: "If the approved budget is public, present a comparison of original and final budget vs actual on the same basis as the budget, with explanation of material variances." },
  },
  {
    code: "IPSAS 25",
    title: { ar: "منافع الموظفين", en: "Employee Benefits" },
    summary: { ar: "حُلَّ محله IPSAS 39.", en: "Superseded by IPSAS 39." },
  },
  {
    code: "IPSAS 26",
    title: { ar: "هبوط الأصول المولِّدة للنقد", en: "Impairment of Cash-Generating Assets" },
    summary: { ar: "للأصول الحكومية التي تنتج تدفقات نقدية مستقلة.", en: "For public-sector assets generating independent cash flows." },
  },
  {
    code: "IPSAS 27",
    title: { ar: "الزراعة", en: "Agriculture" },
    summary: { ar: "موازٍ لـ IAS 41.", en: "Mirrors IAS 41." },
  },
  {
    code: "IPSAS 28",
    title: { ar: "الأدوات المالية: العرض", en: "Financial Instruments: Presentation" },
    summary: { ar: "تصنيف الأدوات الحكومية ومقاصتها.", en: "Classification of government instruments and offsetting." },
  },
  {
    code: "IPSAS 29",
    title: { ar: "الأدوات المالية: الاعتراف والقياس", en: "Financial Instruments: Recognition and Measurement" },
    summary: { ar: "حُلَّ محله IPSAS 41.", en: "Superseded by IPSAS 41." },
  },
  {
    code: "IPSAS 30",
    title: { ar: "الأدوات المالية: الإفصاحات", en: "Financial Instruments: Disclosures" },
    summary: { ar: "إفصاحات أهمية الأدوات ومخاطرها.", en: "Significance and risks of instruments." },
  },
  {
    code: "IPSAS 31",
    title: { ar: "الأصول غير الملموسة", en: "Intangible Assets" },
    summary: { ar: "إعفاء الأصول التراثية غير الملموسة وقوة قانون الضرائب.", en: "Excludes intangible heritage and taxation power." },
  },
  {
    code: "IPSAS 32",
    title: { ar: "ترتيبات الامتياز للخدمات (المانح)", en: "Service Concession Arrangements: Grantor" },
    summary: { ar: "PPP من منظور الحكومة المانحة.", en: "PPP from the grantor's perspective." },
    scope: { ar: "تثبت الحكومة الأصل عندما تتحكم في الخدمة المقدمة والمنافع المتبقية. يقابلها التزام تمويلي أو إيراد مؤجل وفق نموذج الدفع المتفق عليه.", en: "Grantor recognises the asset when it controls the service and residual benefits. Offsetting financial liability or unearned revenue depending on the payment model." },
  },
  {
    code: "IPSAS 33",
    title: { ar: "تبني IPSAS لأول مرة على أساس الاستحقاق", en: "First-time Adoption of Accrual Basis IPSAS" },
    summary: { ar: "إعفاءات انتقالية تمتد حتى 3 سنوات.", en: "Transitional reliefs of up to 3 years." },
  },
  {
    code: "IPSAS 34",
    title: { ar: "القوائم المالية المستقلة", en: "Separate Financial Statements" },
    summary: { ar: "موازٍ لـ IAS 27.", en: "Mirrors IAS 27." },
  },
  {
    code: "IPSAS 35",
    title: { ar: "القوائم المالية المجمعة", en: "Consolidated Financial Statements" },
    summary: { ar: "نموذج السيطرة الحكومية.", en: "Public-sector control model." },
  },
  {
    code: "IPSAS 36",
    title: { ar: "الاستثمار في الزميلة والمشاريع المشتركة", en: "Investments in Associates and Joint Ventures" },
    summary: { ar: "طريقة حقوق الملكية.", en: "Equity method." },
  },
  {
    code: "IPSAS 37",
    title: { ar: "الترتيبات المشتركة", en: "Joint Arrangements" },
    summary: { ar: "عمليات مشتركة ومشاريع مشتركة.", en: "Joint operations vs joint ventures." },
  },
  {
    code: "IPSAS 38",
    title: { ar: "الإفصاح عن الحصص في المنشآت الأخرى", en: "Disclosure of Interests in Other Entities" },
    summary: { ar: "موازٍ لـ IFRS 12.", en: "Mirrors IFRS 12." },
  },
  {
    code: "IPSAS 39",
    title: { ar: "منافع الموظفين", en: "Employee Benefits" },
    summary: { ar: "محاسبة منافع الموظفين الحكوميين بما فيها التقاعد المحدد.", en: "Public-sector employee benefits including defined-benefit pensions." },
    measurement: { ar: "خصم الالتزامات الطويلة بمعدل سندات حكومية عالية الجودة. الفروقات الاكتوارية في صافي الأصول/حقوق الملكية.", en: "Long-term obligations discounted at high-quality government bond rate. Actuarial remeasurements in net assets/equity." },
  },
  {
    code: "IPSAS 40",
    title: { ar: "اندماج جهات القطاع العام", en: "Public Sector Combinations" },
    summary: { ar: "نوعا الاندماج: المُلِك (طريقة الاستحواذ) ودون اعتبار (طريقة معدّلة لتجميع الحصص).", en: "Two types: acquisitions (acquisition method) and amalgamations (modified pooling-of-interests)." },
  },
  {
    code: "IPSAS 41",
    title: { ar: "الأدوات المالية", en: "Financial Instruments" },
    summary: { ar: "النسخة الحكومية الموازية لـ IFRS 9 (ECL + نموذج أعمال + SPPI).", en: "Public-sector counterpart of IFRS 9 (ECL + business model + SPPI)." },
  },
  {
    code: "IPSAS 42",
    title: { ar: "منافع اجتماعية", en: "Social Benefits" },
    summary: { ar: "محاسبة الأمن الاجتماعي والتأمين الصحي والإعانات.", en: "Accounting for social security, healthcare and welfare." },
    measurement: { ar: "الالتزام يُعترف به عند استحقاق الدفعة التالية وفقاً لنهج المعيار (Liability Recognition Approach) — لا يُعترف بكل المنافع المستقبلية بل بالاستحقاق الجاري.", en: "Liability recognised at the next claim/payment due under the standard's Liability Recognition Approach — future entitlements are not all recognised, only the current obligation." },
  },
  {
    code: "IPSAS 43",
    title: { ar: "عقود الإيجار", en: "Leases" },
    summary: { ar: "نموذج موحد للمستأجر بإثبات أصل حق الاستخدام والتزام (موازٍ لـ IFRS 16).", en: "Single lessee model: ROU asset + lease liability (mirrors IFRS 16)." },
  },
  {
    code: "IPSAS 44",
    title: { ar: "الأصول غير المتداولة المحتفظ بها للبيع والعمليات المتوقفة", en: "Non-current Assets Held for Sale and Discontinued Operations" },
    summary: { ar: "موازٍ لـ IFRS 5.", en: "Mirrors IFRS 5." },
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
];

export function getAcademyBySlug(slug: string) {
  return academies.find((a) => a.slug === slug);
}
