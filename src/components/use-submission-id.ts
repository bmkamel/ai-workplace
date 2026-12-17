import { useRef } from "react";

/**
 * One submission id per submit intent (IR-07 idempotency).
 *
 * `idFor(payload)` returns a stable UUID while the payload is unchanged, so
 * a retry after a network failure replays the original server attempt
 * instead of recording a duplicate. Editing the answer (or calling
 * `reset()` after a confirmed save) mints a fresh id for the next intent.
 * The id is an idempotency key only — ownership and grading are decided
 * server-side from the session, never from this value.
 */
export function useSubmissionId() {
  const current = useRef<{ fingerprint: string; id: string } | null>(null);
  return {
    idFor(payload: unknown): string {
      const fingerprint = JSON.stringify(payload) ?? "";
      if (!current.current || current.current.fingerprint !== fingerprint) {
        current.current = { fingerprint, id: newSubmissionId() };
      }
      return current.current.id;
    },
    reset(): void {
      current.current = null;
    },
  };
}

function newSubmissionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Non-secure-context fallback; uniqueness only, not a security token.
  const bytes = new Uint8Array(16);
  for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
