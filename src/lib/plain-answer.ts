/**
 * The public assistant renders answers as plain text (no HTML, by design).
 * Models still emit markdown emphasis, which showed literally as **…** in
 * the live widget (verified 2026-12-19). Strip emphasis/heading markers for
 * display only; wording itself is never altered.
 */
export function plainAnswerText(answer: string): string {
  return answer
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/(^|\s)\*([^\s*][^*]*)\*/g, "$1$2")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1");
}
