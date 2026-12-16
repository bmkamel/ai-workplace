/**
 * BMK Career Simulation — Accounting for Non-Accountants track and
 * CMA *foundation* track (curriculum + original question bank).
 *
 * IP guardrail: every lesson outline and every question below was written
 * originally for BMK. Nothing is copied from IMA/CMA materials, past papers,
 * or any commercial question bank. "CMA" is used descriptively only:
 * BMK is not affiliated with, endorsed by, or accredited by IMA, and this
 * foundation track does not guarantee passing any external exam.
 */
export type Bilingual = { ar: string; en: string };
export type BilingualList = { ar: string[]; en: string[] };
export type TrackId = "non-accountants" | "cma-foundation";

export const TRACK_IP_DISCLAIMER: Bilingual = {
  ar: "محتوى أصلي من BMK لأغراض التعلم. BMK غير منتسبة إلى IMA وغير معتمدة منها، ومسار أساسيات CMA تحضير تأسيسي فقط ولا يضمن اجتياز أي امتحان خارجي ولا يمنح أي شهادة مهنية خارجية.",
  en: "Original BMK learning content. BMK is not affiliated with or endorsed by IMA; the CMA foundation track is preparatory only, guarantees no external exam result, and awards no external professional credential.",
};

export type TrackModule = {
  id: string;
  title: Bilingual;
  minutes: number;
  outcomes: BilingualList;
  lessons: BilingualList;
};
export type CareerTrack = {
  id: TrackId;
  name: Bilingual;
  audience: Bilingual;
  tagline: Bilingual;
  modules: TrackModule[];
};

