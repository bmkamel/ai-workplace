// Build guard (MP-01 deployment identity): a production build must target the approved
// Supabase project. Prevents shipping a bundle wired to another database (e.g. a stale
// Lovable-managed project), which would silently split users and data.
// Local/CI test stacks on localhost are allowed. Override only with ECS_ALLOW_SUPABASE_TARGET=<ref>.
// Lovable Cloud serves the approved project through a *.lovable.cloud host; that host is accepted
// only when VITE_SUPABASE_PROJECT_ID names the approved project.
import { readFileSync, existsSync } from "node:fs";

export const APPROVED_REF = "rzobfxuqxnqwlkbejtum";

export function checkTarget(url, allowOverride, projectId) {
  if (!url) return { ok: false, reason: "VITE_SUPABASE_URL is not set" };
  let host;
  try { host = new URL(url).hostname; } catch { return { ok: false, reason: `invalid URL ${url}` }; }
  if (host === "127.0.0.1" || host === "localhost") return { ok: true, reason: "local test stack" };
  const ref = host.endsWith(".supabase.co") ? host.split(".")[0] : null;
  if (ref === APPROVED_REF) return { ok: true, reason: "approved production project" };
  if (host.endsWith(".lovable.cloud") && projectId === APPROVED_REF)
    return { ok: true, reason: "approved project via Lovable Cloud host" };
  if (allowOverride && ref === allowOverride) return { ok: true, reason: `explicit override ${ref}` };
  return { ok: false, reason: `build targets ${host}, expected ${APPROVED_REF}.supabase.co` };
}

function fromDotEnv(name) {
  if (!existsSync(".env")) return undefined;
  const m = new RegExp(`^${name}="?([^"\\n]*)"?`, "m").exec(readFileSync(".env", "utf8"));
  return m?.[1];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const url = process.env.VITE_SUPABASE_URL ?? fromDotEnv("VITE_SUPABASE_URL");
  const projectId = process.env.VITE_SUPABASE_PROJECT_ID ?? fromDotEnv("VITE_SUPABASE_PROJECT_ID");
  const r = checkTarget(url, process.env.ECS_ALLOW_SUPABASE_TARGET, projectId);
  console.log(`[verify-supabase-target] ${r.ok ? "OK" : "FAIL"}: ${r.reason}`);
  if (!r.ok) process.exit(1);
}
