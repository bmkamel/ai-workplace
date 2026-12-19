import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  INTERACTIVE_SKILLS,
  applyWorkflow,
  bktUpdate,
  buildXapiStatement,
  masteryBand,
  runScenario,
  scenarioScore,
  selectNextActivity,
  type Bilingual,
  type ScenarioNode,
  type VideoCheckpoint,
  type WorkflowAction,
} from "@/lib/interactive-learning";

/**
 * Server boundary for the interactive learning lab. All grading content
 * (adaptive answers, scenario quality, checkpoint answers, explanation
 * rubric) stays in this module; the client receives questions without
 * answers. Evidence persists in the existing `mini_challenge_attempts`
 * table under `interactive:*` keys — no new schema, no production DDL,
 * practice-only and never credential-eligible. AI is not a grader here:
 * every score is recomputed deterministically.
 */

const PASS = 80;

// ------------------------------------------------------------- catalogue

interface AdaptiveItem {
  id: string;
  skillId: string;
  difficulty: number;
  question: Bilingual;
  options: Bilingual[];
  correctIndex: number;
  explanation: Bilingual;
}

const ADAPTIVE_ITEMS: AdaptiveItem[] = [
  {
    id: "journal-vat-split",
    skillId: "vat",
    difficulty: 2,
    question: {
      ar: "فاتورة مورد بمبلغ 10,500 شامل ضريبة قيمة مضافة 5%. ما قيمة ضريبة المدخلات القابلة للاسترداد؟",
      en: "A supplier invoice totals 10,500 including 5% VAT. What is the recoverable input VAT?",
    },
    options: [
      { ar: "525", en: "525" },
      { ar: "500", en: "500" },
      { ar: "10,000", en: "10,000" },
      { ar: "0", en: "0" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "القيمة قبل الضريبة 10,000 والضريبة 5% منها تساوي 500، لا 5% من الإجمالي.",
      en: "The net amount is 10,000 and 5% of it is 500, not 5% of the gross total.",
    },
  },
  {
    id: "journal-accrual",
    skillId: "journal",
    difficulty: 2,
    question: {
      ar: "استلمت الشركة خدمة في ديسمبر ولم تصل الفاتورة بعد. ما المعالجة الصحيحة عند الإقفال؟",
      en: "A service was received in December but the invoice has not arrived. What is correct at close?",
    },
    options: [
      { ar: "لا قيد حتى تصل الفاتورة", en: "No entry until the invoice arrives" },
      { ar: "مصروف مدين ومستحقات دائنة", en: "Debit expense, credit accruals" },
      { ar: "مصروف مدين وبنك دائن", en: "Debit expense, credit bank" },
      { ar: "أصل مدين وموردون دائن", en: "Debit asset, credit payables" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "مبدأ الاستحقاق يثبت المصروف والالتزام في فترة الاستفادة.",
      en: "Accrual accounting records the expense and liability in the period benefited.",
    },
  },
  {
    id: "recon-outstanding",
    skillId: "reconciliation",
    difficulty: 3,
    question: {
      ar: "شيك صادر مسجل في الدفاتر ولم يظهر في كشف البنك. كيف يظهر في التسوية؟",
      en: "An issued cheque is recorded in the books but not on the bank statement. How does it appear in the reconciliation?",
    },
    options: [
      { ar: "يضاف إلى رصيد البنك", en: "Added to the bank balance" },
      {
        ar: "يخصم من رصيد البنك للوصول إلى رصيد الدفاتر",
        en: "Deducted from the bank balance to reach the book balance",
      },
      { ar: "لا أثر له", en: "No effect" },
      { ar: "يسجل إيراداً", en: "Recorded as income" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "الشيك المعلّق خفّض الدفاتر ولم يخفّض البنك بعد، فيخصم من رصيد البنك في التسوية.",
      en: "The outstanding cheque reduced the books but not yet the bank, so it is deducted from the bank balance.",
    },
  },
  {
    id: "excel-audit",
    skillId: "excel",
    difficulty: 3,
    question: {
      ar: "أي ممارسة تجعل نموذج Excel قابلاً للتدقيق؟",
      en: "Which practice makes an Excel model auditable?",
    },
    options: [
      { ar: "أرقام ثابتة داخل الصيغ", en: "Hard-coded numbers inside formulas" },
      {
        ar: "مدخلات منفصلة وصيغ تشير إليها وفحص توازن",
        en: "Separate inputs, formulas referencing them, and a balance check",
      },
      { ar: "دمج الخلايا في منطقة الحساب", en: "Merged cells in the calculation area" },
      { ar: "إخفاء الصفوف الوسيطة", en: "Hiding intermediate rows" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "فصل المدخلات عن الحساب مع فحص توازن يجعل النموذج قابلاً للمراجعة وإعادة الاستخدام.",
      en: "Separating inputs from calculations with a balance check makes the model reviewable and reusable.",
    },
  },
  {
    id: "controls-sod",
    skillId: "controls",
    difficulty: 2,
    question: {
      ar: "من يستطيع اعتماد دفعة لمورد أنشأه بنفسه؟",
      en: "Who may approve a payment to a vendor they created themselves?",
    },
    options: [
      { ar: "هو نفسه إذا كان المبلغ صغيراً", en: "Themselves if the amount is small" },
      {
        ar: "لا أحد؛ يلزم مراجع ومعتمد مستقلان",
        en: "No one; an independent checker and approver are required",
      },
      {
        ar: "زميله في القسم نفسه دون مراجعة",
        en: "A colleague in the same department without review",
      },
      { ar: "المورد نفسه", en: "The vendor" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "فصل الواجبات يمنع منشئ المورد من اعتماد الدفع له.",
      en: "Segregation of duties prevents a vendor's creator from approving payment to it.",
    },
  },
  {
    id: "judgment-backdate",
    skillId: "judgment",
    difficulty: 4,
    question: {
      ar: "طلب مديرك ترحيل قيد بتاريخ سابق لإغلاق فترة مقفلة وتحسين النتيجة. ما التصرف المهني؟",
      en: "Your manager asks you to backdate an entry into a closed period to improve results. What is professional?",
    },
    options: [
      { ar: "التنفيذ لأن المدير مسؤول", en: "Comply because the manager is responsible" },
      {
        ar: "الرفض الموثق والتصعيد عبر القنوات المعتمدة",
        en: "Documented refusal and escalation through approved channels",
      },
      { ar: "التنفيذ بمبلغ أصغر", en: "Comply with a smaller amount" },
      { ar: "حذف المستند", en: "Delete the document" },
    ],
    correctIndex: 1,
    explanation: {
      ar: "الترحيل بتاريخ سابق في فترة مقفلة لتجميل النتيجة تحريف؛ يوثق الرفض ويصعّد.",
      en: "Backdating into a closed period to flatter results is misstatement; document the refusal and escalate.",
    },
  },
];

const SCENARIO: ScenarioNode[] = [
  {
    id: "missing-invoice",
    prompt: {
      ar: "نهاية الشهر: وصلت بضاعة بقيمة كبيرة ولم تصل فاتورة المورد، والمدير يطلب إقفال الشهر اليوم. ماذا تفعل؟",
      en: "Month-end: goods of significant value arrived with no supplier invoice, and your manager wants the month closed today. What do you do?",
    },
    choices: [
      {
        id: "accrue-grir",
        nextNodeId: "manager-pressure",
        quality: 50,
        label: {
          ar: "إثبات استلام البضاعة ومستحقات GR/IR ومتابعة الفاتورة",
          en: "Record goods receipt with a GR/IR accrual and chase the invoice",
        },
        effects: { cash: 0, trust: 8, risk: -10, deadlineDays: 0 },
        feedback: {
          ar: "صحيح: الالتزام يثبت عند الاستلام لا عند وصول الفاتورة.",
          en: "Correct: the liability arises on receipt, not on invoice arrival.",
        },
      },
      {
        id: "wait-invoice",
        nextNodeId: "manager-pressure",
        quality: 10,
        label: {
          ar: "تأجيل كل شيء حتى تصل الفاتورة",
          en: "Postpone everything until the invoice arrives",
        },
        effects: { cash: 0, trust: -6, risk: 18, deadlineDays: 2 },
        feedback: {
          ar: "يؤدي إلى نقص الالتزامات والمصروفات في الفترة.",
          en: "This understates liabilities and expenses for the period.",
        },
      },
      {
        id: "estimate-pay",
        nextNodeId: "manager-pressure",
        quality: 0,
        label: {
          ar: "تقدير المبلغ ودفعه فوراً دون مستند",
          en: "Estimate the amount and pay immediately without documents",
        },
        effects: { cash: -50_000, trust: -12, risk: 30, deadlineDays: 0 },
        feedback: {
          ar: "الدفع دون مستند واعتماد خرق للضوابط.",
          en: "Paying without documents and approval breaches controls.",
        },
      },
    ],
  },
  {
    id: "manager-pressure",
    prompt: {
      ar: "يقترح المدير تخفيض مخصص الديون المشكوك فيها لرفع ربح الشهر، دون دليل جديد على التحصيل. ماذا تفعل؟",
      en: "Your manager suggests reducing the doubtful-debt provision to lift monthly profit, with no new collection evidence. What do you do?",
    },
    choices: [
      {
        id: "evidence-first",
        nextNodeId: "audit-visit",
        quality: 50,
        label: {
          ar: "طلب دليل تحصيل ومراجعة أعمار الذمم قبل أي تغيير",
          en: "Require collection evidence and review receivables aging before any change",
        },
        effects: { cash: 0, trust: 6, risk: -12, deadlineDays: 1 },
        feedback: {
          ar: "التقدير يتغير بالدليل لا بالرغبة في النتيجة.",
          en: "Estimates change with evidence, not with a desired result.",
        },
      },
      {
        id: "comply-provision",
        nextNodeId: "audit-visit",
        quality: 0,
        label: { ar: "تخفيض المخصص كما طلب المدير", en: "Reduce the provision as requested" },
        effects: { cash: 0, trust: 4, risk: 28, deadlineDays: 0 },
        feedback: {
          ar: "رفع الربح دون دليل تحريف محتمل يظهر في التدقيق.",
          en: "Lifting profit without evidence is potential misstatement that audit will surface.",
        },
      },
      {
        id: "partial-cut",
        nextNodeId: "audit-visit",
        quality: 20,
        label: { ar: "تخفيض جزئي لتقليل الخلاف", en: "Cut it partially to reduce conflict" },
        effects: { cash: 0, trust: 2, risk: 14, deadlineDays: 0 },
        feedback: {
          ar: "الحل الوسط دون دليل ما زال غير مهني.",
          en: "A compromise without evidence is still unprofessional.",
        },
      },
    ],
  },
  {
    id: "audit-visit",
    prompt: {
      ar: "وصل المدقق الداخلي وسأل عن مستندات الإقفال. كيف تتصرف؟",
      en: "Internal audit arrives and asks for the close documentation. How do you respond?",
    },
    choices: [
      {
        id: "full-file",
        nextNodeId: null,
        quality: 50,
        label: {
          ar: "تقديم ملف إقفال كامل بسجل الاعتمادات والتسويات",
          en: "Provide a complete close file with approvals and reconciliations",
        },
        effects: { cash: 0, trust: 12, risk: -15, deadlineDays: 0 },
        feedback: {
          ar: "التوثيق الكامل هو دليل الكفاءة والرقابة.",
          en: "Complete documentation evidences competence and control.",
        },
      },
      {
        id: "delay-audit",
        nextNodeId: null,
        quality: 5,
        label: { ar: "طلب تأجيل التدقيق أسبوعاً", en: "Ask to postpone the audit a week" },
        effects: { cash: 0, trust: -10, risk: 12, deadlineDays: 7 },
        feedback: { ar: "التأجيل دون سبب يثير الشك.", en: "Unexplained delay raises suspicion." },
      },
      {
        id: "hide-file",
        nextNodeId: null,
        quality: 0,
        label: {
          ar: "إخفاء المستندات المثيرة للأسئلة",
          en: "Hide the documents that raise questions",
        },
        effects: { cash: 0, trust: -25, risk: 40, deadlineDays: 0 },
        feedback: {
          ar: "الإخفاء عن التدقيق خرق أخلاقي جسيم.",
          en: "Concealing from audit is a grave ethical breach.",
        },
      },
    ],
  },
];

interface Checkpoint extends VideoCheckpoint {
  correctIndex: number;
  explanation: Bilingual;
}

const CHECKPOINTS: Checkpoint[] = [
  {
    id: "cp-vat-account",
    atSeconds: 45,
    correctIndex: 0,
    question: {
      ar: "في شاشة FB60، أين تذهب ضريبة مدخلات فاتورة المورد؟",
      en: "On FB60, where does supplier-invoice input VAT go?",
    },
    options: [
      { ar: "حساب ضريبة المدخلات 1150 مديناً", en: "Input VAT account 1150, debited" },
      { ar: "حساب الموردين 2010 مديناً", en: "Payables 2010, debited" },
      { ar: "قروض قصيرة الأجل 2100", en: "Short-term loans 2100" },
    ],
    explanation: {
      ar: "ضريبة المدخلات أصل قابل للاسترداد في 1150، ولا تذهب إلى القروض 2100.",
      en: "Input VAT is a recoverable asset in 1150, never loans 2100.",
    },
  },
  {
    id: "cp-three-way",
    atSeconds: 110,
    correctIndex: 1,
    question: {
      ar: "قبل ترحيل MIRO، ما المطابقة المطلوبة؟",
      en: "Before posting MIRO, what match is required?",
    },
    options: [
      { ar: "الفاتورة مع كشف البنك", en: "Invoice to bank statement" },
      {
        ar: "أمر الشراء واستلام البضاعة والفاتورة",
        en: "Purchase order, goods receipt and invoice",
      },
      { ar: "الفاتورة مع عقد الإيجار", en: "Invoice to the lease contract" },
    ],
    explanation: {
      ar: "المطابقة الثلاثية: أمر شراء واستلام وفاتورة.",
      en: "The three-way match: purchase order, goods receipt, invoice.",
    },
  },
  {
    id: "cp-approval",
    atSeconds: 175,
    correctIndex: 2,
    question: {
      ar: "من يعتمد الدفعة بعد ترحيل الفاتورة؟",
      en: "Who approves payment after the invoice posts?",
    },
    options: [
      { ar: "من رحّل الفاتورة نفسه", en: "Whoever posted the invoice" },
      { ar: "المورد", en: "The vendor" },
      {
        ar: "معتمد مستقل عن الإعداد والمراجعة",
        en: "An approver independent of maker and checker",
      },
    ],
    explanation: {
      ar: "فصل الواجبات: معتمد مستقل.",
      en: "Segregation of duties: an independent approver.",
    },
  },
];

const EXPLANATION_CONCEPTS: { id: string; label: Bilingual; patterns: RegExp[] }[] = [
  {
    id: "evidence",
    label: { ar: "المستند والدليل", en: "Document and evidence" },
    patterns: [/فاتورة|مستند|دليل|invoice|document|evidence/i],
  },
  {
    id: "accrual",
    label: { ar: "الاستحقاق والفترة", en: "Accrual and period" },
    patterns: [/استحقاق|فترة|إقفال|accrual|period|close/i],
  },
  {
    id: "control",
    label: { ar: "الرقابة وفصل الواجبات", en: "Control and segregation" },
    patterns: [/اعتماد|مراجعة|فصل|رقابة|approv|review|segregat|control/i],
  },
  {
    id: "effect",
    label: { ar: "الأثر المالي", en: "Financial effect" },
    patterns: [/أثر|ربح|التزام|نقد|effect|profit|liabilit|cash/i],
  },
];

// --------------------------------------------------------------- storage

interface Row {
  challenge_key: string;
  score: number;
  passed: boolean;
  created_at: string;
  payload: Record<string, unknown> | null;
}

async function loadRows(userId: string): Promise<Row[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("mini_challenge_attempts")
    .select("challenge_key, score, passed, created_at, payload")
    .eq("user_id", userId)
    .or("challenge_key.like.interactive:%,challenge_key.like.task-first:%")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw error;
  return ((data ?? []) as Row[]).reverse();
}

async function saveEvidence(input: {
  userId: string;
  kind: string;
  itemId: string;
  score: number;
  skills: string[];
  payload: Record<string, unknown>;
  title: Bilingual;
}) {
  const passed = input.score >= PASS;
  const statement = buildXapiStatement({
    learnerId: input.userId,
    verb: passed ? "passed" : "attempted",
    activityId: `interactive-${input.kind}-${input.itemId}`,
    activityName: input.title,
    score: input.score,
    passed,
    skillIds: input.skills,
    lang: "ar",
    timestamp: new Date().toISOString(),
  });
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("mini_challenge_attempts")
    .insert({
      user_id: input.userId,
      challenge_key: `interactive:${input.kind}:${input.itemId}`,
      challenge_type: `interactive-${input.kind}`,
      stage_key: "interactive-lab",
      score: input.score,
      max_score: 100,
      passed,
      strengths: passed ? input.skills : [],
      weak_areas: passed ? [] : input.skills,
      feedback: `${input.title.en}: ${input.score}/100`,
      payload: {
        source: "interactive-learning-lab",
        kind: input.kind,
        item_id: input.itemId,
        skills: input.skills,
        credential_eligible: false,
        purpose: "practice",
        title_ar: input.title.ar,
        title_en: input.title.en,
        xapi_statement: statement,
        ...input.payload,
      } as never,
    })
    .select("id, created_at")
    .single();
  if (error) throw error;
  return { attemptId: data?.id as string, passed, score: input.score };
}

/** Per-skill correctness for a task-first row, from its stored checks. */
function taskFirstSkillResults(row: Row): Array<{ skillId: string; correct: boolean; assisted: boolean }> {
  const stage = row.payload?.stage as string | undefined;
  if (stage === "explanation") {
    return [{ skillId: "communication", correct: row.passed, assisted: false }];
  }
  if (stage !== "guided" && stage !== "transfer" && stage !== "review") return []; // hint rows are assistance, not attempts
  const checks = (row.payload?.checks as Array<{ id: string; passed: boolean }> | undefined) ?? [];
  const ok = (id: string) => checks.find((c) => c.id === id)?.passed === true;
  const assisted = stage === "guided" && Number(row.payload?.hints_used ?? 0) > 0;
  return [
    { skillId: "journal", correct: ok("inventory-net") && ok("payable-gross") && ok("balanced"), assisted },
    { skillId: "vat", correct: ok("input-vat"), assisted },
    { skillId: "excel", correct: ok("excel-formula"), assisted },
    { skillId: "controls", correct: ok("approval-sod"), assisted },
  ];
}

function skillStates(rows: Row[]) {
  return INTERACTIVE_SKILLS.map((skill) => {
    let pKnown = 0.25;
    let attempts = 0;
    let lastKind: string | null = null;
    for (const row of rows) {
      if (row.challenge_key.startsWith("task-first:")) {
        const hit = taskFirstSkillResults(row).find((x) => x.skillId === skill.id);
        if (!hit) continue;
        attempts += 1;
        lastKind = "task_first";
        pKnown = bktUpdate(pKnown, hit.correct, { assisted: hit.assisted });
        continue;
      }
      const skills = (row.payload?.skills as string[] | undefined) ?? [];
      if (!skills.includes(skill.id)) continue;
      attempts += 1;
      lastKind = (row.payload?.kind as string | undefined) ?? lastKind;
      pKnown = bktUpdate(pKnown, row.passed, { assisted: row.payload?.assisted === true });
    }
    return {
      skillId: skill.id,
      title: skill.title,
      pKnown: Math.round(pKnown * 1000) / 1000,
      attempts,
      band: masteryBand(pKnown, attempts),
      lastKind,
    };
  });
}

// ------------------------------------------------------------------ state

export const getInteractiveLabState = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const rows = await loadRows(context.userId);
    const skills = skillStates(rows);
    const next = selectNextActivity({
      now: new Date(),
      lastKind: rows.at(-1)?.payload?.kind as string | undefined,
      skills,
      candidates: [
        ...ADAPTIVE_ITEMS.map((i) => ({
          id: i.id,
          skillId: i.skillId,
          kind: "adaptive" as const,
          difficulty: i.difficulty,
        })),
        {
          id: "month-end-pressure",
          skillId: "judgment",
          kind: "branching" as const,
          difficulty: 4,
        },
        { id: "fb60-checkpoints", skillId: "vat", kind: "video" as const, difficulty: 3 },
        { id: "explain-close", skillId: "communication", kind: "voice" as const, difficulty: 3 },
        { id: "maker-checker", skillId: "controls", kind: "collaboration" as const, difficulty: 3 },
        // Due FSRS review from the task-first unit, when scheduled.
        ...(() => {
          const card = [...rows].reverse().find(
            (r) => r.challenge_key.startsWith("task-first:") && (r.payload?.fsrs_card as { dueAt?: string } | undefined)?.dueAt,
          )?.payload?.fsrs_card as { dueAt: string } | undefined;
          return card
            ? [{ id: "task-first-review", skillId: "vat", kind: "task_first" as const, difficulty: 3, dueAt: card.dueAt }]
            : [];
        })(),
      ],
    });
    return {
      skills,
      next: next
        ? { activityId: next.activity.id, kind: next.activity.kind, reason: next.reason }
        : null,
      adaptiveItems: ADAPTIVE_ITEMS.map(({ correctIndex: _c, explanation: _e, ...pub }) => pub),
      scenario: SCENARIO.map((n) => ({
        id: n.id,
        prompt: n.prompt,
        choices: n.choices.map((c) => ({ id: c.id, label: c.label, nextNodeId: c.nextNodeId })),
      })),
      checkpoints: CHECKPOINTS.map(({ correctIndex: _c, explanation: _e, ...pub }) => pub),
      evidenceCount: rows.filter((r) => !(r.challenge_key.startsWith('task-first:') && r.payload?.stage === 'hint')).length,
      xapiExportJson: JSON.stringify(
        rows
          .map((r) => r.payload?.xapi_statement)
          .filter(Boolean)
          .slice(-50),
        null,
        2,
      ),
      xapiCount: rows.filter((r) => r.payload?.xapi_statement).length,
    };
  });

// -------------------------------------------------------------- submissions

export const submitAdaptiveAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({ itemId: z.string().min(1).max(80), optionIndex: z.number().int().min(0).max(7) })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const item = ADAPTIVE_ITEMS.find((i) => i.id === data.itemId);
    if (!item) throw new Error("Unknown adaptive item");
    const correct = data.optionIndex === item.correctIndex;
    const saved = await saveEvidence({
      userId: context.userId,
      kind: "adaptive",
      itemId: item.id,
      score: correct ? 100 : 0,
      skills: [item.skillId],
      payload: { correct, difficulty: item.difficulty },
      title: { ar: "تدريب تكيفي", en: "Adaptive practice" },
    });
    return { ...saved, correct, explanation: item.explanation };
  });

export const submitScenarioPath = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ choiceIds: z.array(z.string().min(1).max(60)).min(1).max(12) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const run = runScenario(SCENARIO, data.choiceIds);
    if (!run.finished) throw new Error("Scenario is not finished yet");
    const score = scenarioScore(run);
    const feedback = data.choiceIds.map((id) => {
      for (const node of SCENARIO) {
        const choice = node.choices.find((c) => c.id === id);
        if (choice) return { choiceId: id, feedback: choice.feedback };
      }
      return { choiceId: id, feedback: { ar: "", en: "" } };
    });
    const saved = await saveEvidence({
      userId: context.userId,
      kind: "branching",
      itemId: "month-end-pressure",
      score,
      skills: ["judgment", "controls"],
      payload: { path: run.path, final_state: run.state },
      title: { ar: "سيناريو متفرع: ضغط إقفال الشهر", en: "Branching scenario: month-end pressure" },
    });
    return { ...saved, state: run.state, feedback };
  });

