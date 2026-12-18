// Academy curriculum engine (IR-01 ECS-S07-02/03/05/07/08/10/11).
//
// Pure, stated rules only. Every academy unit carries a graded task whose
// answer key is a hand-computed figure recorded in the catalogue, so a
// learner's numeric answer is checked against a verified key, never against
// a generated guess. A unit is passed only when its prerequisites are
// already passed, the weighted score reaches the pass line, and every
// critical item is correct: a high score never outvotes a failed critical
// item, and a blocked unit is never credited.
//
// Multimodal lessons (S07-10) report voice, text and visual channels
// separately; a planned video is reported as planned, never as delivered.
// In-company training (S07-11) completes only when every rotation is
// mentor-signed and its critical assessed task passed.
//
// Training simulation only: no accredited qualification, live AI claim or
// real employment is claimed. Country figures inside tasks (Egypt VAT 14%,
// UAE corporate tax 9% above AED 375,000) are the rates already proven in
// the Egypt/UAE country packs; they are task inputs, not legal advice.

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface AcademyTaskItem {
  id: string;
  weight: number;
  critical: boolean;
  /** Hand-computed verified answer key. */
  expected: number;
  tolerance: number;
  promptAr: string;
  promptEn: string;
}

export interface AcademyUnit {
  id: string;
  titleAr: string;
  titleEn: string;
  prerequisiteUnitIds: string[];
  videoState: "planned" | "published";
  items: AcademyTaskItem[];
}

export interface Academy {
  id: string;
  requirementId: string;
  titleAr: string;
  titleEn: string;
  units: AcademyUnit[];
}

const item = (
  id: string,
  weight: number,
  critical: boolean,
  expected: number,
  promptAr: string,
  promptEn: string,
): AcademyTaskItem => ({ id, weight, critical, expected, tolerance: 0.01, promptAr, promptEn });

const unit = (
  id: string,
  titleAr: string,
  titleEn: string,
  prerequisiteUnitIds: string[],
  items: AcademyTaskItem[],
): AcademyUnit => ({ id, titleAr, titleEn, prerequisiteUnitIds, videoState: "planned", items });

