/**
 * Ledger-event evidence for ERP simulator submissions (IR-07 completion).
 *
 * The browser training ledger (localStorage) is a practice cache only. When
 * a learner submits simulator work for evidence, the client sends the
 * ledger events (document type, journal lines, period, country pack
 * id+version); the server re-grades them with `reproduceGrade` and stores
 * the events inside the attempt-evidence envelope payload
 * (`mini_challenge_attempts.payload.ledger_events`, no new table). A client
 * score is never read: grading is a pure function of the stored events, so
 * an independent verifier can reproduce the exact score from the server
 * record alone.
 *
 * Hard gates (any failure => not passed, whatever the aggregate):
 * - every journal balances to the cent;
 * - no material extra account beyond the document type's expected chart
 *   roles (material = >1% of gross and >100 cents), and tax/receivables
 *   never post to 2100 (short-term bank loans);
 * - VAT posts to the model-chart account for the direction (input 1150
 *   debit on vendor invoices, output 2050 credit on customer invoices) at
 *   the country pack's standard rate for Egypt (14%) and UAE (5%) — the
 *   rate is derived from the pack id here, never trusted from the client.
 *   Other packs are checked for internal consistency with the declared
 *   rate only, until their pack-by-pack proof lands (owner gate).
 */

export const LEDGER_EVIDENCE_SCHEMA = "ledger-events/v1";
export const LEDGER_GRADER_ID = "erp-ledger-reproduce";
export const LEDGER_GRADER_VERSION = "ledger-grader/v1";
export const LEDGER_RUBRIC_VERSION = "erp-ledger-rubric/v1";
export const LEDGER_PASS_THRESHOLD = 70;

export type LedgerDocumentType =
  | "vendor-invoice" | "customer-invoice" | "payment-out" | "payment-in"
  | "journal" | "bank-rec" | "period-close" | "vat-return" | "depreciation" | "report";

export interface LedgerLine {
  account: string;
  debitCents: number;
  creditCents: number;
}

export interface LedgerEvent {
  documentType: LedgerDocumentType;
  system: string;
  screenId: string;
  ref: string;
  date: string; // YYYY-MM-DD
  period: string; // YYYY-MM, must equal date.slice(0,7)
  countryPackId: string; // e.g. EG, AE
  countryPackVersion: string; // pack reviewedAt at submission time
  netCents: number;
  taxRatePercent: number;
  taxCents: number;
  grossCents: number;
  lines: LedgerLine[];
}

/** Standard VAT rate the server enforces per proven pack (EG/UAE first). */
export const PROVEN_PACK_VAT_RATE: Record<string, number> = { EG: 14, AE: 5 };

const DOC_TYPES = new Set<string>([
  "vendor-invoice", "customer-invoice", "payment-out", "payment-in",
  "journal", "bank-rec", "period-close", "vat-return", "depreciation", "report",
]);

/**
 * Accounts a document type may legitimately touch in the model chart.
 * `null` = free-form journal (any non-control account, still balanced).
 */
const EXPECTED_ACCOUNTS: Record<LedgerDocumentType, Set<string> | null> = {
  "vendor-invoice": new Set(["1150", "2010"]), // + one expense account
  "customer-invoice": new Set(["1100", "2050"]), // + one revenue account
  "payment-out": new Set(["2010", "1020"]),
  "payment-in": new Set(["1020", "1100"]),
  journal: null,
  "bank-rec": new Set(),
  "period-close": new Set(),
  "vat-return": new Set(["2050", "1150", "2051"]),
  depreciation: new Set(["6030", "1501"]),
  report: new Set(),
};
const CONTROL_ACCOUNTS = new Set(["1100", "2010", "1150", "2050", "2051"]);

/**
 * Strict calendar-date check (F-A, independent review 2026-12-19):
 * Date.parse("2026-02-30") silently rolls over to 2 March in JS, so a
 * regex + Date.parse pair accepts impossible days. Round-trip the
 * components through Date.UTC and require an exact match instead.
 */
