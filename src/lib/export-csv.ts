// CSV export (Excel-compatible via UTF-8 BOM). Quoting, key union and the
// spreadsheet formula-injection guard live in the pure export-engine
// (ECS-S06-12); this helper only performs the browser download.
import { buildCsv, safeExportFilename, type ExportRow } from "./export-engine";

export function exportToCSV(filename: string, rows: ExportRow[]) {
  if (!rows.length) return;
  const blob = new Blob([buildCsv(rows)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = safeExportFilename(filename, "csv");
  a.click();
  URL.revokeObjectURL(url);
}
