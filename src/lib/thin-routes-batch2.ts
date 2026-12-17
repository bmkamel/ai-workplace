/**
 * Thin-route deepening (batch 2): pure logic behind /workforce,
 * /marketplace/new, /for-organizations and /simulation. No schema
 * change — every function works on rows the existing tables already
 * hold (ai_workforce, workforce_chats, work_tasks,
 * marketplace_listings, contact_submissions via submitContact).
 */
export type Bilingual = { ar: string; en: string };

/* ---------------- Workforce: per-member interaction summary -------- */

export type WorkforceChatRow = {
  role_code: string;
  messages: unknown;
  updated_at: string;
};

export type WorkforcePresence = "recent" | "stale" | "none";

export type WorkforceMemberSummary = {
  roleCode: string;
  messageCount: number;
  userMessageCount: number;
  lastAt: string | null;
  presence: WorkforcePresence;
};

const RECENT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

function chatMessages(raw: unknown): Array<{ role?: string }> {
  return Array.isArray(raw) ? (raw as Array<{ role?: string }>) : [];
}

/** Summarise the signed-in learner's own chat history per executive. */
export function workforceSummary(
  roleCodes: string[],
  chats: WorkforceChatRow[],
  nowIso: string,
): WorkforceMemberSummary[] {
  const now = Date.parse(nowIso);
  const byRole = new Map<string, WorkforceChatRow[]>();
  for (const chat of chats) {
    const key = chat.role_code.toUpperCase();
    byRole.set(key, [...(byRole.get(key) ?? []), chat]);
  }
  return roleCodes.map((roleCode) => {
    const rows = byRole.get(roleCode.toUpperCase()) ?? [];
    let messageCount = 0;
    let userMessageCount = 0;
    let lastAt: string | null = null;
    for (const row of rows) {
      const msgs = chatMessages(row.messages);
      messageCount += msgs.length;
      userMessageCount += msgs.filter((m) => m.role === "user").length;
      if (!lastAt || Date.parse(row.updated_at) > Date.parse(lastAt)) {
        lastAt = row.updated_at;
      }
    }
    const lastMs = lastAt ? Date.parse(lastAt) : NaN;
    const presence: WorkforcePresence =
      messageCount === 0 || !Number.isFinite(lastMs)
        ? "none"
        : Number.isFinite(now) && now - lastMs <= RECENT_WINDOW_MS
          ? "recent"
          : "stale";
    return { roleCode, messageCount, userMessageCount, lastAt, presence };
  });
}

export type WorkforceFilter = "all" | "contacted" | "not-contacted";

export function filterWorkforceMembers<
  T extends { role_code: string; display_name: string; title_ar: string; title_en: string },
>(
  members: T[],
  summaries: WorkforceMemberSummary[],
  query: string,
  filter: WorkforceFilter,
): T[] {
  const q = query.trim().toLowerCase();
  const presence = new Map(summaries.map((s) => [s.roleCode.toUpperCase(), s.presence]));
  return members.filter((m) => {
    const p = presence.get(m.role_code.toUpperCase()) ?? "none";
    if (filter === "contacted" && p === "none") return false;
    if (filter === "not-contacted" && p !== "none") return false;
    if (!q) return true;
    return [m.role_code, m.display_name, m.title_ar, m.title_en]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });
}

/** Open = not completed; unknown statuses stay visible as open work. */
export function countOpenWorkTasks(statuses: string[]): number {
  return statuses.filter((s) => s.trim().toLowerCase() !== "completed").length;
}

/* ---------------- Marketplace: listing validation ------------------ */

export const MARKETPLACE_KINDS: Array<{ value: string; label: Bilingual }> = [
  { value: "curriculum", label: { ar: "منهج تدريبي", en: "Curriculum" } },
  { value: "virtual_company", label: { ar: "شركة افتراضية", en: "Virtual company" } },
  { value: "template", label: { ar: "قالب عمل", en: "Template" } },
  { value: "mentor_pack", label: { ar: "باقة إرشاد", en: "Mentor pack" } },
];

export const LISTING_LIMITS = {
  titleMin: 4,
  titleMax: 120,
  descriptionMin: 30,
  descriptionMax: 2000,
  priceMin: 0,
  priceMax: 100000,
} as const;

export type ListingInput = {
  title: string;
  description: string;
  kind: string;
  priceCredits: number;
  rightsConfirmed: boolean;
};

export type ListingError = { field: string; message: Bilingual };