const m = (
  id: string, minutes: number,
  title: Bilingual, outcomes: BilingualList, lessons: BilingualList,
): TrackModule => ({ id, minutes, title, outcomes, lessons });

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: "non-accountants",
    name: { ar: "المحاسبة لغير المحاسبين", en: "Accounting for Non-Accountants" },
    audience: {
      ar: "المديرون ورواد الأعمال والموظفون من خارج المحاسبة",
      en: "Managers, founders and staff from outside accounting",
    },
    tagline: {
      ar: "من لغة المال إلى قراءة القوائم واتخاذ القرار بثقة.",
      en: "From the language of money to reading statements and deciding with confidence.",
    },
    modules: [
      m("na-money", 90,
        { ar: "لغة المال والأعمال", en: "The language of money and business" },
        { ar: ["التمييز بين الربح والنقد", "فهم الإيراد والمصروف والأصل والالتزام"], en: ["Distinguish profit from cash", "Understand revenue, expense, assets and liabilities"] },
        { ar: ["لماذا تحتاج كل إدارة إلى المحاسبة", "الربح مقابل النقد: مثال متجر صغير"], en: ["Why every department needs accounting", "Profit vs cash: a small-shop example"] }),
      m("na-equation", 120,
        { ar: "المعادلة المحاسبية والقيد المزدوج", en: "The accounting equation and double entry" },
        { ar: ["تطبيق: الأصول = الالتزامات + حقوق الملكية", "قراءة أي قيد يومية بسيط"], en: ["Apply: Assets = Liabilities + Equity", "Read any simple journal entry"] },
        { ar: ["المعادلة بأمثلة يومية", "مدين ودائن دون حفظ أعمى"], en: ["The equation with everyday examples", "Debit and credit without blind memorising"] }),
      m("na-cycle", 150,
        { ar: "الدورة المحاسبية والمستندات", en: "The accounting cycle and documents" },
        { ar: ["تتبع عملية من الفاتورة إلى القيد", "معرفة ضوابط المستندات الأساسية"], en: ["Trace a transaction from invoice to entry", "Know basic document controls"] },
        { ar: ["فاتورة، استلام، دفع، ترحيل", "أخطاء شائعة وكيف تُكتشف"], en: ["Invoice, receipt, payment, posting", "Common errors and how they surface"] }),
      m("na-statements", 180,
        { ar: "قراءة القوائم المالية", en: "Reading the financial statements" },
        { ar: ["قراءة قائمة الدخل والمركز المالي والتدفقات النقدية", "ربط القوائم الثلاث ببعضها"], en: ["Read income statement, position and cash flows", "Connect the three statements"] },
        { ar: ["جولة في قائمة دخل حقيقية الشكل", "أين ذهب النقد رغم الربح؟"], en: ["A walk through a realistic income statement", "Where did the cash go despite profit?"] }),
      m("na-cash", 120,
        { ar: "السيولة ورأس المال العامل", en: "Liquidity and working capital" },
        { ar: ["حساب دورة تحويل النقد", "إدارة الذمم والمخزون والدائنين"], en: ["Compute the cash conversion cycle", "Manage receivables, inventory and payables"] },
        { ar: ["لماذا تختنق الشركات الرابحة", "مؤشرات سيولة سريعة"], en: ["Why profitable firms suffocate", "Quick liquidity indicators"] }),
      m("na-cost", 150,
        { ar: "التكاليف والتسعير ونقطة التعادل", en: "Costs, pricing and break-even" },
        { ar: ["فصل التكاليف الثابتة عن المتغيرة", "حساب نقطة التعادل وهامش المساهمة"], en: ["Separate fixed from variable costs", "Compute break-even and contribution margin"] },
        { ar: ["تكلفة المنتج الحقيقية", "تسعير بلا خسارة خفية"], en: ["The true cost of a product", "Pricing without hidden losses"] }),
      m("na-budget", 120,
        { ar: "الموازنات والرقابة عليها", en: "Budgets and budget control" },
        { ar: ["بناء موازنة تشغيلية بسيطة", "تحليل الانحرافات واتخاذ إجراء"], en: ["Build a simple operating budget", "Analyse variances and act"] },
        { ar: ["موازنة قسم في ساعة", "انحراف مفيد أم ضار؟"], en: ["A department budget in an hour", "Favourable or adverse variance?"] }),
      m("na-decisions", 150,
        { ar: "التحليل والقرارات والمخاطر", en: "Analysis, decisions and risk" },
        { ar: ["استخدام النسب المالية بحذر", "تقييم قرار استثماري بسيط ومخاطره"], en: ["Use ratios with care", "Appraise a simple investment and its risks"] },
        { ar: ["نسب تروي قصة", "قرار الشراء أو التأجير"], en: ["Ratios that tell a story", "Buy or lease decisions"] }),
    ],
  },
  {
    id: "cma-foundation",
    name: { ar: "أساسيات التحضير لـ CMA", en: "CMA Foundation" },
    audience: {
      ar: "المحاسبون والمحللون الماليون في بداية طريق الشهادات المهنية",
      en: "Accountants and analysts starting the professional-credential path",
    },
    tagline: {
      ar: "قاعدة تأسيسية أصلية في المحاسبة الإدارية قبل أي تحضير متخصص.",
      en: "An original foundation in management accounting before specialised preparation.",
    },
    modules: [
      m("cma-reporting", 240,
        { ar: "قرارات التقارير المالية الخارجية", en: "External financial reporting decisions" },
        { ar: ["اختيار السياسات المحاسبية وأثرها", "تحليل أثر التقديرات على القوائم"], en: ["Choose accounting policies and see their effect", "Analyse how estimates affect statements"] },
        { ar: ["المخزون وطرق تقييمه", "الأصول طويلة الأجل والإهلاك"], en: ["Inventory and its valuation methods", "Long-lived assets and depreciation"] }),
      m("cma-planning", 240,
        { ar: "التخطيط والموازنة والتنبؤ", en: "Planning, budgeting and forecasting" },
        { ar: ["بناء موازنة رئيسية مترابطة", "التنبؤ بالمبيعات وتحليل الحساسية"], en: ["Build an integrated master budget", "Forecast sales and run sensitivity analysis"] },
        { ar: ["من موازنة المبيعات إلى النقد", "موازنات مرنة مقابل ثابتة"], en: ["From sales budget to cash", "Flexible vs static budgets"] }),
      m("cma-performance", 210,
        { ar: "إدارة الأداء والانحرافات", en: "Performance management and variances" },
        { ar: ["حساب انحرافات السعر والكمية", "تصميم مؤشرات أداء متوازنة"], en: ["Compute price and quantity variances", "Design balanced performance measures"] },
        { ar: ["انحرافات المواد والعمالة", "بطاقة أداء لقسم إنتاج"], en: ["Material and labour variances", "A scorecard for a production department"] }),
      m("cma-cost", 240,
        { ar: "إدارة التكاليف", en: "Cost management" },
        { ar: ["تطبيق التكاليف على أساس الأنشطة", "قرارات التسعير والمنتجات المشتركة"], en: ["Apply activity-based costing", "Pricing and joint-product decisions"] },
        { ar: ["متى يضلل التخصيص التقليدي", "تكاليف ملائمة لقرار الإيقاف"], en: ["When traditional allocation misleads", "Relevant costs for a shutdown decision"] }),
      m("cma-controls", 180,
        { ar: "الرقابة الداخلية والأخلاقيات", en: "Internal controls and ethics" },
        { ar: ["تصميم ضوابط فصل المهام", "معالجة معضلات أخلاقية مهنية"], en: ["Design segregation-of-duties controls", "Resolve professional ethics dilemmas"] },
        { ar: ["خريطة مخاطر عملية شراء", "تضارب المصالح في العمل"], en: ["A purchasing-process risk map", "Conflicts of interest at work"] }),
      m("cma-analysis", 240,
        { ar: "تحليل القوائم والتمويل المؤسسي", en: "Statement analysis and corporate finance" },
        { ar: ["تحليل الربحية والمديونية", "تقييم مشروع بصافي القيمة الحالية"], en: ["Analyse profitability and leverage", "Appraise a project with NPV"] },
        { ar: ["تفكيك العائد على حقوق الملكية", "تكلفة رأس المال وقرار الاستثمار"], en: ["Decomposing return on equity", "Cost of capital and investment choice"] }),
    ],
  },
];

