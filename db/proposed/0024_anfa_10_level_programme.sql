-- ECS MP-07 / G7 — ANFA 10-level accounting programme: lessons + quizzes for all academies.
-- Idempotent: adds unique constraint on (academy_slug, order_idx) and uses ON CONFLICT.
-- Preserves existing ifrs/ipsas rows; adds 8 new academy slugs with 3-5 lessons each.
BEGIN;

-- Enable idempotent upsert on lessons
ALTER TABLE public.academy_lessons
  ADD CONSTRAINT academy_lessons_slug_order_key UNIQUE (academy_slug, order_idx);

-- Enable idempotent upsert on quizzes (position within a lesson)
CREATE UNIQUE INDEX IF NOT EXISTS academy_quizzes_lesson_position_key
  ON public.academy_quizzes (lesson_id, position);

-- ======================== LEVEL 1: Basic Accounting ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('basic-accounting', 1,
 'Debits and Credits — The Foundation',
 'المدين والدائن — الأساس',
 E'Every financial transaction has two sides. The debit side records where money goes; the credit side records where it comes from. Assets and expenses increase on the debit side, while liabilities, equity and revenue increase on the credit side.\n\nExample: When a company buys supplies for cash:\n- Debit Supplies (asset increases)\n- Credit Cash (asset decreases)\n\nThe total debits must always equal total credits — this is the fundamental accounting equation in action.',
 E'كل معاملة مالية لها جانبان. الجانب المدين يسجل أين ذهبت الأموال، والجانب الدائن يسجل من أين جاءت. الأصول والمصروفات تزيد في الجانب المدين، بينما الالتزامات وحقوق الملكية والإيرادات تزيد في الجانب الدائن.\n\nمثال: عند شراء لوازم نقداً:\n- مدين: اللوازم (زيادة أصل)\n- دائن: النقد (نقص أصل)\n\nمجموع المدين يجب أن يساوي دائماً مجموع الدائن — هذه هي معادلة المحاسبة الأساسية.',
 20),
('basic-accounting', 2,
 'Chart of Accounts — Organizing Your Ledger',
 'دليل الحسابات — تنظيم دفتر الأستاذ',
 E'A chart of accounts (COA) is a numbered list of every account in an organization. It groups accounts into five types:\n\n1xxx — Assets (cash, receivables, inventory)\n2xxx — Liabilities (payables, loans)\n3xxx — Equity (capital, retained earnings)\n4xxx — Revenue (sales, service income)\n5xxx–6xxx — Expenses (salaries, rent, depreciation)\n\nA well-designed COA enables accurate reporting and makes consolidation straightforward.',
 E'دليل الحسابات هو قائمة مرقمة بكل حساب في المنشأة. يصنف الحسابات في خمسة أنواع:\n\n1xxx — الأصول (نقد، ذمم مدينة، مخزون)\n2xxx — الالتزامات (ذمم دائنة، قروض)\n3xxx — حقوق الملكية (رأس المال، الأرباح المحتجزة)\n4xxx — الإيرادات (مبيعات، إيرادات خدمات)\n5xxx–6xxx — المصروفات (رواتب، إيجار، إهلاك)\n\nدليل الحسابات المصمم جيداً يمكّن من إعداد تقارير دقيقة ويسهّل التوحيد.',
 20),
('basic-accounting', 3,
 'Journal Entries — Recording Transactions',
 'القيود اليومية — تسجيل المعاملات',
 E'A journal entry is the primary record of a business transaction. Each entry includes:\n- Date\n- Accounts affected (at least two)\n- Debit and credit amounts\n- Description\n\nEntries are posted to the general ledger, which then feeds the trial balance and financial statements. Accuracy at this stage is critical — errors propagate throughout the entire reporting process.',
 E'القيد اليومي هو السجل الأساسي للمعاملة التجارية. يتضمن كل قيد:\n- التاريخ\n- الحسابات المتأثرة (على الأقل اثنان)\n- مبالغ المدين والدائن\n- الوصف\n\nتُرحّل القيود إلى دفتر الأستاذ العام، الذي يغذي ميزان المراجعة والقوائم المالية. الدقة في هذه المرحلة حاسمة — الأخطاء تنتشر في كامل عملية إعداد التقارير.',
 25),
('basic-accounting', 4,
 'The Accounting Equation',
 'المعادلة المحاسبية',
 E'Assets = Liabilities + Equity\n\nThis equation must hold at all times. Every transaction maintains this balance:\n- Buying inventory on credit increases both assets and liabilities\n- Earning revenue increases both assets and equity\n- Paying an expense decreases both assets and equity\n\nThe balance sheet is a snapshot of this equation at a point in time.',
 E'الأصول = الالتزامات + حقوق الملكية\n\nهذه المعادلة يجب أن تتحقق في كل الأوقات. كل معاملة تحافظ على هذا التوازن:\n- شراء مخزون بالأجل يزيد الأصول والالتزامات معاً\n- تحقيق إيراد يزيد الأصول وحقوق الملكية معاً\n- دفع مصروف ينقص الأصول وحقوق الملكية معاً\n\nالميزانية العمومية هي لقطة لهذه المعادلة في لحظة زمنية محددة.',
 15)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 2: Accounting Cycle ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('accounting-cycle', 1,
 'Trial Balance — Catching Errors',
 'ميزان المراجعة — اكتشاف الأخطاء',
 E'The trial balance lists all ledger accounts with their debit or credit balances. If total debits equal total credits, the books are in balance — but not necessarily correct. The trial balance cannot detect:\n- Transactions recorded in the wrong account\n- Missing transactions\n- Transactions recorded at the wrong amount in both sides\n\nIt is a checkpoint, not a guarantee of accuracy.',
 E'ميزان المراجعة يسرد جميع حسابات دفتر الأستاذ بأرصدتها المدينة أو الدائنة. إذا تساوى مجموع المدين مع مجموع الدائن، فالدفاتر متوازنة — لكن ليس بالضرورة صحيحة. ميزان المراجعة لا يكتشف:\n- المعاملات المسجلة في حساب خاطئ\n- المعاملات المفقودة\n- المعاملات المسجلة بمبلغ خاطئ في كلا الجانبين\n\nإنه نقطة تحقق، وليس ضمان دقة.',
 20),