export function isCalendarDate(value: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function isIntCents(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && Math.abs(v) <= 100_000_000_00;
}

/** Validate + normalise untrusted client events. Throws on malformed input. */
export function normalizeLedgerEvents(raw: unknown): LedgerEvent[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) {
    throw new Error("Ledger evidence requires 1-50 events");
  }
  return raw.map((e, i) => {
    const ev = e as Record<string, unknown>;
    const bad = (f: string) => new Error(`Ledger event ${i}: invalid ${f}`);
    if (!DOC_TYPES.has(String(ev.documentType))) throw bad("documentType");
    const text = (f: string, max: number) => {
      const v = typeof ev[f] === "string" ? (ev[f] as string).trim() : "";
      if (!v || v.length > max) throw bad(f);
      return v;
    };
    const date = text("date", 10);
    if (!isCalendarDate(date)) throw bad("date");
    const period = text("period", 7);
    if (period !== date.slice(0, 7)) throw bad("period (must match date)");
    const countryPackId = text("countryPackId", 8).toUpperCase();
    if (!/^[A-Z]{2,3}$/.test(countryPackId)) throw bad("countryPackId");
    for (const f of ["netCents", "taxCents", "grossCents"] as const) {
      if (!isIntCents(ev[f])) throw bad(f);
    }
    const taxRatePercent = ev.taxRatePercent;
    if (typeof taxRatePercent !== "number" || !Number.isFinite(taxRatePercent)
      || taxRatePercent < 0 || taxRatePercent > 100) throw bad("taxRatePercent");
    if (!Array.isArray(ev.lines) || ev.lines.length > 20) throw bad("lines");
    const lines: LedgerLine[] = ev.lines.map((l) => {
      const line = l as Record<string, unknown>;
      const account = typeof line.account === "string" ? line.account.trim() : "";
      if (!/^\d{4}$/.test(account)) throw bad("line account");
      if (!isIntCents(line.debitCents) || !isIntCents(line.creditCents)
        || (line.debitCents as number) < 0 || (line.creditCents as number) < 0
        || ((line.debitCents as number) > 0 && (line.creditCents as number) > 0)) {
        throw bad("line amounts");
      }
      return { account, debitCents: line.debitCents as number, creditCents: line.creditCents as number };
    });
    return {
      documentType: ev.documentType as LedgerDocumentType,
      system: text("system", 40),
      screenId: text("screenId", 80),
      ref: text("ref", 80),
      date, period, countryPackId,
      countryPackVersion: text("countryPackVersion", 40),
      netCents: ev.netCents as number,
      taxRatePercent,
      taxCents: ev.taxCents as number,
      grossCents: ev.grossCents as number,
      lines,
    };
  });
}

export interface LedgerGradeCheck {
  eventIndex: number;
  rule: "balanced" | "vat-account" | "vat-amount" | "extra-account" | "gross-consistency";
  passed: boolean;
  hard: boolean;
  detail: string;
}

export interface LedgerGrade {
  score: number;
  maxScore: 100;
  passed: boolean;
  checks: LedgerGradeCheck[];
  hardFailures: string[];
}

/**
 * Independent verifier: reproduce the grade from stored ledger events
 * alone. Any client-supplied score in the input object is ignored by
 * construction — it is not a parameter of the grading rules.
 */
