/**
 * G11 S11-10 — Bilingual content integrity check.
 * Validates that all user-facing strings have both AR and EN variants,
 * and flags missing translations or placeholder text.
 */

export interface BilingualCheckResult {
  key: string;
  has_en: boolean;
  has_ar: boolean;
  en_is_placeholder: boolean;
  ar_is_placeholder: boolean;
  status: "ok" | "missing_en" | "missing_ar" | "placeholder";
}

const PLACEHOLDER_PATTERNS = [
  /^TODO/i,
  /^FIXME/i,
  /^TBD/i,
  /^lorem ipsum/i,
  /^placeholder/i,
  /^xxx/i,
  /^__/,
];

function isPlaceholder(text: string): boolean {
  if (!text || text.trim().length === 0) return true;
  return PLACEHOLDER_PATTERNS.some((p) => p.test(text.trim()));
}

export function checkBilingual(entries: Array<{ key: string; en?: string; ar?: string }>): BilingualCheckResult[] {
  return entries.map((e) => {
    const has_en = !!e.en?.trim();
    const has_ar = !!e.ar?.trim();
    const en_is_placeholder = has_en && isPlaceholder(e.en!);
    const ar_is_placeholder = has_ar && isPlaceholder(e.ar!);

    let status: BilingualCheckResult["status"] = "ok";
    if (!has_en) status = "missing_en";
    else if (!has_ar) status = "missing_ar";
    else if (en_is_placeholder || ar_is_placeholder) status = "placeholder";

    return { key: e.key, has_en, has_ar, en_is_placeholder, ar_is_placeholder, status };
  });
}

export function bilingualCoverage(results: BilingualCheckResult[]): {
  total: number;
  complete: number;
  missing_en: number;
  missing_ar: number;
  placeholders: number;
  coverage_pct: number;
} {
  const total = results.length;
  const complete = results.filter((r) => r.status === "ok").length;
  const missing_en = results.filter((r) => r.status === "missing_en").length;
  const missing_ar = results.filter((r) => r.status === "missing_ar").length;
  const placeholders = results.filter((r) => r.status === "placeholder").length;
  return {
    total,
    complete,
    missing_en,
    missing_ar,
    placeholders,
    coverage_pct: total > 0 ? Math.round((complete / total) * 100) : 100,
  };
}

export function validateComponentStrings(component: Record<string, { en: string; ar: string }>): BilingualCheckResult[] {
  return checkBilingual(
    Object.entries(component).map(([key, val]) => ({
      key,
      en: val.en,
      ar: val.ar,
    })),
  );
}
