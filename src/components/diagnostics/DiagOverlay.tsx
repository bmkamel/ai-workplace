// Floating diagnostics overlay — يظهر فقط عند تفعيل وضع التشخيص.
// التفعيل: ?diag=1 في الـ URL أو localStorage["bmk:diag"]="1" أو زيارة /diagnostics.
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bug, X } from "lucide-react";
import { getTelemetryLog } from "@/lib/client-telemetry";

const LS_KEY = "bmk:diag";

export function isDiagEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("diag") === "1") {
      localStorage.setItem(LS_KEY, "1");
      return true;
    }
    return localStorage.getItem(LS_KEY) === "1";
  } catch {
    return false;
  }
}

export function setDiagEnabled(on: boolean) {
  try {
    if (on) localStorage.setItem(LS_KEY, "1");
    else localStorage.removeItem(LS_KEY);
  } catch {
    /* ignore */
  }
}

export function DiagOverlay() {
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [consoleErrs, setConsoleErrs] = useState(0);

  useEffect(() => {
    setEnabled(isDiagEnabled());
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const tick = () => setCount(getTelemetryLog().length);
    tick();
    const id = window.setInterval(tick, 1500);
    const origErr = console.error;
    console.error = (...args: unknown[]) => {
      setConsoleErrs((n) => n + 1);
      origErr.apply(console, args);
    };
    return () => {
      window.clearInterval(id);
      console.error = origErr;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="fixed bottom-4 left-4 z-[9999] text-xs" dir="ltr">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-amber-200 backdrop-blur hover:bg-amber-500/25 shadow-lg"
          title="Diagnostics mode"
        >
          <Bug className="h-3.5 w-3.5" />
          <span>Diag</span>
          {(count + consoleErrs) > 0 && (
            <span className="ml-1 rounded-full bg-red-500/80 px-1.5 text-[10px] text-white">
              {count + consoleErrs}
            </span>
          )}
        </button>
      ) : (
        <div className="w-72 rounded-lg border border-amber-500/40 bg-zinc-950/95 p-3 text-zinc-100 backdrop-blur shadow-2xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 font-semibold text-amber-300">
              <Bug className="h-3.5 w-3.5" /> Diagnostics
            </div>
            <button onClick={() => setOpen(false)} className="opacity-70 hover:opacity-100">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-1 text-[11px] text-zinc-300">
            <Row k="Telemetry events" v={String(count)} />
            <Row k="console.error since open" v={String(consoleErrs)} />
            <Row k="Route" v={window.location.pathname} />
            <Row k="Viewport" v={`${window.innerWidth}×${window.innerHeight}`} />
            <Row k="UA" v={navigator.userAgent.split(") ")[0].slice(0, 40) + "…"} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/diagnostics"
              className="rounded border border-zinc-700 px-2 py-1 hover:bg-zinc-800"
              onClick={() => setOpen(false)}
            >
              Full report
            </Link>
            <button
              onClick={() => {
                setDiagEnabled(false);
                setEnabled(false);
              }}
              className="rounded border border-zinc-700 px-2 py-1 hover:bg-zinc-800"
            >
              Disable
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-zinc-500">{k}</span>
      <span className="font-mono truncate">{v}</span>
    </div>
  );
}
