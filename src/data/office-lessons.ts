// Structured curriculum for Excel / Word / PowerPoint
// Arabic-first, with bilingual titles. Each lesson contains:
// - learning objectives, step-by-step content (markdown),
// - practical example, common mistakes, and a short quiz.

export type OfficeApp = "excel" | "word" | "powerpoint";
export type Level = "beginner" | "intermediate" | "advanced";

export type QuizQ = {
  q_ar: string;
  q_en: string;
  options_ar: string[];
  options_en: string[];
  correct: number; // index
  explain_ar: string;
  explain_en: string;
};

export type Lesson = {
  id: string;
  app: OfficeApp;
  level: Level;
  minutes: number;
  title_ar: string;
  title_en: string;
  objectives_ar: string[];
  body_ar: string; // markdown
  example_ar?: string; // markdown (formula / example)
  pitfalls_ar?: string[];
  quiz: QuizQ[];
};

export type CheatItem = { keys: string; ar: string; en: string };
export type Cheatsheet = { app: OfficeApp; title_ar: string; items: CheatItem[] };

// ============================== EXCEL ==============================

const excelLessons: Lesson[] = [
  {
    id: "xl-01-basics",
    app: "excel",
    level: "beginner",
    minutes: 12,
    title_ar: "أساسيات Excel: الخلايا، النطاقات، وأنواع البيانات",
    title_en: "Excel Basics: Cells, Ranges, Data Types",
    objectives_ar: [
      "فهم مرجع الخلية (A1) والمراجع المطلقة والنسبية",
      "التفرقة بين النص والأرقام والتواريخ",
      "إدخال البيانات وتنسيقها بسرعة",
    ],
    body_ar: `### 1. الخلية والمرجع
كل خلية لها عنوان مثل **A1**: الحرف = العمود، الرقم = الصف. النطاق يُكتب \`A1:B10\`.

### 2. أنواع المراجع
- **نسبي** \`A1\` — يتغيّر عند السحب.
- **مطلق** \`$A$1\` — ثابت تمامًا.
- **مختلط** \`$A1\` أو \`A$1\` — يثبّت العمود أو الصف فقط.
> اضغط **F4** على المرجع لتدوير الأقفال.

### 3. أنواع البيانات
| النوع | كيف تتعرف عليه |
|---|---|
| نص | محاذاة لليسار افتراضيًا |
| رقم/عملة | محاذاة لليمين |
| تاريخ | رقم تسلسلي مُنسَّق (1 = 1/1/1900) |

### 4. تنسيق سريع
- \`Ctrl + Shift + 1\` رقم بفاصلة آلاف.
- \`Ctrl + Shift + 4\` عملة.
- \`Ctrl + Shift + 5\` نسبة مئوية.`,
    example_ar: `**مثال:** اكتب 1000 في A1 و0.15 في B1، ثم في C1 اكتب:\n\`=A1*(1+B1)\` → الناتج 1150.`,
    pitfalls_ar: [
      "نسيان $ يجعل الصيغة تنكسر عند النسخ.",
      "إدخال التاريخ كنص يمنع العمليات الحسابية عليه.",
    ],
    quiz: [
      {
        q_ar: "أي مرجع يبقى ثابتًا تمامًا عند السحب؟",
        q_en: "Which reference stays fixed on drag?",
        options_ar: ["A1", "$A1", "A$1", "$A$1"],
        options_en: ["A1", "$A1", "A$1", "$A$1"],
        correct: 3,
        explain_ar: "علامتا الدولار تُثبّتان الصف والعمود.",
        explain_en: "The two dollar signs lock both the row and the column.",
      },
    ],
  },
  {
    id: "xl-02-formulas",
    app: "excel",
    level: "beginner",
    minutes: 15,
    title_ar: "الدوال الأساسية: SUM, AVERAGE, IF, ROUND",
    title_en: "Core Functions: SUM, AVERAGE, IF, ROUND",
    objectives_ar: ["كتابة أول صيغة احترافية", "استخدام IF لاتخاذ قرار", "تقريب الأرقام للعرض"],
    body_ar: `### SUM / AVERAGE / COUNT
\`\`\`
=SUM(B2:B100)
=AVERAGE(B2:B100)
=COUNT(B2:B100)     ← يعدّ الأرقام فقط
=COUNTA(B2:B100)    ← يعدّ أي خلية غير فارغة
\`\`\`

### IF — القرار الشرطي
\`\`\`
=IF(الشرط, القيمة_إذا_صح, القيمة_إذا_خطأ)
=IF(B2>=50, "ناجح", "راسب")
\`\`\`
يمكن التداخل لكن استخدم **IFS** بدلًا منه لأكثر من شرطين.

### ROUND للتقريب
\`\`\`
=ROUND(123.456, 2)   → 123.46
=ROUND(123.456, 0)   → 123
=ROUNDUP / =ROUNDDOWN
\`\`\``,
    example_ar: `**فاتورة مع ضريبة 14%:**\n\`=ROUND(SUM(D2:D20)*1.14, 2)\``,
    pitfalls_ar: ["نسيان الأقواس", "استخدام , بدل ; في نسخ Excel العربية"],
    quiz: [
      {
        q_ar: "ما الفرق بين COUNT و COUNTA؟",
        q_en: "Difference between COUNT and COUNTA?",
        options_ar: ["لا فرق", "COUNT للأرقام فقط، COUNTA لأي قيمة", "COUNTA أسرع", "COUNT للنصوص"],
        options_en: ["Same", "COUNT numbers only, COUNTA any value", "COUNTA faster", "COUNT for text"],
        correct: 1,
        explain_ar: "COUNT يحسب الأرقام فقط، COUNTA يحسب أي خلية غير فارغة.",
        explain_en: "COUNT counts numbers only, while COUNTA counts any non-empty cell.",
      },
    ],
  },
  {
    id: "xl-03-lookup",
    app: "excel",
    level: "intermediate",
    minutes: 20,
    title_ar: "البحث: VLOOKUP و XLOOKUP و INDEX/MATCH",
    title_en: "Lookups: VLOOKUP, XLOOKUP, INDEX/MATCH",
    objectives_ar: ["استرجاع قيمة من جدول مرجعي", "اختيار الدالة الأنسب", "تفادي #N/A"],
    body_ar: `### VLOOKUP الكلاسيكي
\`\`\`
=VLOOKUP(القيمة, الجدول, رقم_العمود, FALSE)
=VLOOKUP(A2, Products!$A:$D, 3, FALSE)
\`\`\`
**عيب:** البحث يسارًا لليمين فقط.

### XLOOKUP (Office 365)
\`\`\`
=XLOOKUP(lookup, lookup_array, return_array, "غير موجود")
=XLOOKUP(A2, Products!A:A, Products!C:C, "N/A")
\`\`\`
يدعم البحث في الاتجاهين ولا يحتاج رقم عمود.

### INDEX + MATCH (للمتوافقية)
\`\`\`
=INDEX(C:C, MATCH(A2, A:A, 0))
\`\`\`

### معالجة #N/A
\`\`\`
=IFERROR(VLOOKUP(...), "غير موجود")
\`\`\``,
    example_ar: `جدول رواتب: استخرج راتب موظف برقمه:\n\`=XLOOKUP(E2, Emp[ID], Emp[Salary], 0)\``,
    pitfalls_ar: ["نسيان FALSE في VLOOKUP يعطي نتائج خاطئة", "نطاق غير مطلق يفسد عند السحب"],
    quiz: [
      {
        q_ar: "متى تفضّل XLOOKUP على VLOOKUP؟",
        q_en: "When prefer XLOOKUP?",
        options_ar: ["دومًا متى توفّر", "في الملفات الصغيرة فقط", "للنصوص فقط", "لا فرق"],
        options_en: ["Always when available", "Small files only", "Text only", "No difference"],
        correct: 0,
        explain_ar: "أبسط، أقوى، ويدعم البحث في الاتجاهين، ويتعامل مع الأخطاء داخليًا.",
        explain_en: "It is simpler and more powerful, searches in both directions, and handles errors internally.",
      },
    ],
  },
  {
    id: "xl-04-pivot",
    app: "excel",
    level: "intermediate",
    minutes: 25,
    title_ar: "Pivot Tables: تحليل آلاف الصفوف في دقائق",
    title_en: "Pivot Tables",
    objectives_ar: ["إنشاء جدول محوري", "تجميع وتلخيص", "إضافة Slicers"],
    body_ar: `### الخطوات
1. حوّل بياناتك إلى **جدول** (\`Ctrl + T\`).
2. \`Insert → PivotTable\`.
3. اسحب الحقول:
   - **Rows**: البُعد (مثل المنتج)
   - **Columns**: بُعد ثانٍ (مثل الشهر)
   - **Values**: المقياس (مثل المبيعات)
4. غيّر التجميع: مجموع / متوسط / عدّ.

### Slicers و Timeline
- \`PivotTable Analyze → Insert Slicer\` لإضافة فلاتر تفاعلية.
- \`Insert Timeline\` لفلتر حسب التاريخ.

### Calculated Field
أضف حقلًا محسوبًا داخل الـ Pivot دون لمس البيانات الأصلية.`,
    example_ar: `بيانات: التاريخ، المنتج، المبلغ.\nFix: مبيعات شهرية لكل منتج في 30 ثانية.`,
    pitfalls_ar: ["عدم تحديث الـ Pivot بعد تغيير البيانات (\`Alt+F5\`)", "أعمدة فارغة في رؤوس البيانات"],
    quiz: [
      {
        q_ar: "لتحديث Pivot بعد تعديل البيانات؟",
        q_en: "Refresh pivot shortcut?",
        options_ar: ["F9", "Alt+F5", "Ctrl+R", "F12"],
        options_en: ["F9", "Alt+F5", "Ctrl+R", "F12"],
        correct: 1,
        explain_ar: "Alt+F5 يحدّث الـ PivotTable الحالي.",
        explain_en: "Alt+F5 refreshes the current PivotTable.",
      },
    ],
  },
  {
    id: "xl-05-charts",
    app: "excel",
    level: "intermediate",
    minutes: 15,
    title_ar: "الرسوم البيانية الاحترافية",
    title_en: "Professional Charts",
    objectives_ar: ["اختيار النوع المناسب", "تنظيف Chart Junk", "ربط ديناميكي بالبيانات"],
    body_ar: `### قاعدة الاختيار
- **مقارنة فئات** → عمودي
- **اتجاه عبر الزمن** → خطّي
- **نسبة من الكل** → دائري (وبحرص — أقل من 5 شرائح)
- **علاقة بين متغيرين** → Scatter
- **توزيع** → Histogram

### تنظيف الرسم
احذف خطوط الشبكة الزائدة، اللون الإطار، ومفاتيح الأسطورة غير الضرورية. عنوان واضح + محور موسوم = أهم من الزخرفة.

### Sparkline
\`Insert → Sparkline → Line\` لرسم مصغّر داخل الخلية يوضح الاتجاه.`,
    quiz: [
      {
        q_ar: "أنسب رسم لاتجاه الإيرادات عبر 12 شهرًا؟",
        q_en: "Best chart for 12-month revenue trend?",
        options_ar: ["دائري", "خطّي", "Scatter", "Radar"],
        options_en: ["Pie", "Line", "Scatter", "Radar"],
        correct: 1,
        explain_ar: "الخطّي يُظهر الاتجاه الزمني بأفضل وضوح.",
        explain_en: "A line chart shows the time trend most clearly.",
      },
    ],
  },
  {
    id: "xl-06-financial",
    app: "excel",
    level: "advanced",
    minutes: 25,
    title_ar: "الدوال المالية: NPV, IRR, PMT, FV, PV",
    title_en: "Financial Functions",
    objectives_ar: ["تقييم المشاريع بصافي القيمة الحالية", "حساب قسط القرض", "فهم القيمة الزمنية للنقود"],
    body_ar: `### القيمة الزمنية للنقود
- \`PV\` = القيمة الحالية، \`FV\` = القيمة المستقبلية، \`PMT\` = القسط، \`NPER\` = عدد الفترات، \`RATE\` = معدل الفائدة.

### قسط القرض
\`\`\`
=PMT(rate/12, nper*12, -loan)
=PMT(0.18/12, 5*12, -100000)   → ~2,539.34
\`\`\`

### NPV و IRR للمشاريع
\`\`\`
=NPV(rate, cash1:cashN) + initial_investment   ← لاحظ أن الاستثمار الأولي سالب وخارج NPV
=IRR(values)
\`\`\`
**قاعدة القرار:** اقبل المشروع إذا كان \`NPV > 0\` أو \`IRR > cost of capital\`.

### XNPV / XIRR
استخدمها إذا كانت التدفقات في تواريخ غير منتظمة — تأخذ مصفوفة تواريخ مع المبالغ.`,
    example_ar: `استثمار 100,000 يولّد 30,000 سنويًا لمدة 5 سنوات، تكلفة رأس المال 12%:\n\`=NPV(0.12, B2:B6) - 100000\``,
    pitfalls_ar: [
      "النسيان أن PMT يعطي رقمًا سالبًا عند إدخال المبلغ موجبًا",
      "وضع الاستثمار الأولي داخل NPV (يجب طرحه خارجها)",
    ],
    quiz: [
      {
        q_ar: "أي مشروع يُقبَل؟",
        q_en: "Which project is accepted?",
        options_ar: ["NPV = 0", "NPV < 0", "NPV > 0", "IRR < تكلفة رأس المال"],
        options_en: ["NPV=0", "NPV<0", "NPV>0", "IRR<cost"],
        correct: 2,
        explain_ar: "NPV الموجب يعني عائد يفوق تكلفة رأس المال.",
        explain_en: "A positive NPV means the return exceeds the cost of capital.",
      },
    ],
  },
  {
    id: "xl-07-powerquery",
    app: "excel",
    level: "advanced",
    minutes: 30,
    title_ar: "Power Query: تنظيف ودمج البيانات تلقائيًا",
    title_en: "Power Query",
    objectives_ar: ["استيراد من ملفات وقواعد بيانات", "تنظيف الأعمدة وتوحيد التواريخ", "تحديث بضغطة زر"],
    body_ar: `### الفكرة
Power Query يسجّل **خطوات** تنظيف البيانات، وتعيد تشغيلها على الملف الجديد بضغطة Refresh.

### دورة العمل
1. \`Data → Get Data\` (من ملف / مجلد / SQL / ويب).
2. في المحرر: غيّر الأنواع، احذف فراغات، افصل الأعمدة، احسب أعمدة جديدة.
3. \`Close & Load\` إلى ورقة أو Pivot.

### عمليات قوية
- **Unpivot** يحوّل أعمدة الأشهر إلى صفوف (مثالي للتحليل).
- **Merge** = JOIN بين جدولين.
- **Append** = اتحاد بيانات من ملفات متعدّدة.`,
    quiz: [
      {
        q_ar: "ما عملية تحويل أعمدة شهرية إلى صفوف؟",
        q_en: "Operation that turns month columns to rows?",
        options_ar: ["Pivot", "Unpivot", "Merge", "Group"],
        options_en: ["Pivot", "Unpivot", "Merge", "Group"],
        correct: 1,
        explain_ar: "Unpivot يحوّل التنسيق العريض إلى طويل.",
        explain_en: "Unpivot converts the wide layout into a long one.",
      },
    ],
  },
];

