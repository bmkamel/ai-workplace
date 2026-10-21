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
  transfer_conditions_met?: boolean; // IPSAS 23 (superseded by IPSAS 47 from 2026)
  cofog_code?: string; // IPSAS segment/functional classification
  program_code?: string; // IPSAS program classification
  inter_entity?: boolean; // IPSAS 35 intra-group flag
  // IPSAS 47/48 extensions (effective 1 Jan 2026)
  binding_arrangement?: boolean; // IPSAS 47: revenue arises from a binding arrangement
  transfer_expense?: boolean; // IPSAS 48: non-exchange transfer expense
  // IFRS 18 extension (effective 1 Jan 2027)
  ifrs18_category?: "operating" | "investing" | "financing" | "income_taxes" | "discontinued";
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

// ---- IPSAS 23 — Non-exchange revenue recognition ----
// Do not recognise taxes/grants/fees until transfer conditions are met.
function checkIPSAS23(entry: JournalEntry): ValidationFinding[] {
  const out: ValidationFinding[] = [];
  entry.lines.forEach((l) => {
    if (l.account_type === "revenue" && num(l.credit) > 0 && l.revenue_class === "non_exchange" && l.transfer_conditions_met === false) {
      out.push({
        severity: "error",
        code: "IPSAS23_UNMET",
        standard: "IPSAS 23",
        message_en: "Non-exchange revenue cannot be recognised before transfer conditions are met.",
        message_ar: "لا يجوز الاعتراف بالإيرادات غير التبادلية قبل استيفاء شروط التحويل.",
      });
    }
    if (l.account_type === "revenue" && num(l.credit) > 0 && !l.revenue_class) {
      out.push({
        severity: "warning",
        code: "IPSAS23_CLASS",
        standard: "IPSAS 23",
        message_en: "Revenue line missing exchange/non-exchange classification.",
        message_ar: "بند الإيراد يفتقد تصنيف تبادلي/غير تبادلي.",
      });
    }
  });
  return out;
}

// ---- IPSAS 24 — Budget vs Actual disclosure ----
function checkIPSAS24(entry: JournalEntry): ValidationFinding[] {
  const out: ValidationFinding[] = [];
  const base = num(entry.budget_revised) || num(entry.budget_original);
  if (base > 0 && typeof entry.budget_actual === "number") {
    const variance = Math.abs((entry.budget_actual - base) / base);
    if (variance > 0.1 && !entry.variance_note) {
      out.push({
        severity: "warning",
        code: "IPSAS24_VARIANCE",
        standard: "IPSAS 24",
        message_en: `Budget variance exceeds 10% (${(variance * 100).toFixed(1)}%) without an explanatory note.`,
        message_ar: `انحراف الموازنة يتجاوز 10% (${(variance * 100).toFixed(1)}%) بدون مذكرة تفسيرية.`,
      });
    }
  }
  return out;
}

// ---- IPSAS 18 — Segment / functional classification ----
function checkIPSAS18(entry: JournalEntry): ValidationFinding[] {
  if (entry.framework !== "IPSAS") return [];
  const missing = entry.lines.some((l) => (num(l.debit) > 0 || num(l.credit) > 0) && !l.cofog_code && !l.program_code);
  if (missing) {
    return [{
      severity: "warning",
      code: "IPSAS18_SEGMENT",
      standard: "IPSAS 18",
      message_en: "Lines must carry a functional (COFOG) or program classification for segment reporting.",
      message_ar: "يجب أن تحمل البنود تصنيفاً وظيفياً (COFOG) أو برنامجياً لأغراض التقارير القطاعية.",
    }];
  }
  return [];
}

// ---- IPSAS 35 — Consolidation: eliminate inter-entity transactions ----
function checkIPSAS35(entry: JournalEntry): ValidationFinding[] {
  if (entry.statement_type !== "consolidated") return [];
  const hasInterEntity = entry.lines.some((l) => l.inter_entity === true);
  if (hasInterEntity) {
    return [{
      severity: "error",
      code: "IPSAS35_ELIM",
      standard: "IPSAS 35",
      message_en: "Consolidated statements must eliminate inter-entity transactions between controlling and controlled entities.",
      message_ar: "يجب استبعاد المعاملات البينية بين الجهة الأم والتابعة عند إعداد بيانات موحّدة.",
    }];
  }
  return [];
}