('accounting-cycle', 2,
 'Adjusting Entries — Accruals and Deferrals',
 'قيود التسوية — المستحقات والمؤجلات',
 E'At period end, adjusting entries align revenue and expenses with the period in which they occur:\n\n• Accrued revenue: earned but not yet billed\n• Accrued expense: incurred but not yet paid\n• Deferred revenue: received but not yet earned\n• Deferred expense: paid but not yet consumed\n• Depreciation: allocating asset cost over useful life\n\nWithout adjustments, financial statements would be materially misstated.',
 E'في نهاية الفترة، تُعدّ قيود التسوية لمطابقة الإيرادات والمصروفات مع الفترة التي حدثت فيها:\n\n• إيراد مستحق: مكتسب لكن لم يُفوتر بعد\n• مصروف مستحق: تم تحمّله لكن لم يُدفع بعد\n• إيراد مؤجل: مقبوض لكن لم يُكتسب بعد\n• مصروف مؤجل: مدفوع لكن لم يُستهلك بعد\n• الإهلاك: توزيع تكلفة الأصل على عمره الإنتاجي\n\nبدون التسويات، ستكون القوائم المالية مضللة بشكل جوهري.',
 25),
('accounting-cycle', 3,
 'Closing Entries and Financial Statements',
 'قيود الإقفال والقوائم المالية',
 E'Closing entries transfer temporary account balances (revenue, expenses) to retained earnings:\n\n1. Close revenue accounts to Income Summary\n2. Close expense accounts to Income Summary\n3. Close Income Summary to Retained Earnings\n4. Close Dividends to Retained Earnings\n\nAfter closing, only permanent accounts (assets, liabilities, equity) carry forward. The four financial statements are then prepared: Income Statement, Balance Sheet, Cash Flow Statement, and Statement of Changes in Equity.',
 E'قيود الإقفال تنقل أرصدة الحسابات المؤقتة (الإيرادات والمصروفات) إلى الأرباح المحتجزة:\n\n1. إقفال حسابات الإيرادات في ملخص الدخل\n2. إقفال حسابات المصروفات في ملخص الدخل\n3. إقفال ملخص الدخل في الأرباح المحتجزة\n4. إقفال التوزيعات في الأرباح المحتجزة\n\nبعد الإقفال، فقط الحسابات الدائمة (أصول، التزامات، حقوق ملكية) تُرحّل. ثم تُعدّ القوائم المالية الأربع: قائمة الدخل، الميزانية العمومية، قائمة التدفقات النقدية، وقائمة التغيرات في حقوق الملكية.',
 30)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 3: Financial Accounting ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('financial-accounting', 1,
 'The IFRS Conceptual Framework',
 'الإطار المفاهيمي لمعايير IFRS',
 E'The Conceptual Framework sets the foundation for IFRS. Key concepts:\n\n• Qualitative characteristics: relevance, faithful representation, comparability, verifiability, timeliness, understandability\n• Elements: assets, liabilities, equity, income, expenses\n• Recognition criteria: probable future economic benefit and reliable measurement\n• Measurement bases: historical cost, fair value, present value, net realizable value\n\nThe Framework guides standard-setters and helps resolve issues not covered by specific standards.',
 E'الإطار المفاهيمي يضع الأساس لمعايير IFRS. المفاهيم الرئيسية:\n\n• الخصائص النوعية: الملاءمة، التمثيل الصادق، القابلية للمقارنة، القابلية للتحقق، التوقيت المناسب، القابلية للفهم\n• العناصر: أصول، التزامات، حقوق ملكية، دخل، مصروفات\n• معايير الاعتراف: منفعة اقتصادية مستقبلية محتملة وقياس موثوق\n• أسس القياس: التكلفة التاريخية، القيمة العادلة، القيمة الحالية، صافي القيمة القابلة للتحقق\n\nيرشد الإطار واضعي المعايير ويساعد في حل القضايا غير المغطاة بمعايير محددة.',
 25),
('financial-accounting', 2,
 'Revenue Recognition (IFRS 15)',
 'الاعتراف بالإيراد (IFRS 15)',
 E'IFRS 15 uses a five-step model:\n\n1. Identify the contract\n2. Identify performance obligations\n3. Determine the transaction price\n4. Allocate the price to obligations\n5. Recognize revenue when obligations are satisfied\n\nRevenue is recognized at a point in time or over time, depending on the transfer pattern of control to the customer.',
 E'يستخدم IFRS 15 نموذجاً من خمس خطوات:\n\n1. تحديد العقد\n2. تحديد التزامات الأداء\n3. تحديد سعر المعاملة\n4. تخصيص السعر على الالتزامات\n5. الاعتراف بالإيراد عند استيفاء الالتزامات\n\nيُعترف بالإيراد عند نقطة زمنية محددة أو على مدى فترة، حسب نمط انتقال السيطرة إلى العميل.',
 20),
('financial-accounting', 3,
 'Inventory Measurement (IAS 2)',
 'قياس المخزون (IAS 2)',
 E'IAS 2 requires inventory to be measured at the lower of cost and net realizable value (NRV).\n\nCost includes: purchase price, conversion costs, and other costs to bring inventory to its present location and condition.\n\nCost formulas: FIFO (first in, first out) or weighted average. LIFO is prohibited under IFRS.\n\nNRV = estimated selling price − estimated costs to complete − estimated costs to sell.\n\nWrite-downs are reversed if NRV later increases, up to original cost.',
 E'يتطلب IAS 2 قياس المخزون بالأقل من التكلفة وصافي القيمة القابلة للتحقق.\n\nتشمل التكلفة: سعر الشراء، تكاليف التحويل، والتكاليف الأخرى لجلب المخزون إلى موقعه وحالته الحالية.\n\nمعادلات التكلفة: FIFO (الوارد أولاً صادر أولاً) أو المتوسط المرجح. طريقة LIFO محظورة بموجب IFRS.\n\nصافي القيمة القابلة للتحقق = سعر البيع المقدر − تكاليف الإتمام المقدرة − تكاليف البيع المقدرة.\n\nتُعكس التخفيضات إذا ارتفع صافي القيمة القابلة للتحقق لاحقاً، حتى التكلفة الأصلية.',
 25)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 4: Cost Accounting ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('cost-accounting', 1,
 'Job Costing vs Process Costing',
 'تكاليف الأوامر مقابل تكاليف المراحل',
 E'Job costing assigns costs to specific jobs or batches. Each job has its own cost sheet tracking direct materials, direct labor, and allocated overhead. Used in construction, consulting, and custom manufacturing.\n\nProcess costing averages costs over identical units produced continuously. Equivalent units convert partially complete inventory into full-unit measures. Used in chemicals, food processing, and oil refining.\n\nThe choice depends on whether output is unique (job) or homogeneous (process).',
 E'تكاليف الأوامر تُخصص التكاليف لأوامر أو دفعات محددة. كل أمر له بطاقة تكاليف تتبع المواد المباشرة والعمل المباشر والأعباء المخصصة. تُستخدم في البناء والاستشارات والتصنيع حسب الطلب.\n\nتكاليف المراحل تُوزّع التكاليف بالمعدل على وحدات متماثلة تُنتج باستمرار. الوحدات المكافئة تحوّل المخزون غير المكتمل إلى وحدات كاملة. تُستخدم في الكيماويات والأغذية وتكرير النفط.\n\nالاختيار يعتمد على ما إذا كان الناتج فريداً (أوامر) أو متجانساً (مراحل).',
 25),