export function validateListing(input: ListingInput): ListingError[] {
  const errors: ListingError[] = [];
  const title = input.title.trim();
  const description = input.description.trim();
  if (title.length < LISTING_LIMITS.titleMin || title.length > LISTING_LIMITS.titleMax) {
    errors.push({
      field: "title",
      message: {
        ar: `يجب أن يتراوح العنوان بين ${LISTING_LIMITS.titleMin} و${LISTING_LIMITS.titleMax} حرفاً.`,
        en: `Title must be ${LISTING_LIMITS.titleMin}-${LISTING_LIMITS.titleMax} characters.`,
      },
    });
  }
  if (
    description.length < LISTING_LIMITS.descriptionMin ||
    description.length > LISTING_LIMITS.descriptionMax
  ) {
    errors.push({
      field: "description",
      message: {
        ar: `يجب أن يتراوح الوصف بين ${LISTING_LIMITS.descriptionMin} و${LISTING_LIMITS.descriptionMax} حرفاً، مع بيان ما سيحصل عليه المتعلم.`,
        en: `Description must be ${LISTING_LIMITS.descriptionMin}-${LISTING_LIMITS.descriptionMax} characters and state what the learner receives.`,
      },
    });
  }
  if (!MARKETPLACE_KINDS.some((k) => k.value === input.kind)) {
    errors.push({
      field: "kind",
      message: { ar: "اختر نوعاً صحيحاً للعنصر.", en: "Choose a valid listing kind." },
    });
  }
  if (
    !Number.isInteger(input.priceCredits) ||
    input.priceCredits < LISTING_LIMITS.priceMin ||
    input.priceCredits > LISTING_LIMITS.priceMax
  ) {
    errors.push({
      field: "price",
      message: {
        ar: `يجب أن يكون السعر عدداً صحيحاً بين ${LISTING_LIMITS.priceMin} و${LISTING_LIMITS.priceMax} نقطة.`,
        en: `Price must be a whole number between ${LISTING_LIMITS.priceMin} and ${LISTING_LIMITS.priceMax} credits.`,
      },
    });
  }
  if (!input.rightsConfirmed) {
    errors.push({
      field: "rights",
      message: {
        ar: "يُرجى الإقرار بأن المحتوى من إعدادك أو أن لديك حق نشره.",
        en: "Please confirm the content is yours or you hold the right to publish it.",
      },
    });
  }
  return errors;
}

export function listingKindLabel(kind: string, ar: boolean): string {
  const found = MARKETPLACE_KINDS.find((k) => k.value === kind);
  return found ? (ar ? found.label.ar : found.label.en) : kind;
}

/* ---------------- Organizations: qualified trial request ----------- */

export type OrgTrialInput = {
  organization: string;
  contactName: string;
  email: string;
  orgType: string;
  seats: number;
  goal: string;
};

export const ORG_TYPES: Array<{ value: string; label: Bilingual }> = [
  { value: "company", label: { ar: "شركة", en: "Company" } },
  { value: "university", label: { ar: "جامعة أو معهد", en: "University / institute" } },
  { value: "training_center", label: { ar: "مركز تدريب", en: "Training centre" } },
  { value: "government", label: { ar: "جهة حكومية", en: "Government entity" } },
  { value: "other", label: { ar: "جهة أخرى", en: "Other" } },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateOrgTrial(input: OrgTrialInput): ListingError[] {
  const errors: ListingError[] = [];
  if (input.organization.trim().length < 2 || input.organization.trim().length > 200) {
    errors.push({ field: "organization", message: { ar: "يُرجى إدخال اسم الجهة.", en: "Enter the organization name." } });
  }
  if (input.contactName.trim().length < 2 || input.contactName.trim().length > 120) {
    errors.push({ field: "contactName", message: { ar: "يُرجى إدخال اسم مسؤول التواصل.", en: "Enter the contact person's name." } });
  }
  if (!EMAIL_RE.test(input.email.trim()) || input.email.trim().length > 255) {
    errors.push({ field: "email", message: { ar: "يُرجى إدخال بريد إلكتروني صحيح للعمل.", en: "Enter a valid work email." } });
  }
  if (!ORG_TYPES.some((t) => t.value === input.orgType)) {
    errors.push({ field: "orgType", message: { ar: "اختر نوع الجهة.", en: "Choose the organization type." } });
  }
  if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 100000) {
    errors.push({ field: "seats", message: { ar: "يُرجى إدخال عدد المقاعد المطلوبة (1 على الأقل).", en: "Enter the number of seats (at least 1)." } });
  }
  if (input.goal.trim().length < 10 || input.goal.trim().length > 1500) {
    errors.push({ field: "goal", message: { ar: "يُرجى وصف هدف التأهيل في 10 أحرف على الأقل.", en: "Describe the training goal in at least 10 characters." } });
  }
  return errors;
}

/** Message body persisted through the existing submitContact path. */
export function buildOrgTrialMessage(input: OrgTrialInput, ar: boolean): string {
  const type = ORG_TYPES.find((t) => t.value === input.orgType);
  const typeLabel = type ? (ar ? type.label.ar : type.label.en) : input.orgType;
  return ar
    ? [
        "طلب تجربة مؤسسية — BMK Career Simulation",
        `الجهة: ${input.organization.trim()} (${typeLabel})`,
        `عدد المقاعد المطلوبة: ${input.seats}`,
        `هدف التأهيل: ${input.goal.trim()}`,
      ].join("\n")
    : [
        "Institutional trial request — BMK Career Simulation",
        `Organization: ${input.organization.trim()} (${typeLabel})`,
        `Seats requested: ${input.seats}`,
        `Training goal: ${input.goal.trim()}`,
      ].join("\n");
}