// ============================== WORD ==============================

const wordLessons: Lesson[] = [
  {
    id: "wd-01-styles",
    app: "word",
    level: "beginner",
    minutes: 15,
    title_ar: "الأنماط (Styles): سرّ التنسيق المتسق",
    title_en: "Styles",
    objectives_ar: ["تطبيق Heading 1/2/3", "تعديل النمط بدل التنسيق اليدوي", "بناء جدول محتويات تلقائي"],
    body_ar: `### لماذا الأنماط؟
بدل تكبير وتلوين كل عنوان يدويًا، طبّق **Heading 1** مرة، وغيّر شكله مركزيًا فيتغيّر في كل المستند.

### الخطوات
1. ضع المؤشر على عنوان.
2. من شريط **Home → Styles** اختر *Heading 1*.
3. لتعديل المظهر: كليك يمين على النمط → **Modify**.

### جدول محتويات تلقائي
\`References → Table of Contents → Automatic Table\`. يبني نفسه من Headings ويتحدّث بضغطة F9.`,
    pitfalls_ar: ["استخدام Bold يدويًا بدل النمط — يضيع الاتساق", "تخطّي مستويات (H1 ثم H3)"],
    quiz: [
      {
        q_ar: "كيف يُبنى جدول المحتويات تلقائيًا؟",
        q_en: "How does ToC build automatically?",
        options_ar: ["من النصوص الكبيرة", "من Headings", "من الجداول", "يدويًا فقط"],
        options_en: ["From large text", "From Headings", "From tables", "Manual only"],
        correct: 1,
        explain_ar: "Word يقرأ مستويات Heading لإنشاء ToC.",
        explain_en: "Word reads the Heading levels to build the table of contents.",
      },
    ],
  },
  {
    id: "wd-02-sections",
    app: "word",
    level: "intermediate",
    minutes: 15,
    title_ar: "الأقسام (Sections) وفواصل الصفحات",
    title_en: "Sections & Page Breaks",
    objectives_ar: ["فصل الترقيم بين فصول", "تغيير الاتجاه لصفحة واحدة", "رؤوس وتذييلات مختلفة"],
    body_ar: `### فاصل قسم
\`Layout → Breaks → Next Page\` ينشئ قسمًا جديدًا يمكن أن يكون له:
- ترقيم صفحات منفصل
- اتجاه أفقي/عمودي مختلف
- رأس/تذييل خاص

### رؤوس مختلفة
افتح الرأس → ألغِ تفعيل **Link to Previous** ثم اكتب الرأس الجديد.`,
    quiz: [
      {
        q_ar: "أداة تغيير الاتجاه لصفحة واحدة فقط؟",
        q_en: "Tool to landscape only one page?",
        options_ar: ["Page Break", "Section Break", "Column Break", "Bookmark"],
        options_en: ["Page Break", "Section Break", "Column Break", "Bookmark"],
        correct: 1,
        explain_ar: "Section Break يعزل الإعدادات.",
        explain_en: "A section break isolates the page settings.",
      },
    ],
  },
  {
    id: "wd-03-mailmerge",
    app: "word",
    level: "advanced",
    minutes: 25,
    title_ar: "Mail Merge: مئات الخطابات/الشهادات بضغطة",
    title_en: "Mail Merge",
    objectives_ar: ["ربط Word بـ Excel كمصدر بيانات", "إدراج Merge Fields", "إخراج PDF لكل سجل"],
    body_ar: `### الخطوات
1. حضّر Excel فيه أعمدة (Name, Email, Course…).
2. في Word: \`Mailings → Start Mail Merge → Letters\`.
3. \`Select Recipients → Use Existing List\` واختر ملف Excel.
4. \`Insert Merge Field\` لإدراج الحقول داخل النص.
5. \`Preview Results\` للمراجعة، ثم \`Finish & Merge → Print/Email/Edit Documents\`.

### نصيحة احترافية
استخدم \`{ MERGEFIELD Date \\@ "dd MMMM yyyy" }\` للتحكم في تنسيق التاريخ.`,
    pitfalls_ar: ["تغيير ملف Excel بعد الربط يقطع الاتصال", "حقول فارغة تترك مسافات قبيحة — استخدم IF Field"],
    quiz: [
      {
        q_ar: "من أين يبدأ Mail Merge؟",
        q_en: "Where does Mail Merge start?",
        options_ar: ["Insert", "Review", "Mailings", "References"],
        options_en: ["Insert", "Review", "Mailings", "References"],
        correct: 2,
        explain_ar: "تبويب Mailings هو نقطة البداية.",
        explain_en: "The Mailings tab is the starting point.",
      },
    ],
  },
  {
    id: "wd-04-review",
    app: "word",
    level: "intermediate",
    minutes: 12,
    title_ar: "المراجعة والتعقّب: Track Changes & Comments",
    title_en: "Track Changes & Comments",
    objectives_ar: ["تشغيل تعقّب التعديلات", "قبول/رفض المقترحات", "إضافة تعليقات"],
    body_ar: `\`Review → Track Changes\` (\`Ctrl + Shift + E\`) لتسجيل كل تعديل.
- **Accept / Reject** لاتخاذ القرار لكل تغيير.
- **New Comment** لإضافة ملاحظة جانبية بدون تعديل النص.
- **Compare** يقارن نسختين ويبني وثيقة فروق.`,
    quiz: [
      {
        q_ar: "اختصار تشغيل Track Changes؟",
        q_en: "Shortcut for Track Changes?",
        options_ar: ["Ctrl+T", "Ctrl+Shift+E", "Ctrl+M", "Ctrl+R"],
        options_en: ["Ctrl+T", "Ctrl+Shift+E", "Ctrl+M", "Ctrl+R"],
        correct: 1,
        explain_ar: "Ctrl + Shift + E يُفعّل/يوقف التعقّب.",
        explain_en: "Ctrl + Shift + E turns Track Changes on or off.",
      },
    ],
  },
  {
    id: "wd-05-templates",
    app: "word",
    level: "intermediate",
    minutes: 15,
    title_ar: "القوالب والنماذج الديناميكية",
    title_en: "Templates & Dynamic Fields",
    objectives_ar: ["حفظ ملف كقالب .dotx", "استخدام Quick Parts", "حقول تلقائية للتاريخ والترقيم"],
    body_ar: `### القالب
\`File → Save As → Word Template (*.dotx)\`. كل ملف جديد من القالب يرث التنسيق.

### Quick Parts
\`Insert → Quick Parts → Save Selection to Quick Part Gallery\` لإعادة استخدام فقرات/تذييلات.

### الحقول التلقائية
\`Insert → Quick Parts → Field\`:
- **Date** يتحدّث تلقائيًا.
- **Page / NumPages** للترقيم.
- **DocProperty** يربط بمعلومات الملف.`,
    quiz: [
      {
        q_ar: "امتداد قالب Word؟",
        q_en: "Word template extension?",
        options_ar: [".docx", ".dotx", ".doc", ".rtf"],
        options_en: [".docx", ".dotx", ".doc", ".rtf"],
        correct: 1,
        explain_ar: ".dotx هو امتداد القوالب.",
        explain_en: ".dotx is the template file extension.",
      },
    ],
  },
];