('cost-accounting', 2,
 'Activity-Based Costing (ABC)',
 'التكاليف على أساس الأنشطة',
 E'ABC assigns overhead costs based on activities that drive them, rather than a single volume-based rate.\n\nSteps:\n1. Identify activities (setup, inspection, shipping)\n2. Assign costs to activity cost pools\n3. Determine cost drivers (number of setups, inspection hours)\n4. Calculate activity rates\n5. Assign costs to products based on actual driver consumption\n\nABC provides more accurate product costs when overhead is significant and products differ in complexity.',
 E'التكاليف على أساس الأنشطة تُخصص التكاليف غير المباشرة بناءً على الأنشطة التي تسبّبها، بدلاً من معدل واحد قائم على الحجم.\n\nالخطوات:\n1. تحديد الأنشطة (الإعداد، الفحص، الشحن)\n2. تخصيص التكاليف لمجمعات تكاليف الأنشطة\n3. تحديد محركات التكلفة (عدد عمليات الإعداد، ساعات الفحص)\n4. حساب معدلات الأنشطة\n5. تخصيص التكاليف للمنتجات بناءً على استهلاك المحركات الفعلي\n\nتوفر ABC تكاليف منتجات أدق عندما تكون التكاليف غير المباشرة كبيرة والمنتجات تختلف في التعقيد.',
 30),
('cost-accounting', 3,
 'CVP Analysis — Break-Even and Beyond',
 'تحليل التكلفة-الحجم-الربح — نقطة التعادل وما بعدها',
 E'CVP analysis examines how changes in costs and volume affect profit.\n\nContribution margin = Sales price − Variable cost per unit\nBreak-even (units) = Fixed costs ÷ Contribution margin per unit\nBreak-even (revenue) = Fixed costs ÷ Contribution margin ratio\n\nTarget profit: Units = (Fixed costs + Target profit) ÷ Contribution margin\nMargin of safety = Actual sales − Break-even sales\n\nAssumptions: linear cost behavior, constant sales mix, and stable selling price.',
 E'تحليل CVP يدرس كيف تؤثر التغيرات في التكاليف والحجم على الربح.\n\nهامش المساهمة = سعر البيع − التكلفة المتغيرة للوحدة\nنقطة التعادل (وحدات) = التكاليف الثابتة ÷ هامش المساهمة للوحدة\nنقطة التعادل (إيرادات) = التكاليف الثابتة ÷ نسبة هامش المساهمة\n\nالربح المستهدف: الوحدات = (التكاليف الثابتة + الربح المستهدف) ÷ هامش المساهمة\nهامش الأمان = المبيعات الفعلية − مبيعات التعادل\n\nالافتراضات: سلوك تكلفة خطي، مزيج مبيعات ثابت، وسعر بيع مستقر.',
 25)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 5: Management Accounting ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('management-accounting', 1,
 'Budgeting — Planning for Performance',
 'الموازنات — التخطيط للأداء',
 E'A master budget integrates all functional budgets:\n\n• Sales budget → Production budget → Materials, Labor, Overhead budgets\n• Selling and administrative expense budget\n• Cash budget (collections, disbursements, financing)\n• Budgeted financial statements\n\nFlexible budgets adjust for actual activity levels, enabling meaningful variance analysis. Static budgets are useful for planning but misleading for performance evaluation.',
 E'الموازنة الرئيسية تدمج جميع الموازنات الوظيفية:\n\n• موازنة المبيعات ← موازنة الإنتاج ← موازنات المواد والعمل والأعباء\n• موازنة مصروفات البيع والإدارة\n• موازنة النقد (التحصيلات، المدفوعات، التمويل)\n• القوائم المالية التقديرية\n\nالموازنات المرنة تتكيف مع مستويات النشاط الفعلية، مما يمكّن من تحليل انحرافات ذي معنى. الموازنات الثابتة مفيدة للتخطيط لكنها مضللة لتقييم الأداء.',
 30),
('management-accounting', 2,
 'Variance Analysis',
 'تحليل الانحرافات',
 E'Variances compare actual results to budgeted amounts:\n\nMaterials: Price variance = (Actual price − Standard price) × Actual quantity\n           Usage variance = (Actual quantity − Standard quantity) × Standard price\n\nLabor: Rate variance = (Actual rate − Standard rate) × Actual hours\n       Efficiency variance = (Actual hours − Standard hours) × Standard rate\n\nOverhead: Spending, efficiency, and volume variances\n\nFavorable (F) means lower cost or higher revenue; Unfavorable (U) means the opposite.',
 E'الانحرافات تقارن النتائج الفعلية بالمبالغ المخططة:\n\nالمواد: انحراف السعر = (السعر الفعلي − السعر المعياري) × الكمية الفعلية\n        انحراف الاستخدام = (الكمية الفعلية − الكمية المعيارية) × السعر المعياري\n\nالعمل: انحراف المعدل = (المعدل الفعلي − المعدل المعياري) × الساعات الفعلية\n       انحراف الكفاءة = (الساعات الفعلية − الساعات المعيارية) × المعدل المعياري\n\nالأعباء: انحرافات الإنفاق والكفاءة والحجم\n\nموافق (F) يعني تكلفة أقل أو إيراد أعلى؛ غير موافق (U) يعني العكس.',
 25),
