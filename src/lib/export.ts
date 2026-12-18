// Unified export helpers (Excel + PDF) for any tabular data.
// Normalisation (union of keys, formula-injection guard, valid sheet name and
// filename) lives in the pure export-engine so every format exports the same
// table and the behaviour is unit-tested (ECS-S06-12).
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { safeExportFilename, sanitizeSheetName, toTabular, type ExportRow } from "./export-engine";

export function exportToExcel(filename: string, rows: ExportRow[], sheetName = "Sheet1") {
  if (!rows.length) return;
  const { headers, matrix } = toTabular(rows);
  const ws = XLSX.utils.aoa_to_sheet([headers, ...matrix]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sanitizeSheetName(sheetName));
  XLSX.writeFile(wb, safeExportFilename(filename, "xlsx"));
}

export function exportToPDF(filename: string, title: string, rows: ExportRow[]) {
  if (!rows.length) return;
  const { headers, matrix } = toTabular(rows);
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  autoTable(doc, {
    startY: 22,
    head: [headers],
    body: matrix.map((r) => r.map((c) => String(c))),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [12, 35, 64] },
  });
  doc.save(safeExportFilename(filename, "pdf"));
}
