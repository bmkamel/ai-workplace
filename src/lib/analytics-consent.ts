/**
 * Visitor analytics gate. Nothing is sent unless ALL of these hold:
 *   1. VITE_ANALYTICS_ENABLED === "true"
 *   2. an analytics key (and collection host) is configured
 *   3. the visitor explicitly accepted in the consent banner
 * A refusal is stored and respected. Events never carry personal data and
 * page views carry the path only (no query string or hash).
 */
export type ConsentChoice = "granted" | "denied";
export const CONSENT_STORAGE_KEY = "bmk.analytics.consent.v1";

export type AnalyticsEnv = { enabled?: string | undefined; key?: string | undefined; host?: string | undefined };

export function readAnalyticsEnv(): AnalyticsEnv {
  return {
    enabled: import.meta.env["VITE_ANALYTICS_ENABLED"] as string | undefined,
    key: import.meta.env["VITE_ANALYTICS_KEY"] as string | undefined,
    host: import.meta.env["VITE_ANALYTICS_HOST"] as string | undefined,
  };
}

/** The flag: analytics exists at all only when enabled and keyed. */
export function analyticsConfigured(env: AnalyticsEnv): boolean {
  return env.enabled === "true" && !!env.key?.trim();
}

export function canTrack(env: AnalyticsEnv, consent: ConsentChoice | null): boolean {
  return analyticsConfigured(env) && consent === "granted";
}

export function parseConsent(raw: string | null | undefined): ConsentChoice | null {
  return raw === "granted" || raw === "denied" ? raw : null;
}

export function readConsent(): ConsentChoice | null {
  try { return parseConsent(window.localStorage.getItem(CONSENT_STORAGE_KEY)); } catch { return null; }
}

export function saveConsent(choice: ConsentChoice): void {
  try { window.localStorage.setItem(CONSENT_STORAGE_KEY, choice); } catch { /* storage unavailable: treated as no consent */ }
}

const PII_KEY = /(e-?mail|name|phone|mobile|address|password|passwd|token|secret|user_?id|uid|ip|birth|national|iban|card|cv|resume)/i;

/** Drops personal-data keys and anything that is not a short primitive. */
export function stripPii(props: Record<string, unknown> | undefined): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props ?? {})) {
    if (PII_KEY.test(k)) continue;
    if (typeof v === "number" || typeof v === "boolean") out[k] = v;
    else if (typeof v === "string" && v.length <= 120 && !/@/.test(v)) out[k] = v;
  }
  return out;
}

/** Page views record the path only: no query string, no hash, no ids in search params. */
export function pageviewPath(href: string): string {
  try { return new URL(href, "https://careersimulation.org").pathname || "/"; } catch { return "/"; }
}

export type AnalyticsEvent = { event: string; properties: Record<string, string | number | boolean> };

/** Builds the event to send, or null when tracking is not allowed (the no-op case). */
export function buildEvent(env: AnalyticsEnv, consent: ConsentChoice | null, event: string, props?: Record<string, unknown>): AnalyticsEvent | null {
  if (!canTrack(env, consent)) return null;
  return { event: event.slice(0, 64), properties: stripPii(props) };
}

/** Sends one event to the configured collection host. A no-op without flag + key + host + consent. */
export function track(event: string, props?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  const env = readAnalyticsEnv();
  const built = buildEvent(env, readConsent(), event, props);
  const host = env.host?.trim();
  if (!built || !host || !/^https:\/\//.test(host)) return;
  try {
    const body = JSON.stringify({ api_key: env.key, event: built.event, properties: built.properties, timestamp: new Date().toISOString() });
    navigator.sendBeacon?.(`${host.replace(/\/$/, "")}/capture/`, new Blob([body], { type: "application/json" }));
  } catch { /* analytics must never break the app */ }
}

export function trackPageview(href: string): void {
  track("$pageview", { path: pageviewPath(href) });
}
