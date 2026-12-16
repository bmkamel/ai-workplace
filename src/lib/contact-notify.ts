/**
 * Contact-form email notification gate. The hook runs only when all four
 * environment variables are set; otherwise it is a safe no-op and the
 * submission is still stored and shown in the admin list.
 */
export const CONTACT_NOTIFY_ENV = ["CONTACT_NOTIFY_EMAIL", "RESEND_API_KEY", "LOVABLE_API_KEY", "RESEND_FROM_EMAIL"] as const;

export type ContactNotifyConfig = { to: string; from: string; resendKey: string; lovableKey: string };

export function contactNotifyConfig(env: Record<string, string | undefined>): ContactNotifyConfig | null {
  const to = env["CONTACT_NOTIFY_EMAIL"]?.trim();
  const resendKey = env["RESEND_API_KEY"]?.trim();
  const lovableKey = env["LOVABLE_API_KEY"]?.trim();
  const from = env["RESEND_FROM_EMAIL"]?.trim();
  if (!to || !resendKey || !lovableKey || !from) return null;
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(to)) return null;
  return { to, from, resendKey, lovableKey };
}

/** What the visitor is told. It never claims an email was sent. */
export function contactReceivedMessage(ar: boolean) {
  return ar
    ? "تم استلام رسالتك وحفظها لدى فريق BMK."
    : "Your message was received and saved for the BMK team.";
}
