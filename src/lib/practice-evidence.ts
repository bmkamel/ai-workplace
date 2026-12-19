/**
 * Practice evidence — email training, Excel tasks, pressure events and
 * assessed country tasks (numeric, re-graded server-side; IR-07)
 * (month-end close / surprise audit / deadline rush).
 *
 * Storage: the existing `mini_challenge_attempts` table (no migration).
 * Rows are written only by the server function in
 * `practice-evidence.functions.ts`, which re-scores the submission with the
 * same deterministic rubrics the panels use — the client never supplies a
 * score, so evidence on the experience-certificate transcript cannot be
 * self-graded. Client INSERT on the table is revoked in the database and
 * learners can read only their own rows.
 *
 * Honesty: email/Excel scores are rubric-checked server-side. Pressure
 * evidence is a learner-attested checklist completion (labelled as such on
 * the transcript), not an independently verified close/audit.
 */
import { parseLedgerEvidencePayload, reproduceGrade } from "@/lib/ledger-evidence";

export type PracticeKind = "email" | "excel" | "pressure" | "microsoft" | "country" | "erp" | "interactive";
export type Bilingual = { ar: string; en: string };

export const PRACTICE_PASS_THRESHOLD = 70;
export const PRACTICE_KEY_PREFIX = "practice:";

export function practiceChallengeKey(kind: PracticeKind, itemId: string): string {
  return `${PRACTICE_KEY_PREFIX}${kind}:${itemId}`;
}

export function parsePracticeKey(
  key: string,
): { kind: PracticeKind; itemId: string } | null {
  const m = /^practice:(email|excel|pressure|microsoft|country|erp|interactive):(.+)$/.exec(key);
  if (m) return { kind: m[1] as PracticeKind, itemId: m[2] };
  // Interactive-lab and task-first evidence are tested practice too; hint
  // rows are assistance records, never attempts.
  const lab = /^interactive:(.+)$/.exec(key);
  if (lab) return { kind: "interactive", itemId: lab[1] };
  const tf = /^task-first:(.+):(guided|transfer|review|explanation)$/.exec(key);
  if (tf) {
    // Task-first stores guided, unaided transfer, review and explanation as
    // separate records. Fold them into one unit competency to avoid counting
    // the same unit four times on a CV/transcript.
    return { kind: "interactive", itemId: tf[1] };
  }
  return null;
}

export type PracticeAttemptRow = {
  challenge_key: string;
  challenge_type?: string | null;
  score: number;
  max_score?: number | null;
  passed?: boolean | null;
  created_at: string;
  payload?: Record<string, unknown> | null;
};

export type PracticeItemSummary = {
  kind: PracticeKind;
  itemId: string;
  title: Bilingual;
  /** e.g. month-end-close / surprise-audit for pressure, level for others */
  detail: string;
  attempts: number;
  bestScore: number;
  latestScore: number;
  passed: boolean;
  firstAttemptAt: string;
  lastAttemptAt: string;
  selfReported: boolean;
};

export type PracticeKindSummary = {
  kind: PracticeKind;
  label: Bilingual;
  itemsAttempted: number;
  itemsPassed: number;
  attempts: number;
  bestScore: number | null;
  lastAttemptAt: string | null;
};

export const PRACTICE_KIND_LABELS: Record<PracticeKind, Bilingual> = {
  email: { ar: "البريد المهني", en: "Professional email" },
  excel: { ar: "مهام Excel العملية", en: "Practical Excel tasks" },
  pressure: {
    ar: "الضغط والإقفال والتدقيق المفاجئ",
    en: "Pressure, month-end close & surprise audit",
  },
  microsoft: { ar: "حزمة Microsoft 365 العملية", en: "Microsoft 365 practical suite" },
  country: { ar: "مهام الدولة المُقيَّمة", en: "Assessed country tasks" },
  erp: { ar: "محاكيات ERP ودفتر التدريب", en: "ERP simulators & training ledger" },
  interactive: { ar: "التعلم التفاعلي الذكي والمهمة أولاً", en: "Smart interactive learning & task-first" },
};

