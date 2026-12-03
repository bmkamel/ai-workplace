import { toast } from "sonner";

export type AiErrorKind = "rate_limit" | "daily_limit" | "credits" | "network" | "config" | "provider" | "other";

/** Classify any error thrown by an AI feature from its message (never shows internal details). */
export function classifyAiError(err: unknown): AiErrorKind {
  const m = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
  if (/daily ai limit|capacity for today/.test(m)) return "daily_limit";
  if (/rate.?limit|429|too many/.test(m)) return "rate_limit";
  if (/402|payment_required|credits|free-only/.test(m)) return "credits";
  if (/network|failed to fetch|load failed|timeout|timed out|networkerror/.test(m)) return "network";
  if (/missing_key|not configured|not enabled|unknown_provider|no providers configured|not supported by the/.test(m)) return "config";
  if (/ai providers failed|ai gateway|upstream_error|server_error|\bai \d{3}\b|lovable ai/.test(m)) return "provider";
  return "other";
}

const COPY: Record<Exclude<AiErrorKind, "other">, { ar: string; en: string; retry: boolean }> = {
  rate_limit: { ar: "خدمة الذكاء الاصطناعي مشغولة الآن. انتظر لحظات ثم أعد المحاولة.", en: "The AI service is busy right now. Wait a moment and try again.", retry: true },
  daily_limit: { ar: "وصلت إلى الحد اليومي لطلبات الذكاء الاصطناعي. يمكنك المتابعة غدًا.", en: "You've reached today's AI request limit. You can continue tomorrow.", retry: false },
  credits: { ar: "رصيد الذكاء الاصطناعي للمنصة غير كافٍ. أبلغ المسؤول.", en: "The platform's AI credit is insufficient. Please tell the administrator.", retry: false },
  network: { ar: "تعذّر الاتصال بخدمة الذكاء الاصطناعي. تحقق من الإنترنت وأعد المحاولة.", en: "Couldn't reach the AI service. Check your connection and try again.", retry: true },
  config: { ar: "إعداد الذكاء الاصطناعي غير مكتمل. أبلغ المسؤول لمراجعة لوحة التشخيص.", en: "AI isn't fully set up. Ask the administrator to check the AI diagnostics.", retry: false },
  provider: { ar: "لم تكتمل استجابة الذكاء الاصطناعي هذه المرة. أعد المحاولة.", en: "The AI didn't finish responding this time. Please try again.", retry: true },
};

export function describeAiError(err: unknown, lang: "ar" | "en"): { message: string; retryable: boolean } {
  const kind = classifyAiError(err);
  if (kind === "other") {
    const raw = err instanceof Error && err.message ? err.message : "";
    return { message: raw || (lang === "ar" ? "حدث خطأ غير متوقع. أعد المحاولة." : "Something went wrong. Please try again."), retryable: true };
  }
  const c = COPY[kind];
  return { message: lang === "ar" ? c.ar : c.en, retryable: c.retry };
}

/** Show a clear, bilingual error toast for an AI feature, with a Retry button when retrying can help. */
export function toastAiError(err: unknown, lang: "ar" | "en", retry?: () => unknown) {
  const { message, retryable } = describeAiError(err, lang);
  toast.error(message, {
    duration: 8000,
    action: retry && retryable ? { label: lang === "ar" ? "إعادة المحاولة" : "Retry", onClick: () => { void retry(); } } : undefined,
  });
}
