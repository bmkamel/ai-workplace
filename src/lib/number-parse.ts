/** Reads a number typed by a learner: Arabic-Indic digits, thousands separators, % and currency text are accepted. */
export function toWesternDigits(text: string): string {
  return text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\u066B/g, ".")
    .replace(/[\u066C\u060C]/g, ",");
}

export function parseLearnerNumber(raw: string | number | null | undefined): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (raw == null) return null;
  let s = toWesternDigits(String(raw)).trim();
  if (!s) return null;
  const negative = /^\(.*\)$/.test(s) || /^[-−–]/.test(s) || /[-−–]$/.test(s);
  s = s.replace(/[^\d.,]/g, "").replace(/,/g, "");
  if (!s || s === "." || (s.match(/\./g)?.length ?? 0) > 1) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

/** All numbers appearing in free text, e.g. an email body. */
export function numbersInText(text: string): number[] {
  const out: number[] = [];
  for (const m of toWesternDigits(text).matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    const n = Number(m[0].replace(/,/g, ""));
    if (Number.isFinite(n)) out.push(n);
  }
  return out;
}