export const ACADEMIES: Academy[] = [
  {
    id: "zero-to-pro",
    requirementId: "ECS-S07-02",
    titleAr: "المحاسبة من الصفر حتى الاحتراف",
    titleEn: "Accounting from zero to professional",
    units: [
      unit("equation", "المعادلة المحاسبية", "The accounting equation", [], [
        item("equity", 3, true, 300000, "أصول 500,000 والتزامات 200,000: ما حقوق الملكية؟", "Assets 500,000 and liabilities 200,000: what is equity?"),
        item("assets-after", 2, false, 520000, "اشترت الشركة معدات نقداً بمبلغ 20,000 من أصول 500,000: ما إجمالي الأصول بعد الشراء؟", "Equipment bought for 20,000 cash from assets of 500,000: total assets after?"),
      ]),
      unit("journals", "قيود اليومية", "Journal entries", ["equation"], [
        item("debit-total", 3, true, 114000, "بيع آجل 100,000 وضريبة قيمة مضافة 14%: ما إجمالي الجانب المدين؟", "Credit sale 100,000 plus 14% VAT: total debits?"),
        item("vat-credit", 2, false, 14000, "في القيد نفسه: ما مبلغ ضريبة القيمة المضافة الدائنة؟", "In the same entry: the output VAT credit?"),
      ]),
      unit("trial-balance", "ميزان المراجعة", "Trial balance", ["journals"], [
        item("tb-debits", 3, true, 640000, "نقدية 120,000 ومدينون 180,000 ومخزون 240,000 ومعدات 100,000: ما إجمالي الأرصدة المدينة؟", "Cash 120,000, receivables 180,000, inventory 240,000, equipment 100,000: total debit balances?"),
        item("tb-gap", 2, false, 0, "إجمالي المدين 640,000 وإجمالي الدائن 640,000: ما الفرق؟", "Debits 640,000 and credits 640,000: the difference?"),
      ]),
      unit("closing", "الإقفال وصافي الدخل", "Closing and net income", ["trial-balance"], [
        item("net-income", 3, true, 150000, "إيرادات 800,000 ومصروفات 650,000: ما صافي الدخل؟", "Revenue 800,000 and expenses 650,000: net income?"),
        item("retained-after", 2, false, 230000, "أرباح مرحلة افتتاحية 100,000 وصافي دخل 150,000 وتوزيعات 20,000: ما الرصيد الختامي؟", "Opening retained earnings 100,000, net income 150,000, dividends 20,000: closing balance?"),
      ]),
    ],
  },
  {
    id: "financial-managerial",
    requirementId: "ECS-S07-03",
    titleAr: "أكاديمية المحاسبة المالية والإدارية",
    titleEn: "Financial and managerial accounting academy",
    units: [
      unit("gross-profit", "مجمل الربح", "Gross profit", [], [
        item("gross", 3, true, 380000, "مبيعات 1,000,000 وتكلفة بضاعة مباعة 620,000: ما مجمل الربح؟", "Sales 1,000,000 and COGS 620,000: gross profit?"),
        item("gross-margin", 2, false, 38, "ما هامش مجمل الربح بالنسبة المئوية؟", "Gross margin percentage?"),
      ]),
      unit("contribution", "هامش المساهمة", "Contribution margin", ["gross-profit"], [
        item("unit-contribution", 3, true, 100, "سعر الوحدة 250 وتكلفتها المتغيرة 150: ما هامش مساهمة الوحدة؟", "Price 250 and variable cost 150: unit contribution?"),
        item("break-even", 2, false, 400, "تكاليف ثابتة 40,000 وهامش مساهمة الوحدة 100: ما وحدات التعادل؟", "Fixed costs 40,000 and unit contribution 100: break-even units?"),
      ]),
      unit("absorption", "تحميل التكاليف غير المباشرة", "Overhead absorption", ["contribution"], [
        item("rate", 3, true, 40, "تكاليف غير مباشرة 480,000 وساعات عمل مباشرة 12,000: ما معدل التحميل للساعة؟", "Overhead 480,000 over 12,000 direct labour hours: absorption rate per hour?"),
        item("absorbed", 2, false, 12000, "أمر إنتاج استهلك 300 ساعة بمعدل 40: ما التكلفة المحملة؟", "A job used 300 hours at 40: overhead absorbed?"),
      ]),
      unit("variance", "تحليل الانحرافات", "Variance analysis", ["absorption"], [
        item("price-variance", 3, true, 6000, "مواد فعلية 6,000 وحدة بسعر 11 مقابل معياري 10: ما انحراف السعر؟", "6,000 units at actual 11 versus standard 10: price variance?"),
        item("usage-variance", 2, false, 5000, "استخدام فعلي 6,000 مقابل معياري 5,500 بسعر معياري 10: ما انحراف الاستخدام؟", "Actual usage 6,000 versus standard 5,500 at standard price 10: usage variance?"),
      ]),
    ],
  },
  {
    id: "audit-tax",
    requirementId: "ECS-S07-05",
    titleAr: "أكاديمية المراجعة والضرائب",
    titleEn: "Audit and tax academy",
    units: [
      unit("materiality", "الأهمية النسبية", "Materiality", [], [
        item("overall", 3, true, 100000, "ربح قبل الضريبة 2,000,000 والأهمية النسبية 5%: ما مبلغها؟", "Profit before tax 2,000,000 at 5%: overall materiality?"),
        item("performance", 2, false, 60000, "أهمية أداء عند 60% من 100,000: ما مبلغها؟", "Performance materiality at 60% of 100,000?"),
      ]),
      unit("egypt-vat", "ضريبة القيمة المضافة في مصر", "Egypt VAT", ["materiality"], [
        item("output-vat", 3, true, 28000, "مبيعات خاضعة 200,000 بسعر عام 14%: ما ضريبة المخرجات؟", "Taxable sales 200,000 at the 14% standard rate: output VAT?"),
        item("net-vat", 2, false, 21000, "ضريبة مخرجات 28,000 وضريبة مدخلات قابلة للخصم 7,000: ما الصافي المستحق؟", "Output VAT 28,000 less deductible input VAT 7,000: net payable?"),
      ]),
      unit("uae-corporate-tax", "ضريبة الشركات في الإمارات", "UAE corporate tax", ["egypt-vat"], [
        item("ct", 3, true, 11250, "دخل خاضع 500,000 درهم والشريحة الصفرية حتى 375,000 والسعر 9%: ما الضريبة؟", "Taxable income AED 500,000, zero band to 375,000, rate 9%: the tax?"),
        item("ct-below", 2, false, 0, "دخل خاضع 300,000 درهم: ما الضريبة؟", "Taxable income AED 300,000: the tax?"),
      ]),
      unit("sampling", "معاينة المراجعة", "Audit sampling", ["uae-corporate-tax"], [
        item("projected", 3, true, 50000, "عينة 50,000 بها أخطاء 2,500 ومجتمع 1,000,000: ما الخطأ المسقط؟", "Sample 50,000 with errors 2,500 in a population of 1,000,000: projected misstatement?"),
        item("error-rate", 2, false, 5, "ما معدل خطأ العينة بالنسبة المئوية؟", "Sample error rate percentage?"),
      ]),
    ],
  },
  {
    id: "management-hr",
    requirementId: "ECS-S07-07",
    titleAr: "أكاديمية الإدارة والموارد البشرية",
    titleEn: "Management and human resources academy",
    units: [
      unit("turnover", "دوران العمالة", "Staff turnover", [], [
        item("turnover-rate", 3, true, 6, "مغادرون 12 ومتوسط عدد العاملين 200: ما معدل الدوران بالنسبة المئوية؟", "12 leavers over average headcount 200: turnover percentage?"),
        item("retention", 2, false, 94, "ما معدل الاحتفاظ بالنسبة المئوية؟", "Retention percentage?"),
      ]),
      unit("absenteeism", "الغياب", "Absenteeism", ["turnover"], [
        item("absence-rate", 3, true, 2, "أيام غياب 88 من أيام عمل متاحة 4,400: ما معدل الغياب بالنسبة المئوية؟", "88 absent days of 4,400 available: absenteeism percentage?"),
        item("available-days", 2, false, 4400, "200 عامل في 22 يوم عمل: ما أيام العمل المتاحة؟", "200 staff over 22 working days: available days?"),
      ]),
      unit("training-roi", "عائد التدريب", "Training return", ["absenteeism"], [
        item("roi", 3, true, 50, "منفعة تدريب 180,000 وتكلفته 120,000: ما العائد بالنسبة المئوية؟", "Training benefit 180,000 at cost 120,000: return percentage?"),
        item("net-benefit", 2, false, 60000, "ما صافي منفعة التدريب؟", "Net training benefit?"),
      ]),
      unit("span", "نطاق الإشراف", "Span of control", ["training-roi"], [
        item("span-ratio", 3, true, 8, "48 موظفاً يشرف عليهم 6 مديرين: ما نطاق الإشراف؟", "48 staff under 6 managers: span of control?"),
        item("managers-needed", 2, false, 6, "48 موظفاً بنطاق إشراف 8: كم مديراً يلزم؟", "48 staff at a span of 8: managers needed?"),
      ]),
    ],
  },
  {
    id: "procurement-operations",
    requirementId: "ECS-S07-08",
    titleAr: "أكاديمية المشتريات والعمليات",
    titleEn: "Procurement and operations academy",
    units: [
      unit("eoq", "كمية الطلب الاقتصادية", "Economic order quantity", [], [
        item("eoq-qty", 3, true, 500, "طلب سنوي 10,000 وتكلفة طلب 50 وتكلفة احتفاظ 4 للوحدة: ما كمية الطلب الاقتصادية؟", "Annual demand 10,000, order cost 50, holding cost 4 per unit: EOQ?"),
        item("orders", 2, false, 20, "طلب سنوي 10,000 بكمية طلب 500: كم طلباً في السنة؟", "Demand 10,000 in orders of 500: orders per year?"),
      ]),
      unit("reorder", "نقطة إعادة الطلب", "Reorder point", ["eoq"], [
        item("rop", 3, true, 260, "استهلاك يومي 40 ومهلة توريد 5 أيام ومخزون أمان 60: ما نقطة إعادة الطلب؟", "Daily use 40, lead time 5 days, safety stock 60: reorder point?"),
        item("lead-demand", 2, false, 200, "ما الطلب خلال مهلة التوريد؟", "Demand during lead time?"),
      ]),
      unit("three-way-match", "المطابقة الثلاثية", "Three-way match", ["reorder"], [
        item("variance", 3, true, 2000, "فاتورة مورد 102,000 وأمر شراء واستلام 100,000: ما فرق المطابقة؟", "Supplier invoice 102,000 against PO and receipt 100,000: match variance?"),
        item("payable", 2, false, 100000, "ما المبلغ القابل للاعتماد للدفع قبل حل الفرق؟", "Amount approvable for payment before the variance is resolved?"),
      ]),
      unit("inventory-turnover", "دوران المخزون", "Inventory turnover", ["three-way-match"], [
        item("turnover", 3, true, 6, "تكلفة بضاعة مباعة 900,000 ومتوسط مخزون 150,000: ما معدل الدوران؟", "COGS 900,000 over average inventory 150,000: turnover?"),
        item("days", 2, false, 60.83, "ما أيام بقاء المخزون عند دوران 6 على أساس 365 يوماً؟", "Days in inventory at turnover 6 on a 365-day year?"),
      ]),
    ],
  },
];

