// Product analytics (PostHog) — OFF by default.
//
// Nothing is sent unless ALL of these hold:
//   1. VITE_ANALYTICS_ENABLED === "true"
//   2. VITE_POSTHOG_KEY is set (publishable project key)
//   3. The visitor granted consent (localStorage "bmk:analytics-consent" === "granted")
// Optional: VITE_POSTHOG_HOST (defaults to https://eu.i.posthog.com).
//
// Privacy rules: never send email, name, CV content, assessment answers,
// free text, or payment details. sanitizeProperties() drops known PII keys
// and non-primitive values as a second line of defence.

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;

const CONSENT_KEY = "bmk:analytics-consent";
const DISTINCT_ID_KEY = "bmk:analytics-id";
const BLOCKED_KEYS = new Set([
  "email", "name", "full_name", "phone", "password", "cv", "cv_text",
  "answer", "answers", "free_text", "card", "payment", "token", "ref",
]);

export function sanitizeProperties(props: AnalyticsProperties = {}): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (BLOCKED_KEYS.has(key.toLowerCase())) continue;
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      out[key] = value;
    }
  }
  return out;
}

export function analyticsConfig(env: Record<string, string | undefined> = import.meta.env as Record<string, string | undefined>) {
  const enabled = env.VITE_ANALYTICS_ENABLED === "true";
  const key = env.VITE_POSTHOG_KEY?.trim() || "";
  const host = (env.VITE_POSTHOG_HOST?.trim() || "https://eu.i.posthog.com").replace(/\/$/, "");
  return { enabled: enabled && key.length > 0, key, host };
}

export function hasAnalyticsConsent(storage?: Pick<Storage, "getItem">): boolean {
  try {
    const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : undefined);
    return store?.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

export function analyticsEnabled(): boolean {
  return analyticsConfig().enabled;
}

export function hasAnalyticsConsentDecision(storage?: Pick<Storage, "getItem">): boolean {
  try {
    const store = storage ?? (typeof localStorage !== "undefined" ? localStorage : undefined);
    const value = store?.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied";
  } catch {
    return false;
  }
}

export function setAnalyticsConsent(granted: boolean): void {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
  } catch { /* private mode */ }
}

function distinctId(): string {
  try {
    let id = localStorage.getItem(DISTINCT_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DISTINCT_ID_KEY, id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

/** Fire-and-forget event capture. No-ops when disabled or consent is missing. */
export function track(event: string, properties: AnalyticsProperties = {}): void {
  if (typeof window === "undefined") return;
  const { enabled, key, host } = analyticsConfig();
  if (!enabled || !hasAnalyticsConsent()) return;
  const payload = {
    api_key: key,
    event,
    distinct_id: distinctId(),
    properties: { ...sanitizeProperties(properties), $lib: "bmk-web" },
    timestamp: new Date().toISOString(),
  };
  try {
    void fetch(`${host}/capture/`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => { /* analytics must never break the app */ });
  } catch { /* ignore */ }
}

export function trackPageview(path: string): void {
  // Path only — never query strings (they can carry referral codes / tokens).
  track("$pageview", { path: path.split("?")[0] });
}