// ---- IFRS 18 — Presentation and Disclosures (effective 1 Jan 2027) ----
// Income/expense lines must carry one of the five new categories once the
// standard applies (posting date on or after 2027-01-01).
function checkIFRS18(entry: JournalEntry): ValidationFinding[] {
  if (entry.framework !== "IFRS") return [];
  const d = entry.posting_date ?? entry.doc_date ?? "";
  if (d < "2027-01-01") return [];
  const missing = entry.lines.some(
    (l) =>
      (l.account_type === "revenue" || l.account_type === "expense") &&
      (num(l.debit) > 0 || num(l.credit) > 0) &&
      !l.ifrs18_category,
  );
  if (missing) {
    return [{
      severity: "warning",
      code: "IFRS18_CATEGORY",
      standard: "IFRS 18",
      message_en: "IFRS 18 applies from 2027: income and expense lines must be classified into operating, investing, financing, income taxes or discontinued operations.",
      message_ar: "يسري IFRS 18 من 2027: يجب تصنيف بنود الإيرادات والمصروفات إلى تشغيلية أو استثمارية أو تمويلية أو ضرائب دخل أو عمليات متوقفة.",
    }];
  }
  return [];
}

// ---- IPSAS 47 — Revenue (effective 1 Jan 2026, replaces IPSAS 9/23) ----
// Revenue must arise from a binding arrangement; the old exchange/non-exchange
// split is replaced by the binding-arrangement model.
function checkIPSAS47(entry: JournalEntry): ValidationFinding[] {
  if (entry.framework !== "IPSAS") return [];
  const d = entry.posting_date ?? entry.doc_date ?? "";
  if (d < "2026-01-01") return [];
  const out: ValidationFinding[] = [];
  entry.lines.forEach((l) => {
    if (l.account_type === "revenue" && num(l.credit) > 0) {
      if (l.binding_arrangement === false) {
        out.push({
          severity: "error",
          code: "IPSAS47_NO_BINDING",
          standard: "IPSAS 47",
          message_en: "IPSAS 47: revenue cannot be recognised without a binding arrangement.",
          message_ar: "IPSAS 47: لا يجوز الاعتراف بالإيراد دون ترتيب ملزم.",
        });
      } else if (l.binding_arrangement === undefined) {
        out.push({
          severity: "warning",
          code: "IPSAS47_BINDING",
          standard: "IPSAS 47",
          message_en: "IPSAS 47 applies from 2026: confirm the revenue line arises from a binding arrangement.",
          message_ar: "يسري IPSAS 47 من 2026: تأكد أن بند الإيراد ناشئ عن ترتيب ملزم.",
        });
      }
    }
  });
  return out;
}

// ---- IPSAS 48 — Transfer Expenses (effective 1 Jan 2026, replaces IPSAS 11) ----
function checkIPSAS48(entry: JournalEntry): ValidationFinding[] {
  if (entry.framework !== "IPSAS") return [];
  const d = entry.posting_date ?? entry.doc_date ?? "";
  if (d < "2026-01-01") return [];
  const out: ValidationFinding[] = [];
  entry.lines.forEach((l) => {
    if (l.account_type === "expense" && num(l.debit) > 0 && l.transfer_expense === true && l.binding_arrangement === undefined) {
      out.push({
        severity: "warning",
        code: "IPSAS48_TRANSFER",
        standard: "IPSAS 48",
        message_en: "IPSAS 48 applies from 2026: state whether the transfer expense arises from a binding arrangement to determine the recognition pattern.",
        message_ar: "يسري IPSAS 48 من 2026: حدد ما إذا كان مصروف التحويل ناشئًا عن ترتيب ملزم لتحديد نمط الاعتراف.",
      });
    }
  });
  return out;
}

// ---- Entry point ----
export function validateEntry(entry: JournalEntry): ValidationFinding[] {
  const out: ValidationFinding[] = [];
  const bal = checkBalanced(entry); if (bal) out.push(bal);
  out.push(...checkIAS1(entry));
  out.push(...checkIAS2(entry));
  out.push(...checkIFRS15(entry));
  out.push(...checkIFRS18(entry));
  out.push(...checkIPSAS1(entry));
  out.push(...checkIPSAS18(entry));
  out.push(...checkIPSAS23(entry));
  out.push(...checkIPSAS24(entry));
  out.push(...checkIPSAS35(entry));
  out.push(...checkIPSAS47(entry));
  out.push(...checkIPSAS48(entry));
  return out;
}

export function summarize(findings: ValidationFinding[]) {
  return {
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warning").length,
    ok: findings.every((f) => f.severity !== "error"),
  };
}