('management-accounting', 3,
 'Decision Making — Relevant Costs',
 'اتخاذ القرارات — التكاليف ذات الصلة',
 E'Relevant costs are future costs that differ between alternatives. Sunk costs are never relevant.\n\nCommon decisions:\n• Make or buy: Compare incremental manufacturing cost to purchase price, including opportunity costs\n• Special orders: Accept if price exceeds incremental cost and capacity exists\n• Drop a segment: Consider avoidable fixed costs and lost contribution margin\n• Constrained resources: Maximize contribution margin per unit of the constraint\n\nQualitative factors (quality, reliability, strategic fit) also matter.',
 E'التكاليف ذات الصلة هي تكاليف مستقبلية تختلف بين البدائل. التكاليف الغارقة ليست ذات صلة أبداً.\n\nالقرارات الشائعة:\n• الصنع أو الشراء: مقارنة التكلفة التصنيعية الإضافية بسعر الشراء، بما في ذلك تكاليف الفرصة\n• الطلبيات الخاصة: القبول إذا تجاوز السعر التكلفة الإضافية وتوفرت الطاقة\n• إلغاء قطاع: مراعاة التكاليف الثابتة القابلة للتجنب وهامش المساهمة المفقود\n• الموارد المقيدة: تعظيم هامش المساهمة لكل وحدة من القيد\n\nالعوامل النوعية (الجودة، الموثوقية، الملاءمة الاستراتيجية) مهمة أيضاً.',
 25)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 6: Auditing ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('auditing', 1,
 'Audit Planning and Risk Assessment',
 'تخطيط المراجعة وتقييم المخاطر',
 E'Audit planning sets the scope, timing, and direction of the audit.\n\nKey steps:\n1. Understand the entity and its environment (ISA 315)\n2. Assess risks of material misstatement at the financial statement and assertion levels\n3. Determine materiality (ISA 320)\n4. Design audit procedures responsive to assessed risks\n5. Prepare the audit plan and programs\n\nAudit risk = Inherent risk × Control risk × Detection risk. The auditor controls detection risk through the nature, timing, and extent of procedures.',
 E'تخطيط المراجعة يحدد نطاق وتوقيت واتجاه المراجعة.\n\nالخطوات الرئيسية:\n1. فهم المنشأة وبيئتها (ISA 315)\n2. تقييم مخاطر التحريف الجوهري على مستوى القوائم المالية والتأكيدات\n3. تحديد الأهمية النسبية (ISA 320)\n4. تصميم إجراءات مراجعة مستجيبة للمخاطر المقدرة\n5. إعداد خطة وبرامج المراجعة\n\nمخاطر المراجعة = المخاطر الملازمة × مخاطر الرقابة × مخاطر الاكتشاف. المراجع يتحكم في مخاطر الاكتشاف من خلال طبيعة وتوقيت ومدى الإجراءات.',
 25),
('auditing', 2,
 'Audit Evidence and Procedures',
 'أدلة المراجعة والإجراءات',
 E'Audit evidence must be sufficient (quantity) and appropriate (quality = relevance + reliability).\n\nProcedures:\n• Inspection: examining records or physical assets\n• Observation: watching a process\n• Inquiry: seeking information from knowledgeable persons\n• Confirmation: obtaining third-party written response\n• Recalculation: checking mathematical accuracy\n• Reperformance: independently executing controls\n• Analytical procedures: evaluating financial relationships\n\nExternal, independent evidence is more reliable than internal evidence.',
 E'أدلة المراجعة يجب أن تكون كافية (الكمية) وملائمة (الجودة = الملاءمة + الموثوقية).\n\nالإجراءات:\n• الفحص: دراسة السجلات أو الأصول المادية\n• الملاحظة: مراقبة عملية\n• الاستفسار: طلب معلومات من أشخاص مؤهلين\n• المصادقات: الحصول على رد كتابي من طرف ثالث\n• إعادة الحساب: التحقق من الدقة الحسابية\n• إعادة الأداء: تنفيذ الرقابة بشكل مستقل\n• الإجراءات التحليلية: تقييم العلاقات المالية\n\nالأدلة الخارجية المستقلة أكثر موثوقية من الأدلة الداخلية.',
 25),
('auditing', 3,
 'Internal Controls and the Audit Report',
 'الرقابة الداخلية وتقرير المراجعة',
 E'The COSO framework identifies five components of internal control:\n1. Control environment (tone at the top)\n2. Risk assessment\n3. Control activities\n4. Information and communication\n5. Monitoring\n\nAudit opinions (ISA 700/705):\n• Unmodified: statements are fairly presented\n• Qualified: material but not pervasive misstatement\n• Adverse: material and pervasive misstatement\n• Disclaimer: insufficient evidence to form an opinion',
 E'إطار COSO يحدد خمسة مكونات للرقابة الداخلية:\n1. بيئة الرقابة (نبرة القمة)\n2. تقييم المخاطر\n3. أنشطة الرقابة\n4. المعلومات والاتصال\n5. المتابعة\n\nآراء المراجعة (ISA 700/705):\n• غير معدل: القوائم معروضة بعدالة\n• متحفظ: تحريف جوهري لكن غير شامل\n• معارض: تحريف جوهري وشامل\n• امتناع عن الرأي: أدلة غير كافية لتكوين رأي',
 30)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 7: Taxation ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('taxation', 1,
 'Value Added Tax (VAT)',
 'ضريبة القيمة المضافة',
 E'VAT is a consumption tax charged at each stage of the supply chain. The business collects output VAT from customers and pays input VAT to suppliers. Only the net difference is remitted to the tax authority.\n\nOutput VAT = Sales × VAT rate\nInput VAT = Purchases × VAT rate\nVAT payable = Output VAT − Input VAT\n\nExempt supplies (education, healthcare) carry no VAT but cannot claim input credits. Zero-rated supplies (exports) carry 0% VAT but can claim input credits.',
 E'ضريبة القيمة المضافة هي ضريبة استهلاك تُفرض في كل مرحلة من سلسلة التوريد. تجمع المنشأة ضريبة المخرجات من العملاء وتدفع ضريبة المدخلات للموردين. يُحوّل فقط صافي الفرق لهيئة الضرائب.\n\nضريبة المخرجات = المبيعات × معدل الضريبة\nضريبة المدخلات = المشتريات × معدل الضريبة\nالضريبة المستحقة = ضريبة المخرجات − ضريبة المدخلات\n\nالتوريدات المعفاة (التعليم، الرعاية الصحية) لا تحمل ضريبة ولا يمكن استرداد المدخلات. التوريدات الخاضعة لنسبة صفر (الصادرات) تحمل 0% ويمكن استرداد المدخلات.',
 25),
('taxation', 2,
 'Income Tax and Withholding Tax',
 'ضريبة الدخل والاستقطاع الضريبي',
 E'Corporate income tax is levied on taxable income:\n\nTaxable income = Accounting profit ± Permanent differences ± Temporary differences\n\nPermanent differences never reverse (penalties, tax-exempt income). Temporary differences create deferred tax assets or liabilities (IAS 12).\n\nWithholding tax: the payer deducts tax at source on certain payments (dividends, royalties, service fees) and remits it directly to the tax authority.',
 E'ضريبة دخل الشركات تُفرض على الدخل الخاضع:\n\nالدخل الخاضع = الربح المحاسبي ± الفروق الدائمة ± الفروق المؤقتة\n\nالفروق الدائمة لا تنعكس أبداً (غرامات، دخل معفى). الفروق المؤقتة تُنشئ أصول أو التزامات ضريبية مؤجلة (IAS 12).\n\nضريبة الاستقطاع: يخصم الدافع الضريبة من المصدر على مدفوعات معينة (أرباح أسهم، إتاوات، أتعاب خدمات) ويحوّلها مباشرة لهيئة الضرائب.',
 25),