// ============================== POWERPOINT ==============================

const pptLessons: Lesson[] = [
  {
    id: "pp-01-design",
    app: "powerpoint",
    level: "beginner",
    minutes: 15,
    title_ar: "مبادئ تصميم الشرائح الاحترافية",
    title_en: "Slide Design Principles",
    objectives_ar: ["قاعدة 6×6", "تباين الألوان", "هرمية بصرية"],
    body_ar: `### القواعد الذهبية
- **6×6**: لا تتجاوز 6 أسطر بالشريحة، و6 كلمات بالسطر.
- **تباين**: نص فاتح على خلفية داكنة أو العكس.
- **خط واحد للعناوين** + خط واحد للنصوص. لا تخلط أكثر من اثنين.
- **مساحة بيضاء** ليست فراغًا — هي راحة للعين.

### الهرمية
أكبر/أغمق = أهم. استخدم الحجم واللون لتوجيه الانتباه بدل الأسهم والإطارات.`,
    pitfalls_ar: ["جدار من النص", "خلفيات صاخبة تُنافس المحتوى"],
    quiz: [
      {
        q_ar: "ما المقصود بقاعدة 6×6؟",
        q_en: "What is the 6×6 rule?",
        options_ar: ["6 شرائح فقط", "6 أسطر × 6 كلمات كحد أقصى", "6 ألوان", "6 خطوط"],
        options_en: ["6 slides only", "6 lines × 6 words max", "6 colors", "6 fonts"],
        correct: 1,
        explain_ar: "للحفاظ على وضوح الشريحة.",
        explain_en: "It keeps the slide clear and readable.",
      },
    ],
  },
  {
    id: "pp-02-masters",
    app: "powerpoint",
    level: "intermediate",
    minutes: 20,
    title_ar: "Slide Master: تنسيق كل العرض من مكان واحد",
    title_en: "Slide Master",
    objectives_ar: ["فهم العلاقة بين Master و Layouts", "تطبيق هوية بصرية موحّدة"],
    body_ar: `### الفكرة
**Slide Master** = القالب الأم. كل تغيير فيه (لون، شعار، خط) ينعكس على جميع الشرائح.

### الخطوات
1. \`View → Slide Master\`.
2. حدّد الـ Master (أعلى الشجرة) وعدّل الخط/اللون/الشعار.
3. عدّل **Layouts** فردية حسب الحاجة (Title, Title+Content…).
4. \`Close Master View\` للعودة.

### Theme Colors
عرّف لوحة ألوان احترافية مرة واحدة عبر \`Design → Variants → Colors → Customize\`.`,
    quiz: [
      {
        q_ar: "أين تضع شعار الشركة ليظهر في كل الشرائح؟",
        q_en: "Where to place company logo for all slides?",
        options_ar: ["كل شريحة", "Slide Master", "Header", "Notes"],
        options_en: ["Each slide", "Slide Master", "Header", "Notes"],
        correct: 1,
        explain_ar: "Slide Master ينشر العنصر على كل العرض.",
        explain_en: "The Slide Master applies the element across the whole presentation.",
      },
    ],
  },
  {
    id: "pp-03-animations",
    app: "powerpoint",
    level: "intermediate",
    minutes: 18,
    title_ar: "Animations و Transitions — استخدام راقٍ",
    title_en: "Animations & Transitions",
    objectives_ar: ["متى تستخدم وأين تتجنّب", "Morph للانتقالات السلسة"],
    body_ar: `### قاعدة عامة
الحركات تخدم **المعنى**، لا الزخرفة. Fade / Appear كافيتان لـ 90% من الحالات.

### Morph (PowerPoint 2019+)
كرّر شريحة، غيّر مكان/حجم العناصر، طبّق \`Transitions → Morph\` → حركة سينمائية بدون أكواد.

### Animation Pane
\`Animations → Animation Pane\` للتحكم بالتسلسل والتوقيت بدقة.`,
    quiz: [
      {
        q_ar: "أي انتقال يعطي تأثيرًا سينمائيًا بسلاسة؟",
        q_en: "Which transition is cinematic?",
        options_ar: ["Fade", "Push", "Morph", "Wipe"],
        options_en: ["Fade", "Push", "Morph", "Wipe"],
        correct: 2,
        explain_ar: "Morph يتعرّف على العناصر المشتركة ويحرّكها.",
        explain_en: "Morph recognises shared elements and animates them between slides.",
      },
    ],
  },
  {
    id: "pp-04-charts",
    app: "powerpoint",
    level: "intermediate",
    minutes: 15,
    title_ar: "تحويل الأرقام إلى قصة بصرية",
    title_en: "Data Storytelling",
    objectives_ar: ["إبراز الرقم المهم", "تنظيف الرسم", "أمثلة Before/After"],
    body_ar: `### الحيلة المحورية
بدل عرض الجدول كله، أظهر **رقمًا واحدًا** ضخمًا + سطر شرح. مثال:
> **+42%**  
> نمو الإيرادات في الربع الثالث

### تنظيف الرسم
- احذف خطوط الشبكة والخلفيات.
- لوّن الشريحة المهمّة فقط (والباقي رمادي).
- ضع المصدر بخط 9pt أسفل الرسم.`,
    quiz: [
      {
        q_ar: "أفضل طريقة لإبراز رقم رئيسي؟",
        q_en: "Best way to highlight a KPI?",
        options_ar: ["جدول كامل", "خطّ زمني", "رقم ضخم + شرح قصير", "صورة عشوائية"],
        options_en: ["Full table", "Timeline", "Huge number + short caption", "Random image"],
        correct: 2,
        explain_ar: "البساطة تخدم الفهم.",
        explain_en: "Simplicity serves understanding.",
      },
    ],
  },
  {
    id: "pp-05-delivery",
    app: "powerpoint",
    level: "advanced",
    minutes: 15,
    title_ar: "العرض الفعلي: Presenter View والاختصارات",
    title_en: "Delivering: Presenter View",
    objectives_ar: ["استخدام Presenter View", "اختصارات أثناء العرض"],
    body_ar: `### Presenter View
شاشتك تعرض الملاحظات والشريحة التالية، شاشة الجمهور تعرض الحالية فقط. فعّلها من \`Slide Show → Use Presenter View\`.

### اختصارات أثناء العرض
| اختصار | الوظيفة |
|---|---|
| \`F5\` | بدء من الأول |
| \`Shift+F5\` | بدء من الشريحة الحالية |
| \`B\` | شاشة سوداء (للفت الانتباه) |
| \`W\` | شاشة بيضاء |
| رقم + Enter | القفز لشريحة محددة |
| \`Esc\` | إنهاء |`,
    quiz: [
      {
        q_ar: "زر تحويل الشاشة إلى سوداء أثناء العرض؟",
        q_en: "Key to blank screen during show?",
        options_ar: ["N", "B", "L", "K"],
        options_en: ["N", "B", "L", "K"],
        correct: 1,
        explain_ar: "B = Black.",
        explain_en: "B stands for black screen.",
      },
    ],
  },
];

