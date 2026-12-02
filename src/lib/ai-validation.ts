/**
 * AI Output Validation — schema-based validation for AI-generated content.
 * Checks structural correctness of AI responses before use in accounting/HR flows.
 */

export type ValidationRule = {
  field: string;
  type: "string" | "number" | "boolean" | "array" | "object";
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: unknown) => string | null;
};

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export function validateOutput(data: unknown, rules: ValidationRule[]): ValidationResult {
  const errors: string[] = [];
  if (typeof data !== "object" || data === null) {
    return { valid: false, errors: ["Output must be an object"] };
  }
  const obj = data as Record<string, unknown>;

  for (const rule of rules) {
    const value = obj[rule.field];
    if (value === undefined || value === null) {
      if (rule.required) errors.push(`Missing required field: ${rule.field}`);
      continue;
    }

    const actualType = Array.isArray(value) ? "array" : typeof value;
    if (actualType !== rule.type) {
      errors.push(`${rule.field}: expected ${rule.type}, got ${actualType}`);
      continue;
    }

    if (rule.type === "number" && typeof value === "number") {
      if (rule.min !== undefined && value < rule.min) errors.push(`${rule.field}: below minimum ${rule.min}`);
      if (rule.max !== undefined && value > rule.max) errors.push(`${rule.field}: above maximum ${rule.max}`);
    }

    if (rule.type === "string" && typeof value === "string") {
      if (rule.min !== undefined && value.length < rule.min) errors.push(`${rule.field}: too short (min ${rule.min})`);
      if (rule.max !== undefined && value.length > rule.max) errors.push(`${rule.field}: too long (max ${rule.max})`);
      if (rule.pattern && !rule.pattern.test(value)) errors.push(`${rule.field}: does not match pattern`);
    }

    if (rule.type === "array" && Array.isArray(value)) {
      if (rule.min !== undefined && value.length < rule.min) errors.push(`${rule.field}: too few items (min ${rule.min})`);
      if (rule.max !== undefined && value.length > rule.max) errors.push(`${rule.field}: too many items (max ${rule.max})`);
    }

    if (rule.custom) {
      const err = rule.custom(value);
      if (err) errors.push(`${rule.field}: ${err}`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export const JOURNAL_ENTRY_RULES: ValidationRule[] = [
  { field: "date", type: "string", required: true, pattern: /^\d{4}-\d{2}-\d{2}$/ },
  { field: "description", type: "string", required: true, min: 1, max: 500 },
  { field: "lines", type: "array", required: true, min: 1, max: 100 },
  {
    field: "lines",
    type: "array",
    custom: (v) => {
      const lines = v as { debit_cents?: number; credit_cents?: number }[];
      const totalDebit = lines.reduce((s, l) => s + (l.debit_cents ?? 0), 0);
      const totalCredit = lines.reduce((s, l) => s + (l.credit_cents ?? 0), 0);
      return totalDebit !== totalCredit ? `Debits (${totalDebit}) != Credits (${totalCredit})` : null;
    },
  },
];

export const CV_ANALYSIS_RULES: ValidationRule[] = [
  { field: "skills", type: "array", required: true, min: 1 },
  { field: "experience_years", type: "number", required: true, min: 0, max: 60 },
  { field: "education_level", type: "string", required: true },
  { field: "summary", type: "string", required: true, min: 10, max: 2000 },
];

export const PERFORMANCE_REVIEW_RULES: ValidationRule[] = [
  { field: "rating", type: "number", required: true, min: 1, max: 5 },
  { field: "strengths", type: "array", required: true, min: 1 },
  { field: "areas_for_improvement", type: "array", required: true },
  { field: "recommendation", type: "string", required: true },
];