('taxation', 3,
 'Tax Planning and Compliance',
 'التخطيط الضريبي والامتثال',
 E'Tax planning legally minimizes tax liability through:\n\n• Timing: accelerating deductions and deferring income\n• Entity structure: choosing tax-efficient business forms\n• Tax incentives: utilizing government-offered deductions and credits\n• Transfer pricing: arm''s-length pricing between related parties\n\nCompliance requires:\n• Maintaining proper books and records\n• Filing returns by deadlines\n• Paying taxes on time\n• Responding to audits and assessments\n\nTax evasion is illegal; tax avoidance is legitimate planning within the law.',
 E'التخطيط الضريبي يُقلل الالتزام الضريبي قانونياً من خلال:\n\n• التوقيت: تسريع الخصومات وتأجيل الدخل\n• هيكل الكيان: اختيار أشكال أعمال فعّالة ضريبياً\n• الحوافز الضريبية: الاستفادة من الخصومات والائتمانات الحكومية\n• أسعار التحويل: تسعير على أساس السعر المحايد بين الأطراف ذات العلاقة\n\nالامتثال يتطلب:\n• الاحتفاظ بدفاتر وسجلات سليمة\n• تقديم الإقرارات في المواعيد\n• دفع الضرائب في الوقت المحدد\n• الاستجابة للفحوصات والتقديرات\n\nالتهرب الضريبي غير قانوني؛ التجنب الضريبي تخطيط مشروع ضمن القانون.',
 20)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 8: Government Accounting & IPSAS ========================
-- (extends existing ipsas slug — adds lessons 3-5)
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('ipsas', 3,
 'IPSAS 1 — Presentation of Financial Statements',
 'IPSAS 1 — عرض القوائم المالية',
 E'IPSAS 1 defines the basis for presenting general-purpose financial statements for public sector entities.\n\nRequired statements:\n• Statement of financial position\n• Statement of financial performance\n• Statement of changes in net assets/equity\n• Cash flow statement\n• Notes and accounting policies\n• Comparison of budget and actual amounts (when budget is publicly available)\n\nGovernment entities may have no equity; instead they report net assets/equity. Revenue includes taxes, transfers, and fees.',
 E'IPSAS 1 يحدد أساس عرض القوائم المالية ذات الغرض العام لمنشآت القطاع العام.\n\nالقوائم المطلوبة:\n• قائمة المركز المالي\n• قائمة الأداء المالي\n• قائمة التغيرات في صافي الأصول/حقوق الملكية\n• قائمة التدفقات النقدية\n• الإيضاحات والسياسات المحاسبية\n• مقارنة الموازنة مع الفعلي (عند توفر الموازنة للجمهور)\n\nالجهات الحكومية قد لا يكون لها حقوق ملكية؛ بدلاً من ذلك تُبلغ عن صافي الأصول. الإيرادات تشمل الضرائب والتحويلات والرسوم.',
 25),
('ipsas', 4,
 'Budget Reporting and Accountability (IPSAS 24)',
 'إعداد تقارير الموازنة والمساءلة (IPSAS 24)',
 E'IPSAS 24 requires entities with publicly available approved budgets to present a comparison of budget and actual amounts in their financial statements.\n\nKey requirements:\n• Show original budget, final budget (after revisions), and actual amounts on a comparable basis\n• Explain material differences between budget and actual\n• Reconcile actual amounts on the budgetary basis to actual amounts in the financial statements\n\nThis standard is unique to public sector accounting and has no IFRS equivalent. It promotes fiscal transparency and legislative accountability.',
 E'IPSAS 24 يتطلب من الجهات التي لديها موازنات معتمدة متاحة للجمهور عرض مقارنة بين الموازنة والمبالغ الفعلية في قوائمها المالية.\n\nالمتطلبات الرئيسية:\n• عرض الموازنة الأصلية والموازنة النهائية (بعد التعديلات) والمبالغ الفعلية على أساس قابل للمقارنة\n• شرح الفروق الجوهرية بين الموازنة والفعلي\n• تسوية المبالغ الفعلية على أساس الموازنة مع المبالغ الفعلية في القوائم المالية\n\nهذا المعيار فريد للقطاع العام وليس له مقابل في IFRS. يعزز الشفافية المالية والمساءلة التشريعية.',
 25),
('ipsas', 5,
 'Transition from Cash to Accrual Basis',
 'الانتقال من الأساس النقدي إلى أساس الاستحقاق',
 E'Many governments are transitioning from cash to accrual accounting. IPSAS provides transitional provisions:\n\n1. Cash basis IPSAS: minimum required disclosures for governments using cash accounting\n2. Modified cash/accrual: intermediate steps toward full accrual\n3. Full accrual: complete recognition of assets, liabilities, revenues, and expenses\n\nChallenges: valuing infrastructure assets, recognizing tax receivables, accounting for social benefits, and training staff in accrual concepts.',
 E'كثير من الحكومات تنتقل من المحاسبة النقدية إلى محاسبة الاستحقاق. IPSAS توفر أحكاماً انتقالية:\n\n1. IPSAS على الأساس النقدي: الحد الأدنى من الإفصاحات للحكومات التي تستخدم المحاسبة النقدية\n2. الأساس النقدي/الاستحقاق المعدل: خطوات وسيطة نحو الاستحقاق الكامل\n3. الاستحقاق الكامل: اعتراف كامل بالأصول والالتزامات والإيرادات والمصروفات\n\nالتحديات: تقييم أصول البنية التحتية، الاعتراف بالضرائب المستحقة، محاسبة المنافع الاجتماعية، وتدريب الموظفين على مفاهيم الاستحقاق.',
 30)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 9: Advanced IFRS ========================
-- (extends existing ifrs slug — adds lessons 4-6)
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('ifrs', 4,
 'IFRS 10 — Consolidated Financial Statements',
 'IFRS 10 — القوائم المالية الموحدة',
 E'IFRS 10 establishes principles for the presentation and preparation of consolidated financial statements when an entity controls one or more other entities.\n\nControl exists when the investor has:\n• Power over the investee\n• Exposure or rights to variable returns\n• Ability to use power to affect returns\n\nConsolidation procedures:\n• Eliminate intercompany transactions\n• Combine like items of assets, liabilities, equity, income, and expenses\n• Recognize non-controlling interests\n• Goodwill = Consideration transferred + NCI + Fair value of previously held equity − Net identifiable assets',
 E'IFRS 10 يضع مبادئ لعرض وإعداد القوائم المالية الموحدة عندما تسيطر منشأة على منشأة واحدة أو أكثر.\n\nالسيطرة قائمة عندما يمتلك المستثمر:\n• السلطة على المنشأة المستثمر فيها\n• التعرض لعوائد متغيرة أو حقوق فيها\n• القدرة على استخدام السلطة للتأثير على العوائد\n\nإجراءات التوحيد:\n• إلغاء المعاملات بين الشركات\n• جمع البنود المتماثلة من أصول والتزامات وحقوق ملكية ودخل ومصروفات\n• الاعتراف بحقوق الأقلية\n• الشهرة = المقابل المحوّل + حقوق الأقلية + القيمة العادلة لحقوق الملكية المحتفظ بها سابقاً − صافي الأصول القابلة للتحديد',
 30),
