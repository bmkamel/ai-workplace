// IFRS / IPSAS Validation Engine
// Lightweight client-safe helpers + per-rule checks against journal entries
// and accounting events. Designed to be called from ERP screens (FB60/FB70)
// and report builders to highlight standards compliance issues.

export type JournalLine = {
  account_code?: string;
  account_type?: "asset" | "liability" | "equity" | "revenue" | "expense";
  debit?: number;
  credit?: number;
  description?: string;
  // IPSAS extensions
  revenue_class?: "exchange" | "non_exchange";
  transfer_conditions_met?: boolean; // IPSAS 23
  cofog_code?: string; // IPSAS 18 segment/functional classification
  program_code?: string; // IPSAS 18 program classification
  inter_entity?: boolean; // IPSAS 35 intra-group flag
};

export type JournalEntry = {
  doc_date?: string;
  posting_date?: string;
  reference?: string;
  lines: JournalLine[];
  framework?: "IFRS" | "IPSAS";
  // IPSAS budget-context extensions
  budget_original?: number;
  budget_revised?: number;
  budget_actual?: number;
  variance_note?: string;
  statement_type?: "consolidated" | string;
};


export type ValidationFinding = {
  severity: "info" | "warning" | "error";
  code: string;
  standard: string;
  message_en: string;
  message_ar: string;
};

const num = (n?: number) => (typeof n === "number" && isFinite(n) ? n : 0);
const sum = (arr: number[]) => arr.reduce((s, x) => s + x, 0);

// ---- Core double-entry rule ----
export function checkBalanced(entry: JournalEntry): ValidationFinding | null {
  const dr = sum(entry.lines.map((l) => num(l.debit)));
  const cr = sum(entry.lines.map((l) => num(l.credit)));
  if (Math.abs(dr - cr) > 0.01) {
    return {
      severity: "error",
      code: "DOUBLE_ENTRY",
      standard: "Double Entry",
      message_en: `Debits (${dr.toFixed(2)}) ≠ Credits (${cr.toFixed(2)})`,
      message_ar: `المدين (${dr.toFixed(2)}) لا يساوي الدائن (${cr.toFixed(2)})`,
    };
  }
  return null;
}

// ---- IFRS 15 — Revenue must hit a revenue account with disclosure ref ----
function checkIFRS15(entry: JournalEntry): ValidationFinding[] {
  const findings: ValidationFinding[] = [];
  const hasRev = entry.lines.some((l) => l.account_type === "revenue" && num(l.credit) > 0);
  if (hasRev && !entry.reference) {
    findings.push({
      severity: "warning",
      code: "IFRS15_REF",
      standard: "IFRS 15",
      message_en: "Revenue entries should reference a contract / performance obligation.",
      message_ar: "ينبغي أن ترتبط قيود الإيراد بمرجع عقد أو التزام أداء.",
    });
  }
  return findings;
}

// ---- IAS 2 — Inventory may not be valued at negative or zero ----
function checkIAS2(entry: JournalEntry): ValidationFinding[] {
  const findings: ValidationFinding[] = [];
  entry.lines.forEach((l) => {
    if ((l.account_code || "").startsWith("14") && num(l.debit) < 0) {
      findings.push({
        severity: "error",
        code: "IAS2_NEG",
        standard: "IAS 2",
        message_en: "Inventory cannot be measured at a negative amount.",
        message_ar: "لا يجوز قياس المخزون بمبلغ سالب.",
      });
    }
  });
  return findings;
}

// ---- IAS 1 — At least 2 lines (one Dr, one Cr) ----
function checkIAS1(entry: JournalEntry): ValidationFinding[] {
  if (entry.lines.length < 2) {
    return [{
      severity: "error",
      code: "IAS1_MIN_LINES",
      standard: "IAS 1",
      message_en: "A journal entry must contain at least one debit and one credit line.",
      message_ar: "يجب أن يحتوي القيد على بند مدين وبند دائن على الأقل.",
    }];
  }
  return [];
}

// ---- IPSAS 1 — Government entries must reference posting date ----
function checkIPSAS1(entry: JournalEntry): ValidationFinding[] {
  if (entry.framework === "IPSAS" && !entry.posting_date) {
    return [{
      severity: "warning",
      code: "IPSAS1_DATE",
      standard: "IPSAS 1",
      message_en: "Public-sector entries should declare a posting date for accountability.",
      message_ar: "ينبغي تحديد تاريخ ترحيل لقيود القطاع العام لأغراض المساءلة.",
    }];
  }
  return [];
}

// ---- Entry point ----
export function validateEntry(entry: JournalEntry): ValidationFinding[] {
  const out: ValidationFinding[] = [];
  const bal = checkBalanced(entry); if (bal) out.push(bal);
  out.push(...checkIAS1(entry));
  out.push(...checkIAS2(entry));
  out.push(...checkIFRS15(entry));
  out.push(...checkIPSAS1(entry));
  return out;
}

export function summarize(findings: ValidationFinding[]) {
  return {
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warning").length,
    ok: findings.every((f) => f.severity !== "error"),
  };
}