/** Competency each practice kind evidences on the transcript. */
export const PRACTICE_COMPETENCIES: Record<
  PracticeKind,
  { name: Bilingual; category: Bilingual }
> = {
  email: {
    name: { ar: "التواصل المهني المكتوب", en: "Professional written communication" },
    category: { ar: "مهارات مكتبية", en: "Office skills" },
  },
  excel: {
    name: { ar: "Excel ودقة البيانات", en: "Excel & data accuracy" },
    category: { ar: "مهارات مكتبية", en: "Office skills" },
  },
  microsoft: {
    name: { ar: "Microsoft 365: Excel/Word/Outlook/PowerPoint/Teams/OneDrive/SharePoint/Power BI", en: "Microsoft 365: Excel/Word/Outlook/PowerPoint/Teams/OneDrive/SharePoint/Power BI" },
    category: { ar: "مهارات مكتبية", en: "Office skills" },
  },
  country: {
    name: {
      ar: "تطبيق قواعد الدولة: الضرائب والتأمينات وقانون العمل",
      en: "Applying country rules: tax, social insurance & labour law",
    },
    category: { ar: "معرفة محلية", en: "Local knowledge" },
  },
  pressure: {
    name: {
      ar: "إدارة المواعيد والإقفال الشهري والاستعداد للتدقيق",
      en: "Deadline management, month-end close & audit readiness",
    },
    category: { ar: "جاهزية وظيفية", en: "Job readiness" },
  },
  erp: {
    name: {
      ar: "ترحيل مستندات ERP بقيود متوازنة وضريبة قيمة مضافة صحيحة الحساب",
      en: "ERP document posting with balanced journals and correct VAT accounts",
    },
    category: { ar: "أنظمة ERP", en: "ERP systems" },
  },
  interactive: {
    name: {
      ar: "إتقان تفاعلي: مهام موجهة ونقل دون مساعدة ومراجعة مجدولة",
      en: "Interactive mastery: guided tasks, unaided transfer and scheduled review",
    },
    category: { ar: "جاهزية وظيفية", en: "Job readiness" },
  },
};

function payloadString(
  payload: Record<string, unknown> | null | undefined,
  key: string,
): string {
  const v = payload?.[key];
  return typeof v === "string" ? v : "";
}

/**
 * Collapse raw attempt rows into per-item evidence (best score wins for the
 * headline, attempt count and first/last dates stay visible) plus per-kind
 * totals. Non-practice rows are ignored.
 */