('ifrs', 5,
 'IFRS 9 — Financial Instruments',
 'IFRS 9 — الأدوات المالية',
 E'IFRS 9 covers classification, measurement, impairment, and hedge accounting.\n\nClassification of financial assets depends on:\n• Business model for managing assets\n• Contractual cash flow characteristics (SPPI test)\n\nCategories: amortized cost, FVOCI, FVTPL\n\nExpected credit loss (ECL) model:\n• Stage 1: 12-month ECL (performing)\n• Stage 2: Lifetime ECL (significant increase in credit risk)\n• Stage 3: Lifetime ECL (credit-impaired)\n\nHedge accounting aligns the timing of gains/losses on hedging instruments with hedged items.',
 E'IFRS 9 يغطي التصنيف والقياس والتدني ومحاسبة التحوط.\n\nتصنيف الأصول المالية يعتمد على:\n• نموذج الأعمال لإدارة الأصول\n• خصائص التدفقات النقدية التعاقدية (اختبار SPPI)\n\nالفئات: التكلفة المطفأة، FVOCI، FVTPL\n\nnموذج الخسائر الائتمانية المتوقعة (ECL):\n• المرحلة 1: خسائر 12 شهراً (أداء جيد)\n• المرحلة 2: خسائر مدى الحياة (زيادة كبيرة في المخاطر)\n• المرحلة 3: خسائر مدى الحياة (ضعف ائتماني)\n\nمحاسبة التحوط تُطابق توقيت المكاسب/الخسائر على أدوات التحوط مع البنود المتحوط عليها.',
 30),
('ifrs', 6,
 'IFRS 16 — Leases (Advanced)',
 'IFRS 16 — عقود الإيجار (متقدم)',
 E'IFRS 16 brings most leases on-balance-sheet for lessees.\n\nLessee accounting:\n• Right-of-use asset = Initial measurement of lease liability + Initial direct costs + Prepayments − Lease incentives + Restoration costs\n• Lease liability = PV of remaining lease payments using the implicit rate or incremental borrowing rate\n• Subsequent: depreciate ROU asset; recognize interest on lease liability\n\nExemptions: short-term leases (≤12 months) and low-value assets\n\nLessor accounting: Classify as finance or operating lease (similar to IAS 17)\nSale and leaseback: apply IFRS 15 to determine if transfer is a sale',
 E'IFRS 16 يُدرج معظم عقود الإيجار في الميزانية للمستأجر.\n\nمحاسبة المستأجر:\n• أصل حق الاستخدام = القياس الأولي لالتزام الإيجار + التكاليف المباشرة الأولية + المدفوعات المقدمة − حوافز الإيجار + تكاليف الإزالة\n• التزام الإيجار = القيمة الحالية للدفعات المتبقية بالمعدل الضمني أو معدل الاقتراض الإضافي\n• لاحقاً: إهلاك أصل حق الاستخدام؛ الاعتراف بالفائدة على التزام الإيجار\n\nالإعفاءات: عقود قصيرة (≤12 شهراً) وأصول منخفضة القيمة\n\nمحاسبة المؤجر: تصنيف كإيجار تمويلي أو تشغيلي (مشابه لـ IAS 17)\nالبيع وإعادة الاستئجار: تطبيق IFRS 15 لتحديد ما إذا كان التحويل بيعاً',
 30)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== LEVEL 10: Financial Leadership ========================
INSERT INTO academy_lessons (academy_slug, order_idx, title_en, title_ar, content_en, content_ar, duration_min)
VALUES
('financial-leadership', 1,
 'Strategic Financial Planning',
 'التخطيط المالي الاستراتيجي',
 E'Strategic financial planning bridges the company''s long-term vision with its financial resources.\n\nComponents:\n• Long-term financial forecasting (3–5 years)\n• Capital structure decisions (debt vs equity)\n• Capital budgeting: NPV, IRR, payback period\n• Dividend policy: residual, stable, or constant payout\n• Working capital strategy: aggressive, moderate, or conservative\n\nThe CFO aligns financial strategy with operational goals, risk appetite, and stakeholder expectations.',
 E'التخطيط المالي الاستراتيجي يربط رؤية الشركة طويلة المدى بمواردها المالية.\n\nالمكونات:\n• التنبؤ المالي طويل المدى (3-5 سنوات)\n• قرارات هيكل رأس المال (الدين مقابل حقوق الملكية)\n• الموازنة الرأسمالية: صافي القيمة الحالية، معدل العائد الداخلي، فترة الاسترداد\n• سياسة التوزيعات: متبقية، مستقرة، أو نسبة ثابتة\n• استراتيجية رأس المال العامل: عدوانية، معتدلة، أو محافظة\n\nالمدير المالي يُواءم الاستراتيجية المالية مع الأهداف التشغيلية وشهية المخاطر وتوقعات أصحاب المصلحة.',
 30),
('financial-leadership', 2,
 'Mergers, Acquisitions and Restructuring',
 'الاندماجات والاستحواذات وإعادة الهيكلة',
 E'M&A creates value through synergies, market access, or capabilities.\n\nProcess:\n1. Strategic rationale and target identification\n2. Valuation: DCF, comparable transactions, trading multiples\n3. Due diligence: financial, legal, tax, operational\n4. Deal structuring: share purchase vs asset purchase, cash vs stock\n5. Integration planning: systems, people, culture\n\nAccounting: IFRS 3 Business Combinations — acquisition method. Goodwill = Consideration − Fair value of identifiable net assets.\n\nRestructuring provisions under IAS 37 require a detailed formal plan communicated to those affected.',
 E'الاندماجات والاستحواذات تخلق قيمة من خلال التآزر أو الوصول للأسواق أو القدرات.\n\nالعملية:\n1. المبرر الاستراتيجي وتحديد الهدف\n2. التقييم: التدفقات النقدية المخصومة، المعاملات المماثلة، مضاعفات التداول\n3. الفحص النافي للجهالة: مالي، قانوني، ضريبي، تشغيلي\n4. هيكلة الصفقة: شراء أسهم مقابل شراء أصول، نقد مقابل أسهم\n5. تخطيط الدمج: الأنظمة، الموظفين، الثقافة\n\nالمحاسبة: IFRS 3 اندماج الأعمال — طريقة الاستحواذ. الشهرة = المقابل − القيمة العادلة لصافي الأصول القابلة للتحديد.\n\nمخصصات إعادة الهيكلة بموجب IAS 37 تتطلب خطة رسمية مفصلة مُبلّغة للمتأثرين.',
 35),