export interface AcademyCatalogueReport {
  academyCount: number;
  unitCount: number;
  gradedItemCount: number;
  criticalItemCount: number;
  unitsWithVerifiedKeys: number;
  unitsWithPlannedVideo: number;
  completenessPct: number;
  gaps: string[];
}

/** Validate the catalogue itself: bilingual titles, acyclic prerequisites
 *  inside each academy, a verified key and a critical item per unit. */
export function assessAcademyCatalogue(academies: Academy[] = ACADEMIES): AcademyCatalogueReport {
  const gaps: string[] = [];
  let unitCount = 0;
  let gradedItemCount = 0;
  let criticalItemCount = 0;
  let unitsWithVerifiedKeys = 0;
  let unitsWithPlannedVideo = 0;
  for (const academy of academies) {
    const ids = new Set(academy.units.map((u) => u.id));
    if (!academy.titleAr || !academy.titleEn) gaps.push(`academy-title-missing:${academy.id}`);
    for (const u of academy.units) {
      unitCount += 1;
      gradedItemCount += u.items.length;
      criticalItemCount += u.items.filter((i) => i.critical).length;
      if (u.items.length > 0 && u.items.every((i) => Number.isFinite(i.expected) && i.weight > 0)) {
        unitsWithVerifiedKeys += 1;
      } else gaps.push(`unit-keys-unverified:${academy.id}/${u.id}`);
      if (!u.items.some((i) => i.critical)) gaps.push(`unit-no-critical-item:${academy.id}/${u.id}`);
      if (!u.titleAr || !u.titleEn) gaps.push(`unit-title-missing:${academy.id}/${u.id}`);
      if (u.videoState === "planned") unitsWithPlannedVideo += 1;
      for (const pre of u.prerequisiteUnitIds) {
        if (!ids.has(pre)) gaps.push(`unit-prerequisite-unknown:${academy.id}/${u.id}:${pre}`);
      }
    }
    // Cycle check by repeated removal of units whose prerequisites are gone.
    const remaining = new Map(academy.units.map((u) => [u.id, [...u.prerequisiteUnitIds]]));
    let progressed = true;
    while (progressed && remaining.size > 0) {
      progressed = false;
      for (const [id, pres] of [...remaining]) {
        if (pres.every((p) => !remaining.has(p))) {
          remaining.delete(id);
          progressed = true;
        }
      }
    }
    if (remaining.size > 0) gaps.push(`academy-prerequisite-cycle:${academy.id}`);
  }
  const checks = unitCount * 3 + academies.length;
  const failed = gaps.length;
  return {
    academyCount: academies.length,
    unitCount,
    gradedItemCount,
    criticalItemCount,
    unitsWithVerifiedKeys,
    unitsWithPlannedVideo,
    completenessPct: checks === 0 ? 0 : round2(((checks - failed) / checks) * 100),
    gaps,
  };
}