export function summarizePracticeEvidence(rows: PracticeAttemptRow[]) {
  const byItem = new Map<string, PracticeItemSummary>();
  const taskFirstItemKey = (key: string) => {
    const match = /^task-first:(.+):(guided|transfer|review|explanation)$/.exec(key);
    return match ? `task-first:${match[1]}` : key;
  };
  const sorted = [...rows]
    .filter((r) => parsePracticeKey(r.challenge_key))
    .sort((a, b) => a.created_at.localeCompare(b.created_at));

  for (const row of sorted) {
    const parsed = parsePracticeKey(row.challenge_key)!;
    const score = Math.max(0, Math.min(100, Math.round(Number(row.score) || 0)));
    const aggregateKey = taskFirstItemKey(row.challenge_key);
    const existing = byItem.get(aggregateKey);
    const titleAr = payloadString(row.payload, "title_ar");
    const titleEn = payloadString(row.payload, "title_en");
    if (!existing) {
      byItem.set(aggregateKey, {
        kind: parsed.kind,
        itemId: parsed.itemId,
        title: {
          ar: titleAr || titleEn || parsed.itemId,
          en: titleEn || titleAr || parsed.itemId,
        },
        detail:
          payloadString(row.payload, "detail") ||
          payloadString(row.payload, "level"),
        attempts: 1,
        bestScore: score,
        latestScore: score,
        passed: score >= PRACTICE_PASS_THRESHOLD,
        firstAttemptAt: row.created_at,
        lastAttemptAt: row.created_at,
        selfReported: parsed.kind === "pressure",
      });
    } else {
      existing.attempts += 1;
      existing.bestScore = Math.max(existing.bestScore, score);
      existing.latestScore = score;
      existing.passed = existing.bestScore >= PRACTICE_PASS_THRESHOLD;
      existing.lastAttemptAt = row.created_at;
      if (titleAr) existing.title.ar = titleAr;
      if (titleEn) existing.title.en = titleEn;
    }
  }

  const items = [...byItem.values()].sort((a, b) =>
    b.lastAttemptAt.localeCompare(a.lastAttemptAt),
  );

  const byKind: PracticeKindSummary[] = (
    Object.keys(PRACTICE_KIND_LABELS) as PracticeKind[]
  ).map((kind) => {
    const kindItems = items.filter((i) => i.kind === kind);
    return {
      kind,
      label: PRACTICE_KIND_LABELS[kind],
      itemsAttempted: kindItems.length,
      itemsPassed: kindItems.filter((i) => i.passed).length,
      attempts: kindItems.reduce((s, i) => s + i.attempts, 0),
      bestScore: kindItems.length
        ? Math.max(...kindItems.map((i) => i.bestScore))
        : null,
      lastAttemptAt: kindItems.length
        ? kindItems.map((i) => i.lastAttemptAt).sort().at(-1)!
        : null,
    };
  });

  // Ledger journals/invoices derived from stored ERP evidence events,
  // re-graded here (stored score/passed never trusted) and deduped across
  // resubmissions, which resend the recent document window each time.
  const seenEvents = new Set<string>();
  let ledgerJournalEntries = 0;
  let ledgerInvoices = 0;
  for (const row of sorted) {
    if (parsePracticeKey(row.challenge_key)?.kind !== "erp") continue;
    const events = parseLedgerEvidencePayload(row.payload);
    if (!events || !reproduceGrade(events).passed) continue;
    for (const e of events) {
      const identity = [e.system, e.documentType, e.ref, e.date, e.grossCents,
        e.lines.map((l) => `${l.account}:${l.debitCents}:${l.creditCents}`).join(",")].join("|");
      if (seenEvents.has(identity)) continue;
      seenEvents.add(identity);
      ledgerJournalEntries += 1;
      if (e.documentType === "vendor-invoice" || e.documentType === "customer-invoice") ledgerInvoices += 1;
    }
  }

  return {
    items,
    byKind,
    totalAttempts: items.reduce((s, i) => s + i.attempts, 0),
    itemsPassed: items.filter((i) => i.passed).length,
    itemsAttempted: items.length,
    ledgerJournalEntries,
    ledgerInvoices,
  };
}

export type PracticeEvidenceSummary = ReturnType<typeof summarizePracticeEvidence>;

/** Transcript competency rows derived from practice evidence (honest scores/dates). */
export function practiceCompetencyRows(summary: PracticeEvidenceSummary) {
  return summary.byKind
    .filter((k) => k.attempts > 0)
    .map((k) => ({
      kind: k.kind,
      name_ar: PRACTICE_COMPETENCIES[k.kind].name.ar,
      name_en: PRACTICE_COMPETENCIES[k.kind].name.en,
      category_ar: PRACTICE_COMPETENCIES[k.kind].category.ar,
      category_en: PRACTICE_COMPETENCIES[k.kind].category.en,
      bestScore: k.bestScore,
      itemsAttempted: k.itemsAttempted,
      itemsPassed: k.itemsPassed,
      attempts: k.attempts,
      lastAttemptAt: k.lastAttemptAt,
      selfReported: k.kind === "pressure",
    }));
}