('financial-leadership', 3,
 'Forensic Accounting and Fraud Detection',
 'المحاسبة الجنائية واكتشاف الاحتيال',
 E'Forensic accounting applies investigative skills to financial disputes and fraud.\n\nThe fraud triangle: Opportunity, Pressure, Rationalization.\n\nRed flags:\n• Revenue recognition manipulation (channel stuffing, bill-and-hold)\n• Understated expenses or liabilities\n• Round-number entries near period end\n• Unusual journal entries by senior management\n• Lifestyle inconsistent with compensation\n\nTechniques:\n• Benford''s Law analysis (digit frequency)\n• Trend and ratio analysis\n• Data analytics and pattern detection\n• Document examination\n• Interviews and interrogation\n\nISA 240 addresses the auditor''s responsibilities regarding fraud.',
 E'المحاسبة الجنائية تطبّق مهارات التحقيق على النزاعات المالية والاحتيال.\n\nمثلث الاحتيال: الفرصة، الضغط، التبرير.\n\nعلامات التحذير:\n• التلاعب بالاعتراف بالإيراد (حشو القنوات، البيع المؤجل)\n• تخفيض المصروفات أو الالتزامات\n• قيود بأرقام مدورة قرب نهاية الفترة\n• قيود غير عادية من الإدارة العليا\n• نمط حياة غير متسق مع التعويض\n\nالتقنيات:\n• تحليل قانون بنفورد (تكرار الأرقام)\n• تحليل الاتجاهات والنسب\n• تحليلات البيانات واكتشاف الأنماط\n• فحص المستندات\n• المقابلات والاستجواب\n\nISA 240 يتناول مسؤوليات المراجع تجاه الاحتيال.',
 30)
ON CONFLICT (academy_slug, order_idx) DO UPDATE SET title_en=EXCLUDED.title_en, title_ar=EXCLUDED.title_ar, content_en=EXCLUDED.content_en, content_ar=EXCLUDED.content_ar, duration_min=EXCLUDED.duration_min;

-- ======================== QUIZZES ========================
-- Helper: insert quizzes for each new lesson using a CTE to look up lesson IDs