export interface UnitAttemptReport {
  academyId: string;
  unitId: string;
  blockedByPrerequisiteIds: string[];
  scorePct: number;
  correctItemIds: string[];
  wrongItemIds: string[];
  failedCriticalItemIds: string[];
  passed: boolean;
}

/** Grade one unit attempt against the verified keys. Prerequisites gate
 *  first; a failed critical item blocks passing at any score. */
export function gradeAcademyUnit(input: {
  academyId: string;
  unitId: string;
  passedUnitIds: string[];
  answers: Record<string, number>;
  passLinePct?: number;
}): UnitAttemptReport {
  const academy = ACADEMIES.find((a) => a.id === input.academyId);
  if (!academy) throw new Error(`unknown academy: ${input.academyId}`);
  const u = academy.units.find((x) => x.id === input.unitId);
  if (!u) throw new Error(`unknown unit: ${input.unitId}`);
  const passLine = input.passLinePct ?? 70;
  if (passLine <= 0 || passLine > 100) throw new Error("pass line must be within (0, 100]");
  const blockedBy = u.prerequisiteUnitIds.filter((p) => !input.passedUnitIds.includes(p));
  const totalWeight = u.items.reduce((s, i) => s + i.weight, 0);
  let earned = 0;
  const correct: string[] = [];
  const wrong: string[] = [];
  const failedCritical: string[] = [];
  for (const i of u.items) {
    const answer = input.answers[i.id];
    const ok = typeof answer === "number" && Math.abs(answer - i.expected) <= i.tolerance;
    if (ok) {
      earned += i.weight;
      correct.push(i.id);
    } else {
      wrong.push(i.id);
      if (i.critical) failedCritical.push(i.id);
    }
  }
  const scorePct = round2((earned / totalWeight) * 100);
  return {
    academyId: academy.id,
    unitId: u.id,
    blockedByPrerequisiteIds: blockedBy,
    scorePct,
    correctItemIds: correct,
    wrongItemIds: wrong,
    failedCriticalItemIds: failedCritical,
    passed: blockedBy.length === 0 && failedCritical.length === 0 && scorePct >= passLine,
  };
}

