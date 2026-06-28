// Unified export helpers (Excel + PDF) for any tabular data.
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToExcel(filename: string, rows: Array<Record<string, unknown>>, sheetName = 'Sheet1') {
  if (!rows.length) return;
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportToPDF(
  filename: string,
  title: string,
  rows: Array<Record<string, unknown>>,
) {
  if (!rows.length) return;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  const headers = Object.keys(rows[0]);
  autoTable(doc, {
    startY: 22,
    head: [headers],
    body: rows.map(r => headers.map(h => String(r[h] ?? ''))),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [12, 35, 64] },
  });
  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}