-- LEVEL 1 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='basic-accounting' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Which side increases an asset account?',
 'أي جانب يزيد حساب الأصول؟',
 '["Debit / مدين","Credit / دائن","Either / أي منهما","Neither / لا شيء"]'::jsonb,
 0,
 'Assets are debit-normal accounts — they increase on the debit side.',
 'الأصول حسابات مدينة بطبيعتها — تزيد في الجانب المدين.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='basic-accounting' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 1,
 'In the entry "Debit Cash, Credit Revenue", what happened?',
 'في القيد "مدين: النقد، دائن: الإيراد"، ماذا حدث؟',
 '["Cash received for a sale / استلام نقد مقابل بيع","Cash paid for an expense / دفع نقد مقابل مصروف","A loan was taken / أُخذ قرض","Equipment purchased / شراء معدات"]'::jsonb,
 0,
 'Debit Cash (asset increases) and Credit Revenue (revenue increases) = a cash sale.',
 'مدين النقد (زيادة أصل) ودائن الإيراد (زيادة إيراد) = بيع نقدي.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='basic-accounting' AND order_idx=3)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'A journal entry must have at least how many lines?',
 'القيد اليومي يجب أن يحتوي على الأقل كم سطر؟',
 '["1","2","3","4"]'::jsonb,
 1,
 'Every journal entry needs at least one debit and one credit line.',
 'كل قيد يحتاج على الأقل سطر مدين وسطر دائن.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 2 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='accounting-cycle' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'The trial balance can detect which of the following errors?',
 'ميزان المراجعة يمكنه اكتشاف أي من الأخطاء التالية؟',
 '["Transaction recorded in wrong account / معاملة في حساب خاطئ","Single-sided entry (debit without credit) / قيد من جانب واحد","Missing transaction / معاملة مفقودة","Compensating errors / أخطاء متقابلة"]'::jsonb,
 1,
 'A single-sided entry makes total debits ≠ total credits, which the trial balance catches.',
 'القيد من جانب واحد يجعل مجموع المدين ≠ مجموع الدائن، وهذا ما يكتشفه ميزان المراجعة.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='accounting-cycle' AND order_idx=2)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Accrued revenue is:',
 'الإيراد المستحق هو:',
 '["Revenue earned and received / إيراد مكتسب ومقبوض","Revenue received but not yet earned / إيراد مقبوض لكن لم يُكتسب بعد","Revenue earned but not yet received / إيراد مكتسب لكن لم يُقبض بعد","Revenue that will never be earned / إيراد لن يُكتسب أبداً"]'::jsonb,
 2,
 'Accrued revenue has been earned through service delivery but cash has not been received yet.',
 'الإيراد المستحق تم اكتسابه من خلال تقديم الخدمة لكن النقد لم يُستلم بعد.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 4 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='cost-accounting' AND order_idx=2)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'ABC assigns overhead costs based on:',
 'تكاليف ABC تُخصص التكاليف غير المباشرة بناءً على:',
 '["Direct labor hours / ساعات العمل المباشر","Machine hours only / ساعات الآلة فقط","Activities that drive costs / الأنشطة التي تسبب التكاليف","Sales revenue / إيرادات المبيعات"]'::jsonb,
 2,
 'Activity-Based Costing uses activities (cost drivers) rather than a single volume-based allocation.',
 'التكاليف على أساس الأنشطة تستخدم الأنشطة (محركات التكلفة) بدلاً من التخصيص على أساس حجم واحد.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='cost-accounting' AND order_idx=3)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Break-even point (units) equals:',
 'نقطة التعادل (وحدات) تساوي:',
 '["Fixed costs ÷ Sales price","Fixed costs ÷ Contribution margin per unit","Variable costs ÷ Sales price","Total costs ÷ Units sold"]'::jsonb,
 1,
 'Break-even units = Fixed costs ÷ Contribution margin per unit (price minus variable cost).',
 'وحدات التعادل = التكاليف الثابتة ÷ هامش المساهمة للوحدة (السعر ناقص التكلفة المتغيرة).'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 5 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='management-accounting' AND order_idx=2)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'A favorable materials price variance means:',
 'انحراف سعر المواد الموافق يعني:',
 '["Actual price > Standard price / السعر الفعلي > المعياري","Actual price < Standard price / السعر الفعلي < المعياري","More materials used than planned / استخدام مواد أكثر من المخطط","Fewer materials used / استخدام مواد أقل"]'::jsonb,
 1,
 'Favorable price variance: actual price paid is less than the standard price.',
 'انحراف السعر الموافق: السعر المدفوع فعلياً أقل من السعر المعياري.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 6 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='auditing' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Audit risk equals:',
 'مخاطر المراجعة تساوي:',
 '["Inherent risk + Control risk / المخاطر الملازمة + مخاطر الرقابة","Inherent risk × Control risk × Detection risk / الملازمة × الرقابة × الاكتشاف","Detection risk alone / مخاطر الاكتشاف فقط","Control risk ÷ Detection risk / الرقابة ÷ الاكتشاف"]'::jsonb,
 1,
 'Audit risk = IR × CR × DR. The auditor manages detection risk through procedures.',
 'مخاطر المراجعة = الملازمة × الرقابة × الاكتشاف. المراجع يتحكم في مخاطر الاكتشاف من خلال الإجراءات.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='auditing' AND order_idx=3)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'An adverse audit opinion is issued when:',
 'يُصدر رأي مراجعة معارض عندما:',
 '["Misstatement is immaterial / التحريف غير جوهري","Misstatement is material but not pervasive / التحريف جوهري لكن غير شامل","Misstatement is material and pervasive / التحريف جوهري وشامل","Evidence is insufficient / الأدلة غير كافية"]'::jsonb,
 2,
 'Adverse = material and pervasive misstatement. Qualified = material but not pervasive. Disclaimer = insufficient evidence.',
 'معارض = تحريف جوهري وشامل. متحفظ = جوهري لكن غير شامل. امتناع = أدلة غير كافية.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 7 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='taxation' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Zero-rated VAT supplies:',
 'التوريدات الخاضعة لنسبة صفر من ضريبة القيمة المضافة:',
 '["Cannot claim input VAT / لا يمكن استرداد ضريبة المدخلات","Can claim input VAT / يمكن استرداد ضريبة المدخلات","Are the same as exempt supplies / هي نفسها التوريدات المعفاة","Must charge 15% VAT / يجب فرض 15% ضريبة"]'::jsonb,
 1,
 'Zero-rated supplies carry 0% output VAT but allow input VAT recovery. Exempt supplies do not.',
 'التوريدات بنسبة صفر تحمل 0% ضريبة مخرجات لكن تسمح باسترداد ضريبة المدخلات. التوريدات المعفاة لا تسمح.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 8 quizzes (ipsas extended)
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='ipsas' AND order_idx=4)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'IPSAS 24 requires comparison of:',
 'IPSAS 24 يتطلب مقارنة:',
 '["Budget vs actual amounts / الموازنة مع الفعلي","Current vs prior year / السنة الحالية مع السابقة","Cash vs accrual basis / الأساس النقدي مع الاستحقاق","Domestic vs international standards / المعايير المحلية مع الدولية"]'::jsonb,
 0,
 'IPSAS 24 is unique to public sector — it requires budget-to-actual comparison in financial statements.',
 'IPSAS 24 فريد للقطاع العام — يتطلب مقارنة الموازنة بالفعلي في القوائم المالية.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 9 quizzes (ifrs extended)
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='ifrs' AND order_idx=4)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Under IFRS 10, control requires:',
 'بموجب IFRS 10، السيطرة تتطلب:',
 '["Owning more than 50% of shares / امتلاك أكثر من 50% من الأسهم","Power, exposure to variable returns, and ability to use power / السلطة والتعرض لعوائد متغيرة والقدرة على استخدام السلطة","Board majority only / أغلبية مجلس الإدارة فقط","Legal ownership of assets / الملكية القانونية للأصول"]'::jsonb,
 1,
 'IFRS 10 defines control through three elements: power, variable returns, and the link between them.',
 'IFRS 10 يعرّف السيطرة من خلال ثلاثة عناصر: السلطة، العوائد المتغيرة، والربط بينها.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='ifrs' AND order_idx=5)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'Under IFRS 9, Stage 2 ECL is:',
 'بموجب IFRS 9، خسائر المرحلة 2 هي:',
 '["12-month expected credit loss / خسائر 12 شهراً المتوقعة","Lifetime ECL with significant credit risk increase / خسائر مدى الحياة مع زيادة كبيرة في المخاطر","Lifetime ECL, credit-impaired / خسائر مدى الحياة، ضعف ائتماني","No ECL required / لا حاجة لخسائر"]'::jsonb,
 1,
 'Stage 2 recognizes lifetime ECL when credit risk has significantly increased since initial recognition.',
 'المرحلة 2 تعترف بخسائر مدى الحياة عندما تزيد المخاطر الائتمانية بشكل كبير منذ الاعتراف الأولي.'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

-- LEVEL 10 quizzes
WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='financial-leadership' AND order_idx=1)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'NPV is positive when:',
 'صافي القيمة الحالية يكون موجباً عندما:',
 '["IRR < Cost of capital / معدل العائد الداخلي < تكلفة رأس المال","IRR > Cost of capital / معدل العائد الداخلي > تكلفة رأس المال","Payback period is short / فترة الاسترداد قصيرة","Project has no risk / المشروع بدون مخاطر"]'::jsonb,
 1,
 'Positive NPV means the project''s IRR exceeds the required rate of return (cost of capital).',
 'صافي القيمة الحالية الموجب يعني أن معدل العائد الداخلي للمشروع يتجاوز معدل العائد المطلوب (تكلفة رأس المال).'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

WITH l AS (SELECT id FROM academy_lessons WHERE academy_slug='financial-leadership' AND order_idx=3)
INSERT INTO academy_quizzes (lesson_id, position, question_en, question_ar, options, correct_index, explanation_en, explanation_ar)
SELECT l.id, 0,
 'The fraud triangle consists of:',
 'مثلث الاحتيال يتكون من:',
 '["Motive, Means, Method / الدافع، الوسيلة، الطريقة","Opportunity, Pressure, Rationalization / الفرصة، الضغط، التبرير","Risk, Return, Reward / المخاطرة، العائد، المكافأة","Plan, Execute, Conceal / التخطيط، التنفيذ، الإخفاء"]'::jsonb,
 1,
 'The fraud triangle: Opportunity (weak controls), Pressure (financial need), Rationalization (justification).',
 'مثلث الاحتيال: الفرصة (ضعف الرقابة)، الضغط (الحاجة المالية)، التبرير (التبرير الذاتي).'
FROM l
ON CONFLICT (lesson_id, position) DO UPDATE SET question_en=EXCLUDED.question_en, question_ar=EXCLUDED.question_ar, options=EXCLUDED.options, correct_index=EXCLUDED.correct_index;

COMMIT;