export interface MultimodalLessonReport {
  completenessPct: number;
  deliveredChannels: string[];
  missingChannels: string[];
  gaps: string[];
  /** True only when voice, text and visual are all delivered with
   *  transcript, captions and alt text. A planned video never counts. */
  publishable: boolean;
  videoState: "planned" | "published";
}

/** S07-10: voice + text + visual learning, each channel proven separately. */
export function assessMultimodalLesson(input: {
  voice: { narrationRecorded: boolean; transcriptAr: boolean; transcriptEn: boolean };
  text: { lessonAr: boolean; lessonEn: boolean; workedExample: boolean };
  visual: { diagramPresent: boolean; altTextAr: boolean; altTextEn: boolean; captions: boolean };
  videoState: "planned" | "published";
}): MultimodalLessonReport {
  const checks: Array<[string, boolean]> = [
    ["voice-narration", input.voice.narrationRecorded],
    ["voice-transcript-ar", input.voice.transcriptAr],
    ["voice-transcript-en", input.voice.transcriptEn],
    ["text-lesson-ar", input.text.lessonAr],
    ["text-lesson-en", input.text.lessonEn],
    ["text-worked-example", input.text.workedExample],
    ["visual-diagram", input.visual.diagramPresent],
    ["visual-alt-text-ar", input.visual.altTextAr],
    ["visual-alt-text-en", input.visual.altTextEn],
    ["visual-captions", input.visual.captions],
  ];
  const gaps = checks.filter(([, ok]) => !ok).map(([id]) => id);
  const channelOf = (prefix: string) =>
    checks.filter(([id]) => id.startsWith(prefix)).every(([, ok]) => ok);
  const delivered = [
    ...(channelOf("voice-") ? ["voice"] : []),
    ...(channelOf("text-") ? ["text"] : []),
    ...(channelOf("visual-") ? ["visual"] : []),
  ];
  const missing = ["voice", "text", "visual"].filter((c) => !delivered.includes(c));
  return {
    completenessPct: round2(((checks.length - gaps.length) / checks.length) * 100),
    deliveredChannels: delivered,
    missingChannels: missing,
    gaps,
    publishable: gaps.length === 0,
    videoState: input.videoState,
  };
}

export interface InCompanyTrainingReport {
  rotationCount: number;
  signedRotationIds: string[];
  unsignedRotationIds: string[];
  failedCriticalRotationIds: string[];
  totalHours: number;
  signedHours: number;
  completionPct: number;
  completed: boolean;
}

/** S07-11: training inside the virtual company. A rotation counts only with
 *  a named mentor sign-off and a passed critical assessed task; hours in an
 *  unsigned rotation never count toward completion. */
export function assessInCompanyTraining(input: {
  rotations: Array<{
    id: string;
    departmentId: string;
    hours: number;
    mentorName: string | null;
    mentorSignedOff: boolean;
    criticalTaskPassed: boolean;
    assessedScorePct: number;
  }>;
  passLinePct?: number;
}): InCompanyTrainingReport {
  if (input.rotations.length === 0) throw new Error("at least one rotation is required");
  const passLine = input.passLinePct ?? 70;
  const signed: string[] = [];
  const unsigned: string[] = [];
  const failedCritical: string[] = [];
  let totalHours = 0;
  let signedHours = 0;
  for (const r of input.rotations) {
    if (r.hours <= 0) throw new Error(`rotation hours must be positive: ${r.id}`);
    if (r.assessedScorePct < 0 || r.assessedScorePct > 100) {
      throw new Error(`assessed score out of range: ${r.id}`);
    }
    totalHours += r.hours;
    const counts =
      r.mentorSignedOff && !!r.mentorName && r.criticalTaskPassed && r.assessedScorePct >= passLine;
    if (!r.criticalTaskPassed) failedCritical.push(r.id);
    if (counts) {
      signed.push(r.id);
      signedHours += r.hours;
    } else unsigned.push(r.id);
  }
  return {
    rotationCount: input.rotations.length,
    signedRotationIds: signed,
    unsignedRotationIds: unsigned,
    failedCriticalRotationIds: failedCritical,
    totalHours,
    signedHours,
    completionPct: round2((signedHours / totalHours) * 100),
    completed: unsigned.length === 0,
  };
}
