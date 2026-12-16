/** Sign-up password rules and form feedback (client-safe, shared with tests). */
export const PASSWORD_MIN = 8;

export type PasswordCheck = { length: boolean; letter: boolean; digit: boolean; ok: boolean };

export function checkPassword(pw: string): PasswordCheck {
  const length = pw.length >= PASSWORD_MIN && pw.length <= 128;
  const letter = /\p{L}/u.test(pw);
  const digit = /\d/.test(pw);
  return { length, letter, digit, ok: length && letter && digit };
}

export type AuthFeedback = { kind: "error" | "rate_limit" | "exists"; ar: string; en: string };

/** Turns a sign-up/sign-in failure into a message shown inside the form. */
export function describeAuthError(err: { message?: string; status?: number; code?: string } | null | undefined): AuthFeedback {
  const raw = (err?.message ?? "").toLowerCase();
  const code = (err?.code ?? "").toLowerCase();
  if (err?.status === 429 || code.includes("rate_limit") || raw.includes("rate limit") || raw.includes("too many") || /only request this after/.test(raw)) {
    return {
      kind: "rate_limit",
      ar: "طلبات كثيرة خلال وقت قصير، فلم نُرسل بريدًا جديدًا. إن كنت أنشأت الحساب للتو فتحقق من بريدك (ومجلد الرسائل غير المرغوبة)، أو انتظر بضع دقائق ثم أعد المحاولة.",
      en: "Too many requests in a short time, so no new email was sent. If you just created the account, check your inbox (and spam folder), or wait a few minutes and try again.",
    };
  }
  if (code === "user_already_exists" || raw.includes("already registered") || raw.includes("already exists")) {
    return {
      kind: "exists",
      ar: "يوجد حساب بهذا البريد بالفعل. سجّل الدخول أو استخدم «نسيت كلمة المرور».",
      en: "An account with this email already exists. Sign in, or use “Forgot password”.",
    };
  }
  if (raw.includes("invalid login credentials")) {
    return { kind: "error", ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة.", en: "The email or password is incorrect." };
  }
  if (raw.includes("email not confirmed")) {
    return { kind: "error", ar: "لم يُفعَّل بريدك بعد. افتح رسالة التفعيل في بريدك ثم سجّل الدخول.", en: "Your email is not verified yet. Open the verification email, then sign in." };
  }
  const detail = err?.message?.trim();
  return {
    kind: "error",
    ar: detail ? `تعذر إتمام الطلب: ${detail}` : "تعذر إتمام الطلب. حاول مرة أخرى.",
    en: detail ? `The request could not be completed: ${detail}` : "The request could not be completed. Please try again.",
  };
}
