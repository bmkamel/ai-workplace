export type ExportFormat = "pdf" | "docx" | "xlsx" | "pptx" | "csv" | "json";

export interface ExportRequest {
  source_type: "report" | "journal" | "trial_balance" | "financial_statements" | "certificate";
  format: ExportFormat;
  title: string;
  data: unknown;
  locale: "ar" | "en";
}

export interface ExportResult {
  filename: string;
  format: ExportFormat;
  mime_type: string;
  size_estimate_kb: number;
  generated_at: string;
}

const MIME_TYPES: Record<ExportFormat, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  csv: "text/csv",
  json: "application/json",
};

export function prepareExport(request: ExportRequest): ExportResult {
  const ext = request.format;
  const sanitized = request.title.replace(/[^a-zA-Z0-9؀-ۿ _-]/g, "").slice(0, 100);
  const filename = `${sanitized}_${new Date().toISOString().slice(0, 10)}.${ext}`;
  const dataStr = JSON.stringify(request.data);
  const sizeKb = Math.ceil(dataStr.length / 1024) * (ext === "pdf" ? 3 : ext === "csv" || ext === "json" ? 1 : 2);
  return { filename, format: ext, mime_type: MIME_TYPES[ext], size_estimate_kb: sizeKb, generated_at: new Date().toISOString() };
}

export function generateCSV(headers: string[], rows: string[][]): string {
  const escape = (s: string) => s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
  return [headers.map(escape).join(","), ...rows.map(r => r.map(escape).join(","))].join("\n");
}