export function reproduceGrade(events: LedgerEvent[]): LedgerGrade {
  const checks: LedgerGradeCheck[] = [];
  const add = (eventIndex: number, rule: LedgerGradeCheck["rule"], passed: boolean, hard: boolean, detail: string) =>
    checks.push({ eventIndex, rule, passed, hard, detail });

  events.forEach((ev, i) => {
    const debit = ev.lines.reduce((s, l) => s + l.debitCents, 0);
    const credit = ev.lines.reduce((s, l) => s + l.creditCents, 0);
    add(i, "balanced", debit === credit, true,
      debit === credit ? `balanced at ${debit} cents` : `debits ${debit} != credits ${credit}`);

    const taxed = ev.documentType === "vendor-invoice" || ev.documentType === "customer-invoice";
    if (taxed) {
      add(i, "gross-consistency", ev.grossCents === ev.netCents + ev.taxCents, true,
        `gross ${ev.grossCents} vs net+tax ${ev.netCents + ev.taxCents}`);
      // Server-derived rate for proven packs; declared rate otherwise.
      const rate = PROVEN_PACK_VAT_RATE[ev.countryPackId] ?? ev.taxRatePercent;
      const expectedTax = Math.round((ev.netCents * rate) / 100);
      add(i, "vat-amount", Math.abs(ev.taxCents - expectedTax) <= 1, true,
        `${ev.countryPackId} VAT ${rate}% of net ${ev.netCents} = ${expectedTax}, submitted ${ev.taxCents}`);
      const vatAccount = ev.documentType === "vendor-invoice" ? "1150" : "2050";
      const vatLine = ev.lines.find((l) => l.account === vatAccount);
      const vatPosted = ev.documentType === "vendor-invoice" ? vatLine?.debitCents : vatLine?.creditCents;
      const wrongSide = ev.lines.some((l) => l.account === vatAccount
        && (ev.documentType === "vendor-invoice" ? l.creditCents > 0 : l.debitCents > 0));
      add(i, "vat-account",
        ev.taxCents === 0 ? !vatLine || (vatLine.debitCents === 0 && vatLine.creditCents === 0)
          : vatPosted === ev.taxCents && !wrongSide,
        true,
        `VAT must post ${ev.documentType === "vendor-invoice" ? "Dr" : "Cr"} ${vatAccount} = ${ev.taxCents}`);
    }

    // Material extra accounts beyond the document's expected chart roles.
    const expected = EXPECTED_ACCOUNTS[ev.documentType];
    const gross = Math.max(Math.abs(ev.grossCents), debit, credit, 1);
    const material = (cents: number) => cents > 100 && cents > gross * 0.01;
    let extras: string[] = [];
    if (expected === null) {
      extras = ev.lines.filter((l) => CONTROL_ACCOUNTS.has(l.account) || l.account === "2100")
        .map((l) => l.account);
    } else {
      // Vendor/customer invoices also carry exactly one free expense/revenue line.
      const freeAllowance = taxed ? 1 : 0;
      const free = ev.lines.filter((l) => !expected.has(l.account));
      // F-B (independent review 2026-12-19): the one free expense/revenue
      // line may never be a control account (e.g. expense leg on 2050);
      // control accounts only move through their own document roles.
      extras = free.filter((l) => CONTROL_ACCOUNTS.has(l.account)).map((l) => l.account);
      extras.push(...free.slice(freeAllowance)
        .filter((l) => material(Math.max(l.debitCents, l.creditCents)) || l.account === "2100")
        .map((l) => l.account));
      if (ev.lines.some((l) => l.account === "2100")) extras.push("2100");
    }
    add(i, "extra-account", extras.length === 0, true,
      extras.length ? `material extra account(s): ${[...new Set(extras)].join(", ")}` : "no material extra accounts");
  });

  const hardFailures = checks.filter((c) => c.hard && !c.passed)
    .map((c) => `event ${c.eventIndex}: ${c.rule} — ${c.detail}`);
  const passedChecks = checks.filter((c) => c.passed).length;
  const score = checks.length ? Math.round((passedChecks / checks.length) * 100) : 0;
  return {
    score, maxScore: 100,
    passed: hardFailures.length === 0 && score >= LEDGER_PASS_THRESHOLD,
    checks, hardFailures,
  };
}

/** Snake-case payload fragment stored inside the attempt envelope payload. */
export function ledgerEvidencePayload(events: LedgerEvent[]): Record<string, unknown> {
  return {
    ledger_schema: LEDGER_EVIDENCE_SCHEMA,
    ledger_events: events.map((e) => ({
      document_type: e.documentType, system: e.system, screen_id: e.screenId,
      ref: e.ref, date: e.date, period: e.period,
      country_pack_id: e.countryPackId, country_pack_version: e.countryPackVersion,
      net_cents: e.netCents, tax_rate_percent: e.taxRatePercent,
      tax_cents: e.taxCents, gross_cents: e.grossCents,
      lines: e.lines.map((l) => ({ account: l.account, debit_cents: l.debitCents, credit_cents: l.creditCents })),
    })),
  };
}

/** Read stored events back for independent re-verification; null if absent. */
export function parseLedgerEvidencePayload(
  payload: Record<string, unknown> | null | undefined,
): LedgerEvent[] | null {
  if (!payload || payload.ledger_schema !== LEDGER_EVIDENCE_SCHEMA
    || !Array.isArray(payload.ledger_events)) return null;
  try {
    return normalizeLedgerEvents(payload.ledger_events.map((raw) => {
      const e = raw as Record<string, unknown>;
      return {
        documentType: e.document_type, system: e.system, screenId: e.screen_id,
        ref: e.ref, date: e.date, period: e.period,
        countryPackId: e.country_pack_id, countryPackVersion: e.country_pack_version,
        netCents: e.net_cents, taxRatePercent: e.tax_rate_percent,
        taxCents: e.tax_cents, grossCents: e.gross_cents,
        lines: Array.isArray(e.lines) ? e.lines.map((l) => {
          const line = l as Record<string, unknown>;
          return { account: line.account, debitCents: line.debit_cents, creditCents: line.credit_cents };
        }) : [],
      };
    }));
  } catch {
    return null;
  }
}