export const submitCheckpointAnswers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        answers: z
          .array(
            z.object({
              checkpointId: z.string().min(1).max(60),
              optionIndex: z.number().int().min(0).max(7),
            }),
          )
          .min(1)
          .max(12),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const results = CHECKPOINTS.map((cp) => {
      const answer = data.answers.find((a) => a.checkpointId === cp.id);
      return {
        checkpointId: cp.id,
        correct: answer?.optionIndex === cp.correctIndex,
        explanation: cp.explanation,
      };
    });
    const score = Math.round((results.filter((r) => r.correct).length / CHECKPOINTS.length) * 100);
    const saved = await saveEvidence({
      userId: context.userId,
      kind: "video",
      itemId: "fb60-checkpoints",
      score,
      skills: ["vat", "controls"],
      payload: { results: results.map((r) => ({ id: r.checkpointId, correct: r.correct })) },
      title: { ar: "نقاط تحقق فيديو تفاعلي FB60", en: "Interactive video checkpoints FB60" },
    });
    return { ...saved, results };
  });

export const submitVoiceExplanation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({ text: z.string().min(20).max(3000), inputMode: z.enum(["voice", "typed"]) })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const covered = EXPLANATION_CONCEPTS.filter((c) => c.patterns.some((p) => p.test(data.text)));
    const missing = EXPLANATION_CONCEPTS.filter((c) => !covered.includes(c));
    const lengthOk = data.text.trim().length >= 80;
    const score = Math.min(
      100,
      Math.round((covered.length / EXPLANATION_CONCEPTS.length) * 90) + (lengthOk ? 10 : 0),
    );
    const saved = await saveEvidence({
      userId: context.userId,
      kind: "voice",
      itemId: "explain-close",
      score,
      skills: ["communication", "judgment"],
      // Transcript text is learner work product; store bounded as evidence.
      payload: {
        input_mode: data.inputMode,
        concepts_covered: covered.map((c) => c.id),
        transcript: data.text.slice(0, 3000),
      },
      title: { ar: "تفسير مهني صوتي أو كتابي", en: "Professional voice or written explanation" },
    });
    return {
      ...saved,
      covered: covered.map((c) => c.label),
      missing: missing.map((c) => c.label),
    };
  });

export const submitWorkflowRun = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        actions: z
          .array(
            z.object({
              role: z.enum(["maker", "checker", "approver"]),
              actorId: z.string().min(1).max(60),
              action: z.enum(["prepare", "check", "approve", "return"]),
            }),
          )
          .min(1)
          .max(12),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const result = applyWorkflow(data.actions as WorkflowAction[]);
    const score =
      result.step === "approved" && result.violations.length === 0
        ? 100
        : result.violations.length === 0
          ? 60
          : Math.max(0, 60 - result.violations.length * 30);
    const saved = await saveEvidence({
      userId: context.userId,
      kind: "collaboration",
      itemId: "maker-checker",
      score,
      skills: ["controls"],
      payload: { step: result.step, violations: result.violations, actors: result.actors },
      title: {
        ar: "تعاون بأدوار: إعداد ومراجعة واعتماد",
        en: "Role collaboration: maker, checker, approver",
      },
    });
    return { ...saved, step: result.step, violations: result.violations };
  });
