// Tabular export engine (ECS-S06-12). Pure normalisation shared by the CSV,
// Excel and PDF helpers so every format exports the same table: the union of
// keys across all rows (a key that first appears in a later row is not
// dropped), spreadsheet formula injection neutralised for text cells, and
// Excel sheet names / download filenames made valid. Numbers stay numbers;
// only text that a spreadsheet would execute is prefixed.

export type ExportRow = Record<string, unknown>;

export interface TabularData {
  headers: string[];
  /** Cell values aligned to headers; numbers remain numeric. */
  matrix: Array<Array<string | number>>;
}

function cellValue(value: unknown): string | number {
  if (value == null) return "";
  if (typeof value === "number") return Number.isFinite(value) ? value : "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "" : value.toISOString();
  return String(value);
}

/** Text a spreadsheet would treat as a formula gets an apostrophe prefix. */
export function neutraliseFormula(text: string): string {
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

export function toTabular(rows: ExportRow[]): TabularData {
  const headers: string[] = [];
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!headers.includes(key)) headers.push(key);
    }
  }
  const matrix = rows.map((row) =>
    headers.map((h) => {
      const v = cellValue(row[h]);
      return typeof v === "string" ? neutraliseFormula(v) : v;
    }),
  );
  return { headers, matrix };
}

function escapeCsvCell(value: string | number): string {
  const s = String(value);
  return /[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Excel-compatible CSV: UTF-8 BOM by default, CRLF line endings. */
export function buildCsv(rows: ExportRow[], options: { bom?: boolean } = {}): string {
  const { headers, matrix } = toTabular(rows);
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...matrix.map((r) => r.map(escapeCsvCell).join(",")),
  ];
  return `${options.bom === false ? "" : "\uFEFF"}${lines.join("\r\n")}\r\n`;
}

/** Excel sheet names: max 31 chars, none of []:*?/\ and no edge apostrophes. */
export function sanitizeSheetName(name: string): string {
  const cleaned = name
    .replace(/[[\]:*?/\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^'+|'+$/g, "")
    .slice(0, 31)
    .trim();
  return cleaned || "Sheet1";
}

/** A safe download filename carrying the extension exactly once. */
export function safeExportFilename(name: string, extension: string): string {
  const ext = extension.replace(/^\./, "").toLowerCase();
  const base = name
    .replace(/[\\/:*?"<>|\u0000-\u001F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(new RegExp(`\\.${ext}$`, "i"), "")
    .trim();
  return `${base || "export"}.${ext}`;
}
