/**
 * IR-12 pure AI guard: PII redaction before any provider call, strict grade
 * schema validation (an invalid AI score is NOT_GRADED, never persisted),
 * and provider-status classification that never leaks the provider body.
 * No network, no secrets — shared by the gateway, direct-call surfaces
 * (avatar, KB embeddings) and unit tests.
 */

/** Hard bound for direct provider fetches that bypass the gateway chain. */
export const DIRECT_AI_TIMEOUT_MS = 30_000;

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
// IBAN: 2 letters + 2 check digits + 11-30 alphanumerics, optional spaces.
const IBAN_RE = /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,3})?\b/g;
// International phone only (+ or 00 prefix) so accounting figures survive.
const PHONE_RE = /(?:\+|00)\d[\d\s().-]{6,}\d/g;
// API keys / bearer tokens pasted into learner text.
const KEY_RE = /\b(?:sk-[A-Za-z0-9_-]{16,}|Bearer\s+[A-Za-z0-9._-]{16,}|AIza[A-Za-z0-9_-]{20,})\b/g;
// Card-like digit runs (13-19 digits, optional spaces/dashes) — Luhn-checked.
const CARD_RE = /\b\d(?:[ -]?\d){12,18}\b/g;

function luhnOk(digits: string): boolean {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = digits.charCodeAt(i) - 48;
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return digits.length >= 13 && sum % 10 === 0;
}

/**
 * Redact contact/financial identifiers from learner text before it leaves
 * the platform. Deliberately narrow: plain amounts, account codes, dates
 * and standard numbers are untouched, so accounting tasks keep their data.
 */
export function redactPii(text: string): string {
  return text
    .replace(KEY_RE, "[مفتاح محجوب]")
    .replace(EMAIL_RE, "[بريد محجوب]")
    .replace(IBAN_RE, (m) => (m.replace(/ /g, "").length >= 15 ? "[IBAN محجوب]" : m))
    .replace(CARD_RE, (m) => (luhnOk(m.replace(/[ -]/g, "")) ? "[بطاقة محجوبة]" : m))
    .replace(PHONE_RE, (m) => {
      const digits = m.replace(/\D/g, "");
      return digits.length >= 9 && digits.length <= 15 ? "[هاتف محجوب]" : m;
    });
}

export type ValidatedGrade =
  | { status: "graded"; score: number; feedback: string }
  | { status: "not_graded"; reason: string };

/**
 * An AI grade is usable only as a finite 0-100 score with bounded feedback.
 * Anything else (missing, NaN, string, out of range) is NOT_GRADED: the
 * caller must not persist a score, award XP/achievements, or invent one.
 */
export function validateAiGrade(raw: unknown): ValidatedGrade {
  if (!raw || typeof raw !== "object") return { status: "not_graded", reason: "missing AI grade" };
  const { score, feedback } = raw as { score?: unknown; feedback?: unknown };
  if (typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > 100) {
    return { status: "not_graded", reason: "invalid AI score" };
  }
  return {
    status: "graded",
    score: Math.round(score * 100) / 100,
    feedback: typeof feedback === "string" ? feedback.slice(0, 4000) : "",
  };
}

export type ProviderFailure = "rate_limited" | "payment_required" | "upstream_error" | "server_error";

/** Classify a direct provider HTTP status without exposing its body. */
export function classifyProviderStatus(status: number): ProviderFailure {
  if (status === 429) return "rate_limited";
  if (status === 402) return "payment_required";
  if (status >= 500) return "server_error";
  return "upstream_error";
}

const FAILURE_AR: Record<ProviderFailure | "timeout" | "missing_key", string> = {
  rate_limited: "تم تجاوز حد الاستخدام، حاول لاحقاً.",
  payment_required: "نفد رصيد الذكاء الاصطناعي. يرجى التواصل مع المسؤول.",
  upstream_error: "تعذّر تنفيذ طلب الذكاء الاصطناعي. حاول مرة أخرى.",
  server_error: "خلل مؤقت في خدمة الذكاء الاصطناعي. حاول لاحقاً.",
  timeout: "انتهت مهلة خدمة الذكاء الاصطناعي. حاول لاحقاً.",
  missing_key: "إعداد الذكاء الاصطناعي غير مكتمل على الخادم.",
};

/** Honest formal-Arabic message for a direct-call failure; never provider text. */
export function directAiFailureMessage(kind: ProviderFailure | "timeout" | "missing_key"): string {
  return FAILURE_AR[kind];
}

export function isTimeoutError(err: unknown): boolean {
  return err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError");
}