/* ---------------- Simulation: catalogue + assessed mini-check ------ */

export type SimulatorEntry = {
  id: string;
  name: string;
  href: string;
  task: Bilingual;
};

/** The eight ERP training simulators, each with one assessed task. */
export const SIMULATOR_CATALOG: SimulatorEntry[] = [
  { id: "sap", name: "SAP S/4HANA", href: "/erp-sap", task: { ar: "رحّل فاتورة مورد عبر MIRO وتحقق من قيد الضريبة على المدخلات.", en: "Post a vendor invoice via MIRO and verify the input-tax line." } },
  { id: "oracle", name: "Oracle Fusion Financials", href: "/erp-oracle", task: { ar: "أنشئ فاتورة مستحقات وتحقق منها ثم رحّل محاسبتها.", en: "Create, validate and account a payables invoice." } },
  { id: "netsuite", name: "NetSuite", href: "/erp-netsuite", task: { ar: "سجّل فاتورة مورد مع البعد المحاسبي الصحيح.", en: "Record a vendor bill with the correct accounting dimension." } },
  { id: "odoo", name: "Odoo Accounting", href: "/erp-odoo", task: { ar: "أنشئ فاتورة عميل وأكّدها وراجع قيد الإيراد وضريبة المخرجات.", en: "Create and confirm a customer invoice; review revenue and output tax." } },
  { id: "dynamics", name: "Dynamics 365 Finance", href: "/erp-dynamics", task: { ar: "رحّل يومية عامة متوازنة مع مركز التكلفة.", en: "Post a balanced general journal with a cost centre." } },
  { id: "workday", name: "Workday Financials", href: "/erp-workday", task: { ar: "سجّل فاتورة مورد واربطها بوسم العمل المناسب.", en: "Record a supplier invoice with the right worktag." } },
  { id: "quickbooks", name: "QuickBooks Online", href: "/erp-qb", task: { ar: "أدخل فاتورة مورد وراجع أثرها في الحسابات الدائنة.", en: "Enter a vendor bill and review its accounts-payable effect." } },
  { id: "sage", name: "Sage Accounting", href: "/erp-sage", task: { ar: "سجّل عملية شراء آجلة وتحقق من ضريبة المدخلات.", en: "Record a credit purchase and verify input tax." } },
];

export const SIMULATION_CHECK = {
  question: {
    ar: "اشترت الشركة بضاعة بمبلغ 10,000 قبل الضريبة، وضريبة القيمة المضافة على المدخلات 1,500، وسُجّلت العملية بالأجل. ما القيد الصحيح؟",
    en: "The company bought goods for 10,000 before tax, input VAT is 1,500, on credit. What is the correct entry?",
  } satisfies Bilingual,
  options: [
    {
      id: "a",
      label: {
        ar: "من ح/ المخزون 11,500 إلى ح/ الموردين 11,500",
        en: "Dr Inventory 11,500 / Cr Accounts payable 11,500",
      } satisfies Bilingual,
    },
    {
      id: "b",
      label: {
        ar: "من ح/ المخزون 10,000 ومن ح/ ضريبة مدخلات قابلة للخصم 1,500 إلى ح/ الموردين 11,500",
        en: "Dr Inventory 10,000, Dr Deductible input VAT 1,500 / Cr Accounts payable 11,500",
      } satisfies Bilingual,
    },
    {
      id: "c",
      label: {
        ar: "من ح/ المخزون 10,000 إلى ح/ الموردين 10,000، وتُسجَّل الضريبة عند السداد",
        en: "Dr Inventory 10,000 / Cr Accounts payable 10,000; record tax on payment",
      } satisfies Bilingual,
    },
  ],
  correctId: "b",
  explanation: {
    ar: "تُسجَّل البضاعة بصافي قيمتها، وتُثبَت ضريبة المدخلات القابلة للخصم أصلاً مستقلاً، ويُثبَت إجمالي المستحق للمورد. لا تُحمَّل الضريبة القابلة للخصم على تكلفة المخزون.",
    en: "Goods are recorded net, deductible input VAT is a separate asset, and the gross amount is owed to the supplier. Deductible tax is never loaded into inventory cost.",
  } satisfies Bilingual,
};

export function gradeSimulationCheck(selectedId: string | null): {
  answered: boolean;
  correct: boolean;
} {
  if (!selectedId) return { answered: false, correct: false };
  return { answered: true, correct: selectedId === SIMULATION_CHECK.correctId };
}
