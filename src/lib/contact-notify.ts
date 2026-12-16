/**
 * Contact-form email notification gate. The hook runs only when the three sending
 * variables are set (the recipient defaults to info@careersimulation.org); otherwise it is a safe no-op and the
 * submission is still stored and shown in the admin list.
 */
export const CONTACT_NOTIFY_ENV = ["CONTACT_NOTIFY_EMAIL", "RESEND_API_KEY", "LOVABLE_API_KEY", "RESEND_FROM_EMAIL"] as const;

/** Recipient used when CONTACT_NOTIFY_EMAIL is unset. */
export const CONTACT_NOTIFY_DEFAULT = "info@careersimulation.org";

export type ContactNotifyConfig = { to: string; from: string; resendKey: string; lovableKey: string };

export function contactNotifyConfig(env: Record<string, string | undefined>): ContactNotifyConfig | null {
  const to = env["CONTACT_NOTIFY_EMAIL"]?.trim() || CONTACT_NOTIFY_DEFAULT;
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
