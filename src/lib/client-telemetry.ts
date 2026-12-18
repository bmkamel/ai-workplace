// Client telemetry for module-load failures + hydration mismatches.
// Captures, deduplicates, persists to sessionStorage, and forwards to
// Lovable's in-browser error pipeline + a public server endpoint.

import { reportLovableError } from "./lovable-error-reporting";

type TelemetryKind =
  | "module_load_failed"
  | "hydration_mismatch"
  | "chunk_load_error"
  | "unhandled_error"
  | "unhandled_rejection";

type TelemetryEvent = {
  kind: TelemetryKind;
  message: string;
  stack?: string;
  url?: string;
  route: string;
  userAgent: string;
  at: string;
};

const SS_KEY = "bmk:telemetry:log";
const MAX_EVENTS = 50;
const seen = new Set<string>();
let installed = false;

function readLog(): TelemetryEvent[] {
  try {
    return JSON.parse(sessionStorage.getItem(SS_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeLog(events: TelemetryEvent[]) {
  try {
    sessionStorage.setItem(SS_KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch {
    /* quota / private mode */
  }
}

export function getTelemetryLog(): TelemetryEvent[] {
  if (typeof sessionStorage === "undefined") return [];
  return readLog();
}

export function clearTelemetryLog() {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.removeItem(SS_KEY);
}

async function postToServer(ev: TelemetryEvent) {
  try {
    await fetch("/api/public/client-telemetry", {
      method: "POST",
      headers: { "content-type": "application/json" },
      // Server logs only kind + query-free route; never send message/stack/UA.
      body: JSON.stringify({ kind: ev.kind, route: ev.route.split(/[?#]/)[0] }),
      keepalive: true,
    });
  } catch {
    /* best-effort */
  }
}

function record(kind: TelemetryKind, message: string, extra: Partial<TelemetryEvent> = {}) {
  const dedupeKey = `${kind}::${message}`;
  if (seen.has(dedupeKey)) return;
  seen.add(dedupeKey);

  const ev: TelemetryEvent = {
    kind,
    message,
    route: window.location.pathname,
    userAgent: navigator.userAgent,
    at: new Date().toISOString(),
    ...extra,
  };

  // Console — visible during dev + in Lovable session replay
  // eslint-disable-next-line no-console
  console.error(`[telemetry:${kind}]`, ev);

  // Lovable in-browser error pipeline
  reportLovableError(new Error(`[${kind}] ${message}`), ev as Record<string, unknown>);

  // Persist for later inspection via getTelemetryLog()
  writeLog([...readLog(), ev]);

  // Best-effort server log
  void postToServer(ev);
}

function isModuleLoadError(msg: string): boolean {
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("error loading dynamically imported module")
  );
}

function isChunkLoadError(msg: string): boolean {
  return msg.includes("ChunkLoadError") || msg.includes("Loading chunk");
}

function isHydrationMismatch(msg: string): boolean {
  return (
    msg.includes("Hydration failed") ||
    msg.includes("server rendered HTML didn't match") ||
    msg.includes("did not match. Server:") ||
    msg.includes("Text content does not match server-rendered HTML") ||
    msg.includes("Minified React error #418") || // hydration text mismatch (prod)
    msg.includes("Minified React error #421") || // hydration suspense
    msg.includes("Minified React error #423") || // hydration error
    msg.includes("Minified React error #425")    // hydration recover
  );
}

export function installClientTelemetry() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  window.addEventListener("error", (event) => {
    const msg = String(event.message || event.error?.message || "");
    const stack = event.error?.stack;
    if (isModuleLoadError(msg) || isModuleLoadError(String(event.filename || ""))) {
      record("module_load_failed", msg, { stack, url: event.filename });
      return;
    }
    if (isChunkLoadError(msg)) {
      record("chunk_load_error", msg, { stack, url: event.filename });
      return;
    }
    record("unhandled_error", msg || "unknown error", { stack, url: event.filename });
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    const msg = reason instanceof Error ? reason.message : String(reason ?? "");
    const stack = reason instanceof Error ? reason.stack : undefined;
    if (isModuleLoadError(msg)) {
      record("module_load_failed", msg, { stack });
      return;
    }
    if (isChunkLoadError(msg)) {
      record("chunk_load_error", msg, { stack });
      return;
    }
    record("unhandled_rejection", msg || "unknown rejection", { stack });
  });

  // Hydration mismatches surface as console.error from React, not as throws.
  const originalError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    try {
      const joined = args
        .map((a) => (a instanceof Error ? a.message : typeof a === "string" ? a : ""))
        .join(" ");
      if (isHydrationMismatch(joined)) {
        const err = args.find((a): a is Error => a instanceof Error);
        record("hydration_mismatch", joined.slice(0, 500), { stack: err?.stack });
      }
    } catch {
      /* never break console.error */
    }
    originalError(...args);
  };

  // Expose for manual inspection in DevTools
  (window as unknown as { __bmkTelemetry?: unknown }).__bmkTelemetry = {
    get: getTelemetryLog,
    clear: clearTelemetryLog,
  };
}