export function getTrack(id: string): CareerTrack | undefined {
  return CAREER_TRACKS.find((t) => t.id === id);
}

/* ------------------------------------------------------------------ */
/* Original question bank. `correct` is the index into `options`.      */
/* ------------------------------------------------------------------ */
export type TrackQuestion = {
  id: string;
  trackId: TrackId;
  moduleId: string;
  difficulty: 1 | 2 | 3;
  prompt: Bilingual;
  options: BilingualList;
  correct: number;
  explanation: Bilingual;
};

const q = (
  id: string, trackId: TrackId, moduleId: string, difficulty: 1 | 2 | 3,
  prompt: Bilingual, options: BilingualList, correct: number,
  explanation: Bilingual,
): TrackQuestion => ({ id, trackId, moduleId, difficulty, prompt, options, correct, explanation });

export const TRACK_QUESTIONS: TrackQuestion[] = [
  // ---- Non-accountants (2 per module x 8 = 16) ----
  q("na-q01","non-accountants","na-money",1,
    {ar:"باع متجر بضاعة بـ10,000 على الحساب ولم يقبض بعد. ماذا حدث؟",en:"A shop sold goods for 10,000 on credit, not yet collected. What happened?"},
    {ar:["زاد النقد فقط","زاد الإيراد وذمة مدينة دون نقد","لا شيء حتى القبض","زاد المصروف"],en:["Only cash increased","Revenue and a receivable increased, with no cash","Nothing until collection","Expense increased"]},1,
    {ar:"الاستحقاق يعترف بالإيراد عند البيع ويقابله ذمة مدينة.",en:"Accrual accounting recognises revenue at sale with a receivable."}),
  q("na-q02","non-accountants","na-money",1,
    {ar:"أي بند يُعد التزاماً؟",en:"Which item is a liability?"},
    {ar:["معدات الشركة","قرض بنكي مستحق","رأس المال","المخزون"],en:["Company equipment","A bank loan payable","Share capital","Inventory"]},1,
    {ar:"الالتزام واجب حالي تجاه طرف خارجي كالقرض.",en:"A liability is a present obligation to an outsider, like a loan."}),
  q("na-q03","non-accountants","na-equation",1,
    {ar:"اشترت شركة معدات نقداً بـ50,000. أثر ذلك على المعادلة؟",en:"A firm bought equipment for 50,000 cash. Effect on the equation?"},
    {ar:["تزيد الأصول 50,000","تنقص الأصول 50,000","لا يتغير مجموع الأصول: نقد أقل ومعدات أكثر","تزيد حقوق الملكية"],en:["Assets rise by 50,000","Assets fall by 50,000","Total assets unchanged: less cash, more equipment","Equity increases"]},2,
    {ar:"تبديل أصل بأصل لا يغير المجموع.",en:"Swapping one asset for another leaves the total unchanged."}),
  q("na-q04","non-accountants","na-equation",2,
    {ar:"دفعت الشركة إيجار الشهر 3,000 نقداً. القيد الصحيح؟",en:"The firm paid 3,000 monthly rent in cash. Correct entry?"},
    {ar:["مدين النقد، دائن مصروف الإيجار","مدين مصروف الإيجار، دائن النقد","مدين الإيجار المدفوع مقدماً، دائن النقد","لا قيد"],en:["Debit cash, credit rent expense","Debit rent expense, credit cash","Debit prepaid rent, credit cash","No entry"]},1,
    {ar:"المصروف يزيد مديناً والنقد ينقص دائناً.",en:"Expense increases with a debit; cash decreases with a credit."}),
  q("na-q05","non-accountants","na-cycle",1,
    {ar:"ما أول مستند يثبت استلام بضاعة من مورد؟",en:"What first document evidences receiving goods from a supplier?"},
    {ar:["سند القبض","محضر/إذن الاستلام","كشف البنك","ميزان المراجعة"],en:["Cash receipt voucher","Goods-received note","Bank statement","Trial balance"]},1,
    {ar:"إذن الاستلام يثبت الكمية المستلمة قبل مطابقة الفاتورة.",en:"The goods-received note evidences quantity before invoice matching."}),
  q("na-q06","non-accountants","na-cycle",2,
    {ar:"فائدة ميزان المراجعة الأساسية هي:",en:"The main purpose of a trial balance is to:"},
    {ar:["إثبات الربح النهائي","التحقق من تساوي المدين والدائن قبل القوائم","حساب الضريبة","جرد المخزون"],en:["Prove final profit","Check debits equal credits before statements","Compute tax","Count inventory"]},1,
    {ar:"هو فحص توازن لا يثبت صحة كل قيد.",en:"It is a balancing check; it does not prove every entry correct."}),
  q("na-q07","non-accountants","na-statements",1,
    {ar:"أين يظهر صافي الربح أولاً؟",en:"Where does net profit appear first?"},
    {ar:["قائمة المركز المالي","قائمة الدخل","قائمة التدفقات فقط","الإيضاحات"],en:["Statement of financial position","Income statement","Cash-flow statement only","Notes"]},1,
    {ar:"قائمة الدخل تقيس الأداء خلال فترة.",en:"The income statement measures performance over a period."}),
  q("na-q08","non-accountants","na-statements",2,
    {ar:"شركة رابحة لكن نقدها ينقص باستمرار. تفسير محتمل؟",en:"A profitable firm keeps losing cash. A likely explanation?"},
    {ar:["مبيعات آجلة تنمو أسرع من التحصيل","الربح يعني دائماً نقداً","الإهلاك يستهلك النقد","لا تفسير"],en:["Credit sales growing faster than collections","Profit always means cash","Depreciation consumes cash","No explanation"]},0,
    {ar:"نمو الذمم يحبس النقد رغم الربح المحاسبي.",en:"Growing receivables trap cash despite accounting profit."}),
  q("na-q09","non-accountants","na-cash",2,
    {ar:"إذا زادت أيام تحصيل الذمم من 30 إلى 60 يوماً، فالأثر غالباً:",en:"If receivable days rise from 30 to 60, the likely effect is:"},
    {ar:["سيولة أفضل","نقد محبوس أكثر وحاجة تمويل أكبر","ربح أعلى حتماً","مخزون أقل"],en:["Better liquidity","More cash trapped and greater funding need","Certainly higher profit","Less inventory"]},1,
    {ar:"بطء التحصيل يطيل دورة النقد.",en:"Slower collection lengthens the cash cycle."}),
  q("na-q10","non-accountants","na-cash",1,
    {ar:"رأس المال العامل يساوي:",en:"Working capital equals:"},
    {ar:["الأصول الثابتة ناقص الالتزامات","الأصول المتداولة ناقص الالتزامات المتداولة","النقد فقط","حقوق الملكية ناقص القروض"],en:["Fixed assets minus liabilities","Current assets minus current liabilities","Cash only","Equity minus loans"]},1,
    {ar:"هو هامش الأصول قصيرة الأجل فوق الالتزامات قصيرة الأجل.",en:"It is short-term assets above short-term liabilities."}),
  q("na-q11","non-accountants","na-cost",2,
    {ar:"سعر البيع 100، التكلفة المتغيرة 60، التكاليف الثابتة 80,000. نقطة التعادل بالوحدات؟",en:"Price 100, variable cost 60, fixed costs 80,000. Break-even units?"},
    {ar:["800","1,333","2,000","4,000"],en:["800","1,333","2,000","4,000"]},2,
    {ar:"هامش المساهمة 40، و80,000 ÷ 40 = 2,000 وحدة.",en:"Contribution is 40; 80,000 / 40 = 2,000 units."}),
  q("na-q12","non-accountants","na-cost",1,
    {ar:"أي تكلفة ثابتة غالباً؟",en:"Which cost is usually fixed?"},
    {ar:["مواد خام لكل وحدة","إيجار المصنع الشهري","عمولة مبيعات بالنسبة","تغليف كل منتج"],en:["Raw material per unit","Monthly factory rent","Percentage sales commission","Packaging per product"]},1,
    {ar:"الإيجار لا يتغير مع حجم الإنتاج ضمن المدى الملائم.",en:"Rent does not vary with volume within the relevant range."}),
  q("na-q13","non-accountants","na-budget",1,
    {ar:"انحراف مصروف فعلي أعلى من الموازنة يُسمى عادة:",en:"Actual expense above budget is usually called:"},
    {ar:["انحرافاً مفيداً","انحرافاً ضاراً","ربحاً","فائض نقد"],en:["Favourable variance","Adverse variance","Profit","Cash surplus"]},1,
    {ar:"تجاوز المصروف المخطط يضغط الربح.",en:"Overspending against plan pressures profit."}),
  q("na-q14","non-accountants","na-budget",2,
    {ar:"أفضل رد على انحراف كبير متكرر في موازنة قسم هو:",en:"The best response to a large recurring budget variance is to:"},
    {ar:["تجاهله","تحليل السبب ثم تعديل الخطة أو الأداء","رفع الموازنة تلقائياً دائماً","إلغاء الموازنة"],en:["Ignore it","Analyse the cause, then adjust plan or performance","Always raise the budget automatically","Abolish budgeting"]},1,
    {ar:"الانحراف إشارة للتحقيق لا للحكم الفوري.",en:"A variance is a signal to investigate, not an instant verdict."}),
  q("na-q15","non-accountants","na-decisions",2,
    {ar:"نسبة التداول 0.8 تعني غالباً:",en:"A current ratio of 0.8 usually means:"},
    {ar:["سيولة مريحة","الالتزامات المتداولة أكبر من الأصول المتداولة","لا ديون","ربحية عالية"],en:["Comfortable liquidity","Current liabilities exceed current assets","No debt","High profitability"]},1,
    {ar:"أقل من 1 يعني تغطية قصيرة الأجل ناقصة.",en:"Below 1 means short-term cover is insufficient."}),
  q("na-q16","non-accountants","na-decisions",2,
    {ar:"عند مقارنة مشروعين، صافي القيمة الحالية الموجب يعني:",en:"When comparing projects, a positive NPV means:"},
    {ar:["العائد أقل من تكلفة رأس المال","القيمة المتوقعة تفوق التكلفة بعد الخصم","لا مخاطر","النقد فوري"],en:["Return below cost of capital","Expected value exceeds cost after discounting","No risk","Cash is immediate"]},1,
    {ar:"NPV الموجب يخلق قيمة فوق معدل الخصم المستخدم.",en:"Positive NPV creates value above the discount rate used."}),

  // ---- CMA foundation (3 per module x 6 = 18) ----
  q("cma-q01","cma-foundation","cma-reporting",2,
    {ar:"في فترة ارتفاع الأسعار، طريقة مخزون تعطي عادة أعلى تكلفة بضاعة مباعة؟",en:"In rising prices, which inventory method usually gives the highest cost of goods sold?"},
    {ar:["FIFO","LIFO حيث يسمح بها","المتوسط المرجح دائماً الأعلى","لا فرق"],en:["FIFO","LIFO where permitted","Weighted average always highest","No difference"]},1,
    {ar:"LIFO يحمّل أحدث الأسعار الأعلى على تكلفة المبيعات.",en:"LIFO charges the newest, higher prices to cost of sales."}),
  q("cma-q02","cma-foundation","cma-reporting",2,
    {ar:"زيادة العمر الإنتاجي المقدر لآلة تؤدي عادة إلى:",en:"Increasing a machine's estimated useful life usually:"},
    {ar:["إهلاك سنوي أعلى","إهلاك سنوي أقل وربح أعلى","نقد أكثر فوراً","إلغاء الأصل"],en:["Raises annual depreciation","Lowers annual depreciation and raises profit","Creates immediate cash","Writes off the asset"]},1,
    {ar:"توزيع التكلفة على سنوات أكثر يخفض قسط الإهلاك.",en:"Spreading cost over more years lowers the annual charge."}),
  q("cma-q03","cma-foundation","cma-reporting",3,
    {ar:"رسملة مصروف كان يجب تحميله على الفترة تؤدي إلى:",en:"Capitalising an expense that should be expensed leads to:"},
    {ar:["أصول وربح حالي أعلى من الحقيقة","أصول أقل وربح أعلى","لا أثر","نقد أقل"],en:["Assets and current profit overstated","Lower assets, higher profit","No effect","Less cash"]},0,
    {ar:"تأجيل الاعتراف بالمصروف يضخم الأصول والربح الحالي.",en:"Deferring the expense inflates assets and current profit."}),
  q("cma-q04","cma-foundation","cma-planning",2,
    {ar:"موازنة المبيعات هي نقطة البدء عادة لأنها تقود:",en:"The sales budget usually comes first because it drives:"},
    {ar:["موازنات الإنتاج والمشتريات والنقد","الإهلاك فقط","الضرائب فقط","رأس المال"],en:["Production, purchasing and cash budgets","Depreciation only","Tax only","Share capital"]},0,
    {ar:"حجم المبيعات يحدد الإنتاج والمشتريات والتحصيل.",en:"Sales volume determines production, purchasing and collections."}),
  q("cma-q05","cma-foundation","cma-planning",2,
    {ar:"الموازنة المرنة تختلف عن الثابتة بأنها:",en:"A flexible budget differs from a static budget by:"},
    {ar:["تتجاهل الحجم","تعدّل التكاليف المتغيرة لمستوى النشاط الفعلي","تثبت الأسعار","تلغي الانحرافات"],en:["Ignoring volume","Adjusting variable costs to actual activity","Fixing prices","Eliminating variances"]},1,
    {ar:"المقارنة العادلة تكون عند نفس مستوى النشاط.",en:"Fair comparison is at the same activity level."}),
  q("cma-q06","cma-foundation","cma-planning",3,
    {ar:"مبيعات مخططة 1,000 وحدة، مخزون أول 100، مخزون آخر مستهدف 150. وحدات الإنتاج؟",en:"Planned sales 1,000 units, opening inventory 100, target closing 150. Production units?"},
    {ar:["950","1,000","1,050","1,150"],en:["950","1,000","1,050","1,150"]},2,
    {ar:"1,000 + 150 − 100 = 1,050.",en:"1,000 + 150 - 100 = 1,050."}),
  q("cma-q07","cma-foundation","cma-performance",2,
    {ar:"اشترت شركة 1,000 كجم بسعر 12 بدل معيار 10. انحراف سعر المواد؟",en:"Bought 1,000 kg at 12 vs standard 10. Material price variance?"},
    {ar:["2,000 مفيد","2,000 ضار","200 ضار","لا انحراف"],en:["2,000 favourable","2,000 adverse","200 adverse","No variance"]},1,
    {ar:"(12−10)×1,000 = 2,000 ضار.",en:"(12-10) x 1,000 = 2,000 adverse."}),
  q("cma-q08","cma-foundation","cma-performance",2,
    {ar:"مؤشر أداء جيد يجب أن يكون:",en:"A good performance measure should be:"},
    {ar:["غامضاً ليحفز","قابلاً للقياس ومرتبطاً بمسؤولية المدير","مالياً فقط دائماً","سرياً"],en:["Vague to motivate","Measurable and linked to the manager's responsibility","Always financial only","Secret"]},1,
    {ar:"القابلية للقياس والتحكم شرطان للعدالة والفائدة.",en:"Measurability and controllability make it fair and useful."}),
  q("cma-q09","cma-foundation","cma-performance",3,
    {ar:"قسم يحقق عائد استثمار مرتفعاً لكنه يرفض مشروعاً بعائد فوق تكلفة رأس المال وأقل من عائده الحالي. المشكلة:",en:"A division with high ROI rejects a project earning above cost of capital but below its current ROI. The problem:"},
    {ar:["توافق الأهداف","تعارض حوافز ROI مع مصلحة الشركة","نقص النقد حتماً","خطأ محاسبي"],en:["Goal congruence","ROI incentives conflict with company interest","Certain cash shortage","Accounting error"]},1,
    {ar:"الدخل المتبقي يعالج هذا التعارض غالباً.",en:"Residual income usually fixes this conflict."}),
  q("cma-q10","cma-foundation","cma-cost",2,
    {ar:"التكاليف على أساس الأنشطة تفيد أكثر عندما:",en:"Activity-based costing helps most when:"},
    {ar:["منتج واحد بسيط","منتجات متنوعة تستهلك الأنشطة بنسب مختلفة","لا تكاليف غير مباشرة","الأسعار ثابتة"],en:["One simple product","Diverse products consume activities differently","No overhead exists","Prices are fixed"]},1,
    {ar:"محركات التكلفة المتعددة تكشف الاستهلاك الحقيقي.",en:"Multiple cost drivers reveal true consumption."}),
  q("cma-q11","cma-foundation","cma-cost",3,
    {ar:"عند قرار إيقاف منتج، التكلفة الملائمة هي:",en:"For a product-drop decision, a relevant cost is:"},
    {ar:["إهلاك آلة لا بديل لها","تكلفة ثابتة يمكن تجنبها بالإيقاف","تكلفة غارقة","تخصيص عام لا يتغير"],en:["Depreciation of a machine with no alternative","A fixed cost avoidable by dropping","A sunk cost","An unchanged general allocation"]},1,
    {ar:"الملاءمة تعني مستقبلية ومختلفة بين البدائل.",en:"Relevance means future and differing between alternatives."}),
  q("cma-q12","cma-foundation","cma-cost",2,
    {ar:"هامش مساهمة وحدة 25 وتكاليف ثابتة 100,000 وربح مستهدف 50,000. وحدات مطلوبة؟",en:"Contribution per unit 25, fixed costs 100,000, target profit 50,000. Units required?"},
    {ar:["4,000","6,000","2,000","10,000"],en:["4,000","6,000","2,000","10,000"]},1,
    {ar:"(100,000+50,000) ÷ 25 = 6,000.",en:"(100,000+50,000) / 25 = 6,000."}),
  q("cma-q13","cma-foundation","cma-controls",1,
    {ar:"فصل المهام يعني ألا يجمع شخص واحد بين:",en:"Segregation of duties means one person should not combine:"},
    {ar:["التعلم والعمل","اعتماد الدفع وتنفيذه وتسجيله","حضور الاجتماعات","قراءة التقارير"],en:["Learning and working","Authorising, executing and recording a payment","Attending meetings","Reading reports"]},1,
    {ar:"الجمع بين الاعتماد والتنفيذ والتسجيل يفتح باب التلاعب.",en:"Combining authorisation, execution and recording enables manipulation."}),
  q("cma-q14","cma-foundation","cma-controls",2,
    {ar:"اكتشف محاسب خطأ جوهرياً يحرج مديره. التصرف المهني:",en:"An accountant finds a material error embarrassing to their manager. Professional action:"},
    {ar:["إخفاؤه حفاظاً على العلاقة","الإبلاغ عبر القنوات المعتمدة وتوثيقه","تسريبه للصحافة فوراً","تعديله دون أثر"],en:["Hide it to protect the relationship","Report through proper channels and document it","Leak it to the press at once","Fix it with no trail"]},1,
    {ar:"النزاهة والتوثيق والقنوات الرسمية هي الطريق المهني.",en:"Integrity, documentation and proper channels are the professional route."}),
  q("cma-q15","cma-foundation","cma-controls",2,
    {ar:"أقوى ضابط لمنع دفع فاتورة مكررة هو:",en:"The strongest control against paying a duplicate invoice is:"},
    {ar:["الثقة بالمورد","مطابقة ثلاثية: أمر شراء واستلام وفاتورة مع فحص تكرار","دفع سريع","توقيع واحد"],en:["Trusting the supplier","Three-way match: PO, receipt, invoice, plus duplicate check","Paying quickly","One signature"]},1,
    {ar:"المطابقة الثلاثية وفحص التكرار يمنعان الدفع المزدوج.",en:"Three-way matching plus duplicate checks prevent double payment."}),
  q("cma-q16","cma-foundation","cma-analysis",2,
    {ar:"عائد حقوق الملكية يرتفع بزيادة المديونية حتى لو ثابت تشغيلياً بسبب:",en:"ROE rises with more leverage even if operations are flat because of:"},
    {ar:["أثر الرافعة المالية","انخفاض المخاطر","زيادة النقد","انخفاض الفائدة دائماً"],en:["The financial leverage effect","Lower risk","More cash","Always lower interest"]},0,
    {ar:"الرافعة تضخم العائد والمخاطر معاً.",en:"Leverage amplifies both return and risk."}),
  q("cma-q17","cma-foundation","cma-analysis",3,
    {ar:"مشروع يكلف 100,000 اليوم ويعيد 121,000 بعد سنتين. معدل الخصم 10%. NPV تقريباً؟",en:"A project costs 100,000 today and returns 121,000 in two years. Discount rate 10%. NPV approx?"},
    {ar:["21,000","0","10,000","−9,000"],en:["21,000","0","10,000","-9,000"]},1,
    {ar:"121,000 ÷ 1.21 = 100,000، فصافي القيمة صفر تقريباً.",en:"121,000 / 1.21 = 100,000, so NPV is about zero."}),
  q("cma-q18","cma-foundation","cma-analysis",2,
    {ar:"نسبة مديونية مرتفعة جداً تعني غالباً:",en:"A very high debt ratio usually means:"},
    {ar:["مخاطر مالية أعلى ومرونة أقل","أماناً كاملاً","ربحاً مضموناً","سيولة فورية"],en:["Higher financial risk and less flexibility","Complete safety","Guaranteed profit","Immediate liquidity"]},0,
    {ar:"خدمة الدين الثابتة تضغط عند تراجع الأداء.",en:"Fixed debt service bites when performance falls."}),
];