export const OFFICE_LESSONS: Lesson[] = [...excelLessons, ...wordLessons, ...pptLessons];

// ============================== CHEATSHEETS ==============================

export const OFFICE_CHEATS: Cheatsheet[] = [
  {
    app: "excel",
    title_ar: "اختصارات Excel الأكثر استخدامًا",
    items: [
      { keys: "Ctrl + ;", ar: "إدراج تاريخ اليوم", en: "Insert today's date" },
      { keys: "Ctrl + Shift + ;", ar: "إدراج الوقت الحالي", en: "Insert current time" },
      { keys: "Ctrl + T", ar: "تحويل النطاق إلى جدول", en: "Convert range to Table" },
      { keys: "Ctrl + Shift + L", ar: "تفعيل/إلغاء الفلاتر", en: "Toggle filters" },
      { keys: "Alt + =", ar: "AutoSum سريع", en: "AutoSum" },
      { keys: "Ctrl + D / Ctrl + R", ar: "نسخ لأسفل / لليمين", en: "Fill down / right" },
      { keys: "Ctrl + Arrow", ar: "القفز لنهاية البيانات", en: "Jump to edge of data" },
      { keys: "F4", ar: "تكرار آخر إجراء / تبديل المراجع", en: "Repeat / toggle $" },
      { keys: "Alt + F5", ar: "تحديث PivotTable", en: "Refresh PivotTable" },
      { keys: "Ctrl + Shift + Enter", ar: "صيغة مصفوفة (إصدارات قديمة)", en: "Array formula (legacy)" },
    ],
  },
  {
    app: "word",
    title_ar: "اختصارات Word الأكثر استخدامًا",
    items: [
      { keys: "Ctrl + Enter", ar: "فاصل صفحة", en: "Page break" },
      { keys: "Ctrl + Shift + N", ar: "تطبيق نمط Normal", en: "Apply Normal style" },
      { keys: "Ctrl + Alt + 1 / 2 / 3", ar: "تطبيق Heading 1/2/3", en: "Apply Heading 1/2/3" },
      { keys: "Ctrl + Shift + E", ar: "تشغيل Track Changes", en: "Toggle Track Changes" },
      { keys: "Shift + F3", ar: "تبديل حالة الأحرف", en: "Toggle case" },
      { keys: "F12", ar: "حفظ باسم", en: "Save As" },
      { keys: "Ctrl + Shift + C / V", ar: "نسخ/لصق التنسيق", en: "Copy/Paste formatting" },
      { keys: "F9", ar: "تحديث الحقول (مثل ToC)", en: "Update fields" },
    ],
  },
  {
    app: "powerpoint",
    title_ar: "اختصارات PowerPoint الأكثر استخدامًا",
    items: [
      { keys: "F5 / Shift + F5", ar: "بدء العرض من الأول/الحالي", en: "Slideshow start" },
      { keys: "Ctrl + M", ar: "شريحة جديدة", en: "New slide" },
      { keys: "Ctrl + D", ar: "تكرار الشريحة", en: "Duplicate slide" },
      { keys: "Ctrl + Shift + G / H", ar: "تجميع / إلغاء التجميع", en: "Group / Ungroup" },
      { keys: "B / W (أثناء العرض)", ar: "شاشة سوداء / بيضاء", en: "Black / White screen" },
      { keys: "Esc", ar: "إنهاء العرض", en: "End show" },
      { keys: "Tab / Shift+Tab", ar: "تنقّل بين العناصر", en: "Cycle objects" },
    ],
  },
];
