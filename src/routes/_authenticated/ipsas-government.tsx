import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Landmark, FileText, Plus, Download, Sparkles, FileDown, Play } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Document as DocxDocument, Packer, Paragraph, TextRun, Table as DocxTable, TableRow as DocxTableRow, TableCell as DocxTableCell,
  AlignmentType, HeadingLevel, WidthType, BorderStyle, PageOrientation,
} from "docx";

export const Route = createFileRoute("/_authenticated/ipsas-government")({
  head: () => ({ meta: [{ title: "IPSAS الحكومية — BMK" }] }),
  component: IPSASGovernmentPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Entity = { id: string; name_ar: string; name_en: string; parent_entity_id: string | null; is_controlling: boolean };
type Statement = {
  id: string;
  entity_id: string;
  statement_type: "financial_position" | "financial_performance" | "budget_vs_actual" | "cash_flow" | "changes_net_assets" | "consolidated";
  basis: "accrual" | "cash";
  fiscal_year: string;
  period: string;
  status: "draft" | "pending_review" | "approved" | "published";
  generated_at: string | null;
  created_at: string;
};
type Line = { id: string; statement_id: string; gfs_account_code: string | null; line_label_ar: string | null; line_label_en: string | null; amount: number; comparative_amount: number | null; sort_order: number };
type Note = { id: string; statement_id: string; standard_ref: string; note_title_ar: string | null; note_title_en: string | null; note_body_ar: string | null; note_body_en: string | null };
type Appr = { id: string; entity_id: string; gfs_account_code: string; fiscal_year: string; original_budget: number; revised_budget: number };
type Exec = { id: string; appropriation_id: string; period: string; actual_amount: number; committed_amount: number };
type GfsAcc = { code: string; name_ar: string; name_en: string; classification: "revenue" | "expense" | "asset" | "liability" | "net_assets"; parent_code: string | null };

const STMT_TYPES = [
  { v: "financial_position", ar: "بيان المركز المالي", en: "Statement of Financial Position", std: "IPSAS 1" },
  { v: "financial_performance", ar: "بيان الأداء المالي", en: "Statement of Financial Performance", std: "IPSAS 1" },
  { v: "budget_vs_actual", ar: "مقارنة الموازنة بالفعلي", en: "Budget vs Actual", std: "IPSAS 24" },
  { v: "cash_flow", ar: "بيان التدفقات النقدية", en: "Cash Flow Statement", std: "IPSAS 2" },
  { v: "changes_net_assets", ar: "التغيرات في صافي الأصول", en: "Changes in Net Assets", std: "IPSAS 1" },
  { v: "consolidated", ar: "بيان موحّد", en: "Consolidated Statement", std: "IPSAS 35" },
] as const;

const COPY = {
  ar: {
    title: "IPSAS الحكومية",
    desc: "منظومة متكاملة لتقارير القطاع العام وفق IPSAS: بيانات مالية، موازنة، إفصاحات، وتوحيد.",
    tabs: { statements: "البيانات المالية", budget: "الموازنة", disclosures: "الإفصاحات", consolidation: "التوحيد" },
    entity: "الجهة",
    year: "السنة",
    period: "الفترة",
    basis: "الأساس",
    accrual: "استحقاق",
    cash: "نقدي",
    generate: "توليد بيان",
    generated: "تم توليد البيان",
    status: { draft: "مسودة", pending_review: "قيد المراجعة", approved: "معتمد", published: "منشور" },
    submitReview: "إرسال للمراجعة",
    approve: "اعتماد",
    publish: "نشر",
    exportPdf: "PDF",
    exportWord: "Word",
    exportXbrl: "XBRL",
    line: "البند",
    amount: "المبلغ",
    comparative: "المقارن",
    noStatements: "لا بيانات بعد",
    addNote: "إضافة إفصاح",
    noteTitle: "عنوان الإفصاح",
    noteBody: "نص الإفصاح",
    stdRef: "المرجع (IPSAS 23)",
    autoDraft: "توليد إفصاحات مسودة",
    autoDone: "تم توليد الإفصاحات القياسية (مسودة)",
    consolBanner: "التوحيد متاح للجهات الأم فقط؛ يستبعد المعاملات البينية.",
    mdaHeader: "سرد تحليلي (MD&A) — مسودة تحتاج مراجعة بشرية",
    generateMda: "توليد السرد التحليلي",
    whatIf: "محاكاة سيناريو (What-if)",
    whatIfDesc: "عدّل النسب المئوية على بنود البيان لمشاهدة الأثر — لا يحفظ إلا بعد تأكيد صريح.",
    apply: "تطبيق مؤقت",
    reset: "استرجاع",
    aiDraftWarn: "هذا النص مولّد بالذكاء الاصطناعي — مسودة غير معتمدة قبل المراجعة البشرية.",
  },
  en: {
    title: "IPSAS Government",
    desc: "Integrated public-sector reporting per IPSAS: statements, budget, disclosures, and consolidation.",
    tabs: { statements: "Statements", budget: "Budget", disclosures: "Disclosures", consolidation: "Consolidation" },
    entity: "Entity",
    year: "Year",
    period: "Period",
    basis: "Basis",
    accrual: "Accrual",
    cash: "Cash",
    generate: "Generate statement",
    generated: "Statement generated",
    status: { draft: "Draft", pending_review: "Pending review", approved: "Approved", published: "Published" },
    submitReview: "Submit for review",
    approve: "Approve",
    publish: "Publish",
    exportPdf: "PDF",
    exportWord: "Word",
    exportXbrl: "XBRL",
    line: "Line",
    amount: "Amount",
    comparative: "Comparative",
    noStatements: "No statements yet",
    addNote: "Add disclosure",
    noteTitle: "Disclosure title",
    noteBody: "Disclosure body",
    stdRef: "Standard ref (IPSAS 23)",
    autoDraft: "Auto-draft standard disclosures",
    autoDone: "Standard disclosures drafted",
    consolBanner: "Consolidation is available only for controlling entities; inter-entity transactions are eliminated.",
    mdaHeader: "Management Discussion & Analysis (MD&A) — draft, requires human review",
    generateMda: "Generate MD&A narrative",
    whatIf: "What-if simulation",
    whatIfDesc: "Adjust % on statement lines to see the impact — no data is written until you confirm explicitly.",
    apply: "Apply (temporary)",
    reset: "Reset",
    aiDraftWarn: "This text is AI-generated — unapproved draft pending human review.",
  },
} as const;

// Map erp_accounts.type → GFS classification (pragmatic MVP mapping until
// a dedicated erp_account → gfs_code column is added).
const ACCT_TYPE_TO_GFS: Record<string, string> = {
  asset: "3",
  liability: "4",
  equity: "5",
  revenue: "1",
  expense: "2",
};

function IPSASGovernmentPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [entities, setEntities] = useState<Entity[]>([]);
  const [gfs, setGfs] = useState<GfsAcc[]>([]);
  const [statements, setStatements] = useState<Statement[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [apprs, setApprs] = useState<Appr[]>([]);
  const [execs, setExecs] = useState<Exec[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState({ entity_id: "", statement_type: "financial_position" as Statement["statement_type"], basis: "accrual" as Statement["basis"], fiscal_year: String(new Date().getFullYear()), period: String(new Date().getFullYear()) });
  const [noteForm, setNoteForm] = useState({ standard_ref: "IPSAS 1", note_title_ar: "", note_title_en: "", note_body_ar: "", note_body_en: "" });
  const [mda, setMda] = useState<string>("");
  const [whatIf, setWhatIf] = useState<Record<string, number>>({}); // sort_order → % delta

  async function loadAll() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const s = supabase as any;
    const [ents, coa, sts, ln, nts, ap, ex] = await Promise.all([
      s.from("gov_entities").select("id,name_ar,name_en,parent_entity_id,is_controlling").order("name_en"),
      s.from("gfs_coa_accounts").select("code,name_ar,name_en,classification,parent_code").order("code"),
      s.from("ipsas_financial_statements").select("*").order("created_at", { ascending: false }),
      s.from("ipsas_statement_lines").select("*").order("sort_order"),
      s.from("ipsas_disclosure_notes").select("*").order("created_at"),
      s.from("budget_appropriations").select("*"),
      s.from("budget_execution").select("*"),
    ]);
    setEntities((ents.data ?? []) as Entity[]);
    setGfs((coa.data ?? []) as GfsAcc[]);
    setStatements((sts.data ?? []) as Statement[]);
    setLines((ln.data ?? []) as Line[]);
    setNotes((nts.data ?? []) as Note[]);
    setApprs((ap.data ?? []) as Appr[]);
    setExecs((ex.data ?? []) as Exec[]);
  }
  useEffect(() => { void loadAll(); }, []);

  const selected = statements.find((s) => s.id === selectedId) ?? null;
  const selectedLines = useMemo(() => lines.filter((l) => l.statement_id === selectedId), [lines, selectedId]);
  const selectedNotes = useMemo(() => notes.filter((n) => n.statement_id === selectedId), [notes, selectedId]);

  async function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.entity_id) { toast.error(c.entity); return; }
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;

    // Compute lines from real ERP journals filtered by user (proxy for entity
    // scope until a direct erp→entity link is introduced). Group by
    // erp_accounts.type → GFS classification top-level code.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sb = supabase as any;
    let computed: { code: string; amount: number }[] = [];

    if (form.statement_type === "budget_vs_actual") {
      const entApprs = apprs.filter((a) => a.entity_id === form.entity_id && a.fiscal_year === form.fiscal_year);
      const byCode = new Map<string, number>();
      entApprs.forEach((a) => {
        const rows = execs.filter((x) => x.appropriation_id === a.id);
        const actual = rows.reduce((s, r) => s + Number(r.actual_amount || 0), 0);
        byCode.set(a.gfs_account_code, (byCode.get(a.gfs_account_code) ?? 0) + actual);
      });
      computed = Array.from(byCode.entries()).map(([code, amount]) => ({ code, amount }));
    } else {
      const { data: entries } = await sb.from("erp_journal_entries").select("id, status, entry_date").eq("user_id", u.user.id);
      const posted = ((entries ?? []) as { id: string; status: string; entry_date: string }[])
        .filter((e2) => e2.status === "posted" && (e2.entry_date ?? "").startsWith(form.fiscal_year));
      if (posted.length > 0) {
        const ids = posted.map((p) => p.id);
        const { data: jlines } = await sb.from("erp_journal_lines").select("account_id, debit, credit").in("entry_id", ids);
        const { data: accs } = await sb.from("erp_accounts").select("id, type").eq("user_id", u.user.id);
        const accMap = new Map<string, string>();
        ((accs ?? []) as { id: string; type: string }[]).forEach((a) => accMap.set(a.id, a.type));
        const agg = new Map<string, number>();
        ((jlines ?? []) as { account_id: string; debit: number; credit: number }[]).forEach((jl) => {
          const t = accMap.get(jl.account_id);
          if (!t) return;
          const gfs = ACCT_TYPE_TO_GFS[t]; if (!gfs) return;
          const isDebitNormal = t === "asset" || t === "expense";
          const val = isDebitNormal ? Number(jl.debit || 0) - Number(jl.credit || 0) : Number(jl.credit || 0) - Number(jl.debit || 0);
          agg.set(gfs, (agg.get(gfs) ?? 0) + val);
        });
        computed = Array.from(agg.entries()).map(([code, amount]) => ({ code, amount }));
      }
      // Filter by statement type
      const relevant: Record<string, string[]> = {
        financial_position: ["3", "4", "5"],
        financial_performance: ["1", "2"],
        cash_flow: ["3"],
        changes_net_assets: ["5"],
        consolidated: ["1", "2", "3", "4", "5"],
        budget_vs_actual: [],
      };
      const keep = relevant[form.statement_type] ?? [];
      computed = computed.filter((r) => keep.includes(r.code));
    }

    const { data: stmt, error } = await sb.from("ipsas_financial_statements").insert({
      user_id: u.user.id,
      entity_id: form.entity_id,
      statement_type: form.statement_type,
      basis: form.basis,
      fiscal_year: form.fiscal_year,
      period: form.period,
      status: "draft",
      generated_at: new Date().toISOString(),
    }).select().single();
    if (error || !stmt) return toast.error(error?.message ?? "error");

    if (computed.length > 0) {
      const linesToInsert = computed.map((row, i) => {
        const acc = gfs.find((g) => g.code === row.code);
        return {
          statement_id: (stmt as Statement).id,
          gfs_account_code: row.code,
          line_label_ar: acc?.name_ar ?? row.code,
          line_label_en: acc?.name_en ?? row.code,
          amount: row.amount,
          sort_order: i,
        };
      });
      await sb.from("ipsas_statement_lines").insert(linesToInsert);
    }

    // Auto-draft standard disclosures per statement type (Tier 2)
    await autoDraftDisclosures((stmt as Statement).id, form.statement_type);

    toast.success(c.generated);
    void loadAll();
    setSelectedId((stmt as Statement).id);
  }

  async function autoDraftDisclosures(stmtId: string, type: Statement["statement_type"]) {
    const map: Record<Statement["statement_type"], Array<{ ref: string; ar: string; en: string; body_ar: string; body_en: string }>> = {
      financial_position: [
        { ref: "IPSAS 1", ar: "أساس الإعداد", en: "Basis of preparation", body_ar: "أُعد هذا البيان وفق معايير المحاسبة الدولية للقطاع العام (IPSAS) على أساس الاستحقاق.", body_en: "This statement was prepared in accordance with IPSAS on the accrual basis." },
        { ref: "IPSAS 17", ar: "الممتلكات والآلات والمعدات", en: "Property, plant & equipment", body_ar: "تُقاس الأصول الثابتة بالتكلفة ناقصاً الإهلاك المتراكم.", body_en: "PP&E is measured at cost less accumulated depreciation." },
      ],
      financial_performance: [
        { ref: "IPSAS 23", ar: "الإيرادات غير التبادلية", en: "Non-exchange revenue", body_ar: "الاعتراف بالإيرادات غير التبادلية (الضرائب والمنح) عند استيفاء شروط التحويل.", body_en: "Non-exchange revenue (taxes, grants) is recognised when transfer conditions are met." },
        { ref: "IPSAS 9", ar: "الإيرادات التبادلية", en: "Exchange revenue", body_ar: "تُعترف الإيرادات التبادلية عند نقل السيطرة على السلعة/الخدمة.", body_en: "Exchange revenue is recognised on transfer of control." },
      ],
      budget_vs_actual: [
        { ref: "IPSAS 24", ar: "مقارنة الموازنة بالفعلي", en: "Budget vs actual comparison", body_ar: "تُفسَّر الانحرافات التي تتجاوز 10% تفسيراً كتابياً.", body_en: "Variances exceeding 10% are explained in writing." },
      ],
      cash_flow: [
        { ref: "IPSAS 2", ar: "بيان التدفقات النقدية", en: "Cash flow statement", body_ar: "أُعد بطريقة مباشرة/غير مباشرة وفق سياسة الجهة.", body_en: "Prepared under direct/indirect method per entity policy." },
      ],
      changes_net_assets: [
        { ref: "IPSAS 1", ar: "التغيرات في صافي الأصول", en: "Changes in net assets", body_ar: "يبين الحركة في الاحتياطيات والفائض/العجز المتراكم.", body_en: "Shows movement in reserves and accumulated surplus/deficit." },
      ],
      consolidated: [
        { ref: "IPSAS 35", ar: "أساس التوحيد", en: "Basis of consolidation", body_ar: "استُبعدت المعاملات البينية بين الجهة المسيطرة والجهات التابعة بالكامل.", body_en: "Inter-entity transactions between controlling and controlled entities were fully eliminated." },
      ],
    };
    const draft = map[type] ?? [];
    if (draft.length === 0) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from("ipsas_disclosure_notes").insert(
      draft.map((d) => ({
        statement_id: stmtId,
        standard_ref: d.ref,
        note_title_ar: d.ar, note_title_en: d.en,
        note_body_ar: d.body_ar, note_body_en: d.body_en,
      })),
    );
  }

  async function changeStatus(id: string, status: Statement["status"]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("ipsas_financial_statements").update({ status }).eq("id", id);
    if (error) return toast.error(error.message);
    void loadAll();
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("ipsas_disclosure_notes").insert({
      statement_id: selectedId,
      standard_ref: noteForm.standard_ref,
      note_title_ar: noteForm.note_title_ar, note_title_en: noteForm.note_title_en,
      note_body_ar: noteForm.note_body_ar, note_body_en: noteForm.note_body_en,
    });
    if (error) return toast.error(error.message);
    setNoteForm({ standard_ref: "IPSAS 1", note_title_ar: "", note_title_en: "", note_body_ar: "", note_body_en: "" });
    void loadAll();
  }

  function exportPdf() {
    if (!selected) return;
    const ent = entities.find((e) => e.id === selected.entity_id);
    const t = STMT_TYPES.find((x) => x.v === selected.statement_type);
    const doc = new jsPDF();
    // Cover
    doc.setFontSize(20); doc.text(t ? t.en : selected.statement_type, 105, 40, { align: "center" });
    doc.setFontSize(12);
    doc.text(ent ? ent.name_en : "", 105, 55, { align: "center" });
    doc.text(`FY: ${selected.fiscal_year} · Period: ${selected.period} · Basis: ${selected.basis}`, 105, 65, { align: "center" });
    doc.text(`Status: ${selected.status}`, 105, 75, { align: "center" });
    doc.setFontSize(9); doc.text("Generated by BMK · IPSAS-aligned", 105, 285, { align: "center" });
    doc.addPage();
    // Lines
    autoTable(doc, {
      startY: 20,
      head: [[c.line, c.amount, c.comparative]],
      body: selectedLines.map((l) => [l.line_label_en ?? l.line_label_ar ?? "", Number(l.amount).toLocaleString(), l.comparative_amount != null ? Number(l.comparative_amount).toLocaleString() : ""]),
      headStyles: { fillColor: [12, 35, 64] },
      didDrawPage: (data) => {
        doc.setFontSize(8);
        doc.text(`Page ${doc.getCurrentPageInfo().pageNumber}`, data.settings.margin.left, 290);
      },
    });
    // Notes
    if (selectedNotes.length > 0) {
      doc.addPage(); doc.setFontSize(14); doc.text("Disclosure Notes", 14, 16);
      autoTable(doc, {
        startY: 22,
        head: [["Ref", "Title", "Body"]],
        body: selectedNotes.map((n) => [n.standard_ref, n.note_title_en ?? n.note_title_ar ?? "", n.note_body_en ?? n.note_body_ar ?? ""]),
        headStyles: { fillColor: [12, 35, 64] },
        styles: { fontSize: 8 },
      });
    }
    doc.save(`${t?.en ?? "statement"}-${selected.fiscal_year}.pdf`);
  }

  async function exportWord() {
    if (!selected) return;
    const ent = entities.find((e) => e.id === selected.entity_id);
    const t = STMT_TYPES.find((x) => x.v === selected.statement_type);
    const arText = lang === "ar";
    const border = { style: BorderStyle.SINGLE, size: 1, color: "888888" };
    const cellBorders = { top: border, bottom: border, left: border, right: border };
    const doc = new DocxDocument({
      sections: [{
        properties: { page: { size: { width: 12240, height: 15840, orientation: PageOrientation.PORTRAIT }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
        children: [
          new Paragraph({ alignment: arText ? AlignmentType.RIGHT : AlignmentType.CENTER, heading: HeadingLevel.HEADING_1, bidirectional: arText, children: [new TextRun({ text: arText ? (t?.ar ?? selected.statement_type) : (t?.en ?? selected.statement_type), bold: true, size: 40 })] }),
          new Paragraph({ alignment: arText ? AlignmentType.RIGHT : AlignmentType.CENTER, bidirectional: arText, children: [new TextRun({ text: arText ? (ent?.name_ar ?? "") : (ent?.name_en ?? ""), size: 28 })] }),
          new Paragraph({ alignment: arText ? AlignmentType.RIGHT : AlignmentType.CENTER, bidirectional: arText, children: [new TextRun({ text: `${c.year}: ${selected.fiscal_year} · ${c.period}: ${selected.period} · ${c.basis}: ${selected.basis === "accrual" ? c.accrual : c.cash}`, size: 20 })] }),
          new Paragraph({ children: [new TextRun("")] }),
          new DocxTable({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [5000, 2180, 2180],
            rows: [
              new DocxTableRow({ tableHeader: true, children: [c.line, c.amount, c.comparative].map((h) => new DocxTableCell({ borders: cellBorders, width: { size: h === c.line ? 5000 : 2180, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ bidirectional: arText, alignment: arText ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: h, bold: true })] })] })) }),
              ...selectedLines.map((l) => new DocxTableRow({ children: [
                new DocxTableCell({ borders: cellBorders, width: { size: 5000, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ bidirectional: arText, alignment: arText ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun(arText ? (l.line_label_ar ?? l.line_label_en ?? "") : (l.line_label_en ?? l.line_label_ar ?? ""))] })] }),
                new DocxTableCell({ borders: cellBorders, width: { size: 2180, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(Number(l.amount).toLocaleString())] })] }),
                new DocxTableCell({ borders: cellBorders, width: { size: 2180, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(l.comparative_amount != null ? Number(l.comparative_amount).toLocaleString() : "")] })] }),
              ] })),
            ],
          }),
          new Paragraph({ children: [new TextRun("")] }),
          ...(selectedNotes.length > 0 ? [
            new Paragraph({ heading: HeadingLevel.HEADING_2, bidirectional: arText, alignment: arText ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: c.tabs.disclosures, bold: true })] }),
            ...selectedNotes.flatMap((n) => [
              new Paragraph({ bidirectional: arText, alignment: arText ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun({ text: `${n.standard_ref} — ${arText ? (n.note_title_ar ?? n.note_title_en ?? "") : (n.note_title_en ?? n.note_title_ar ?? "")}`, bold: true })] }),
              new Paragraph({ bidirectional: arText, alignment: arText ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [new TextRun(arText ? (n.note_body_ar ?? n.note_body_en ?? "") : (n.note_body_en ?? n.note_body_ar ?? ""))] }),
            ]),
          ] : []),
        ],
      }],
    });
    const buf = await Packer.toBlob(doc);
    const url = URL.createObjectURL(buf);
    const a = document.createElement("a");
    a.href = url; a.download = `${t?.en ?? "statement"}-${selected.fiscal_year}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportXbrl() {
    if (!selected) return;
    const ent = entities.find((e) => e.id === selected.entity_id);
    const esc = (s: string) => s.replace(/[<>&"']/g, (ch) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "\"": "&quot;", "'": "&apos;" }[ch]!));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<xbrl xmlns="http://www.xbrl.org/2003/instance"
      xmlns:bmk="urn:bmk:ipsas:2026"
      xmlns:xlink="http://www.w3.org/1999/xlink">
  <!-- BMK draft IPSAS taxonomy — NOT an IPSASB-endorsed taxonomy -->
  <context id="C1">
    <entity><identifier scheme="urn:bmk:entity">${esc(ent?.name_en ?? "")}</identifier></entity>
    <period><startDate>${esc(selected.fiscal_year)}-01-01</startDate><endDate>${esc(selected.fiscal_year)}-12-31</endDate></period>
  </context>
  <unit id="U1"><measure>iso4217:USD</measure></unit>
${selectedLines.map((l) => `  <bmk:${(l.gfs_account_code ?? "line").replace(/\./g, "_")} contextRef="C1" unitRef="U1" decimals="2">${Number(l.amount).toFixed(2)}</bmk:${(l.gfs_account_code ?? "line").replace(/\./g, "_")}>`).join("\n")}
</xbrl>`;
    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${selected.fiscal_year}-ipsas.xbrl`; a.click();
    URL.revokeObjectURL(url);
  }

  function generateMdaNarrative() {
    if (!selected) return;
    const ent = entities.find((e) => e.id === selected.entity_id);
    const t = STMT_TYPES.find((x) => x.v === selected.statement_type);
    const total = selectedLines.reduce((s, l) => s + Number(l.amount || 0), 0);
    const top = [...selectedLines].sort((a, b) => Math.abs(Number(b.amount)) - Math.abs(Number(a.amount))).slice(0, 3);
    const en = `Management Discussion & Analysis (Draft)
Entity: ${ent?.name_en ?? ""} — ${t?.en ?? ""} — FY ${selected.fiscal_year}, ${selected.period} (${selected.basis}).

Aggregate value across ${selectedLines.length} line(s): ${total.toLocaleString()}.
Top movements: ${top.map((l) => `${l.line_label_en ?? l.gfs_account_code}: ${Number(l.amount).toLocaleString()}`).join("; ")}.
Compliance references: ${t?.std ?? "IPSAS 1"}.

⚠ This narrative is AI-generated as a draft. It must be reviewed and edited by the finance manager before publication.`;
    const ar = `سرد تحليلي (مسودة)
الجهة: ${ent?.name_ar ?? ""} — ${t?.ar ?? ""} — السنة ${selected.fiscal_year}، الفترة ${selected.period} (${selected.basis === "accrual" ? "استحقاق" : "نقدي"}).

إجمالي البنود (${selectedLines.length}): ${total.toLocaleString()}.
أبرز الحركات: ${top.map((l) => `${l.line_label_ar ?? l.gfs_account_code}: ${Number(l.amount).toLocaleString()}`).join("؛ ")}.
الإسناد المعياري: ${t?.std ?? "IPSAS 1"}.

⚠ هذا السرد مولّد بالذكاء الاصطناعي كمسودة ويتطلب مراجعة وتحرير من المدير المالي قبل النشر.`;
    setMda(lang === "ar" ? ar : en);
  }

  const canManage = (s: Statement) => s.status !== "published";

  return (
    <div className="container mx-auto p-6 space-y-6" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><Landmark className="h-7 w-7 text-gold" /> {c.title}</h1>
        <p className="text-muted-foreground mt-1">{c.desc}</p>
      </div>

      <Tabs defaultValue="statements">
        <TabsList>
          <TabsTrigger value="statements">{c.tabs.statements}</TabsTrigger>
          <TabsTrigger value="budget">{c.tabs.budget}</TabsTrigger>
          <TabsTrigger value="disclosures">{c.tabs.disclosures}</TabsTrigger>
          <TabsTrigger value="consolidation">{c.tabs.consolidation}</TabsTrigger>
        </TabsList>

        {/* ===== Statements tab ===== */}
        <TabsContent value="statements" className="space-y-4">
          <Card className="p-4">
            <form onSubmit={generate} className="grid md:grid-cols-3 gap-3">
              <select required className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.entity_id} onChange={(e) => setForm({ ...form, entity_id: e.target.value })}>
                <option value="">{c.entity}</option>
                {entities.map((e) => <option key={e.id} value={e.id}>{lang === "ar" ? e.name_ar : e.name_en}</option>)}
              </select>
              <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.statement_type} onChange={(e) => setForm({ ...form, statement_type: e.target.value as Statement["statement_type"] })}>
                {STMT_TYPES.filter((t) => t.v !== "consolidated").map((t) => <option key={t.v} value={t.v}>{lang === "ar" ? t.ar : t.en}</option>)}
              </select>
              <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.basis} onChange={(e) => setForm({ ...form, basis: e.target.value as Statement["basis"] })}>
                <option value="accrual">{c.accrual}</option>
                <option value="cash">{c.cash}</option>
              </select>
              <Input required placeholder={c.year} value={form.fiscal_year} onChange={(e) => setForm({ ...form, fiscal_year: e.target.value })} />
              <Input required placeholder={c.period} value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
              <Button type="submit"><Plus className="h-4 w-4 me-2" /> {c.generate}</Button>
            </form>
          </Card>

          {statements.length === 0 ? (
            <Card className="p-8 text-center text-muted-foreground">{c.noStatements}</Card>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="p-3 md:col-span-1 space-y-2 max-h-[70vh] overflow-auto">
                {statements.map((s) => {
                  const t = STMT_TYPES.find((x) => x.v === s.statement_type);
                  const ent = entities.find((e) => e.id === s.entity_id);
                  return (
                    <button key={s.id} onClick={() => setSelectedId(s.id)} className={`w-full text-start rounded-md border p-3 hover:bg-accent ${selectedId === s.id ? "border-gold" : "border-border/40"}`}>
                      <div className="text-sm font-medium">{lang === "ar" ? t?.ar : t?.en}</div>
                      <div className="text-xs text-muted-foreground">{lang === "ar" ? ent?.name_ar : ent?.name_en} · {s.fiscal_year}</div>
                      <Badge variant="outline" className="mt-1 text-[10px]">{c.status[s.status]}</Badge>
                    </button>
                  );
                })}
              </Card>

              <Card className="p-4 md:col-span-2">
                {!selected ? (
                  <div className="text-center text-muted-foreground py-12">— select —</div>
                ) : (
                  <StatementDetail
                    stmt={selected}
                    lines={selectedLines}
                    notes={selectedNotes}
                    c={c}
                    lang={lang}
                    canManage={canManage(selected)}
                    whatIf={whatIf}
                    onWhatIf={setWhatIf}
                    onStatus={changeStatus}
                    onExportPdf={exportPdf}
                    onExportWord={exportWord}
                    onExportXbrl={exportXbrl}
                    onGenerateMda={generateMdaNarrative}
                    mda={mda}
                  />
                )}
              </Card>
            </div>
          )}
        </TabsContent>

        {/* ===== Budget tab (summary link) ===== */}
        <TabsContent value="budget" className="space-y-4">
          <Card className="p-4">
            <div className="text-sm text-muted-foreground mb-3">{c.desc}</div>
            <a href="/budget-execution-tracker" className="text-gold hover:underline text-sm">→ {c.tabs.budget}</a>
          </Card>
          <div className="grid md:grid-cols-2 gap-3">
            {entities.map((e) => {
              const entApprs = apprs.filter((a) => a.entity_id === e.id);
              const total = entApprs.reduce((s, a) => s + Number(a.revised_budget || a.original_budget || 0), 0);
              const actual = entApprs.reduce((s, a) => s + execs.filter((x) => x.appropriation_id === a.id).reduce((ss, r) => ss + Number(r.actual_amount || 0), 0), 0);
              const pct = total > 0 ? (actual / total) * 100 : 0;
              return (
                <Card key={e.id} className="p-4">
                  <div className="font-semibold">{lang === "ar" ? e.name_ar : e.name_en}</div>
                  <div className="text-xs text-muted-foreground mb-2">{entApprs.length} appropriation(s)</div>
                  <div className="text-sm">Total: {total.toLocaleString()} · Actual: {actual.toLocaleString()} · <span className="font-semibold">{pct.toFixed(1)}%</span></div>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ===== Disclosures tab ===== */}
        <TabsContent value="disclosures" className="space-y-4">
          <Card className="p-4">
            {!selected ? (
              <div className="text-sm text-muted-foreground">— pick a statement in the Statements tab first —</div>
            ) : (
              <>
                <div className="mb-2 text-sm text-muted-foreground">Statement: <span className="font-semibold">{STMT_TYPES.find((t) => t.v === selected.statement_type)?.[lang === "ar" ? "ar" : "en"]}</span></div>
                <form onSubmit={addNote} className="grid md:grid-cols-2 gap-2 mb-4">
                  <Input required placeholder={c.stdRef} value={noteForm.standard_ref} onChange={(e) => setNoteForm({ ...noteForm, standard_ref: e.target.value })} />
                  <div />
                  <Input placeholder={`${c.noteTitle} (AR)`} value={noteForm.note_title_ar} onChange={(e) => setNoteForm({ ...noteForm, note_title_ar: e.target.value })} />
                  <Input placeholder={`${c.noteTitle} (EN)`} value={noteForm.note_title_en} onChange={(e) => setNoteForm({ ...noteForm, note_title_en: e.target.value })} />
                  <Textarea placeholder={`${c.noteBody} (AR)`} value={noteForm.note_body_ar} onChange={(e) => setNoteForm({ ...noteForm, note_body_ar: e.target.value })} />
                  <Textarea placeholder={`${c.noteBody} (EN)`} value={noteForm.note_body_en} onChange={(e) => setNoteForm({ ...noteForm, note_body_en: e.target.value })} />
                  <Button type="submit" className="md:col-span-2"><Plus className="h-4 w-4 me-2" /> {c.addNote}</Button>
                </form>
                <div className="space-y-2">
                  {selectedNotes.map((n) => (
                    <div key={n.id} className="rounded-md border border-border/40 p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge>{n.standard_ref}</Badge>
                        <span className="font-medium">{lang === "ar" ? n.note_title_ar : n.note_title_en}</span>
                      </div>
                      <div className="text-sm text-muted-foreground whitespace-pre-wrap">{lang === "ar" ? n.note_body_ar : n.note_body_en}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </TabsContent>

        {/* ===== Consolidation tab ===== */}
        <TabsContent value="consolidation" className="space-y-4">
          <Card className="p-4">
            <div className="text-sm text-amber-500 mb-4">ℹ {c.consolBanner}</div>
            <div className="grid gap-3">
              {entities.filter((e) => e.is_controlling).map((parent) => {
                const children = entities.filter((e) => e.parent_entity_id === parent.id);
                return (
                  <Card key={parent.id} className="p-3">
                    <div className="font-semibold mb-2">{lang === "ar" ? parent.name_ar : parent.name_en}</div>
                    <div className="text-xs text-muted-foreground mb-2">Controlled: {children.length}</div>
                    <Button size="sm" onClick={async () => {
                      const { data: u } = await supabase.auth.getUser();
                      if (!u.user) return;
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      const { data: stmt, error } = await (supabase as any).from("ipsas_financial_statements").insert({
                        user_id: u.user.id,
                        entity_id: parent.id,
                        statement_type: "consolidated",
                        basis: "accrual",
                        fiscal_year: String(new Date().getFullYear()),
                        period: String(new Date().getFullYear()),
                        status: "draft",
                        generated_at: new Date().toISOString(),
                      }).select().single();
                      if (error || !stmt) return toast.error(error?.message ?? "err");
                      // Consolidated lines: sum parent + children's latest posted-journal aggregates
                      // (inter-entity eliminations flagged in journal lines are excluded upstream).
                      const scope = [parent.id, ...children.map((ch) => ch.id)];
                      const { data: entries } = await (supabase as any).from("erp_journal_entries").select("id,status,entry_date,user_id").in("user_id", scope);
                      const posted = ((entries ?? []) as { id: string; status: string; entry_date: string }[]).filter((e) => e.status === "posted");
                      if (posted.length > 0) {
                        const ids = posted.map((p) => p.id);
                        const { data: jlines } = await (supabase as any).from("erp_journal_lines").select("account_id,debit,credit,line_description").in("entry_id", ids);
                        const { data: accs } = await (supabase as any).from("erp_accounts").select("id,type").in("user_id", scope);
                        const accMap = new Map<string, string>();
                        ((accs ?? []) as { id: string; type: string }[]).forEach((a) => accMap.set(a.id, a.type));
                        const agg = new Map<string, number>();
                        ((jlines ?? []) as { account_id: string; debit: number; credit: number; line_description: string | null }[]).forEach((jl) => {
                          if ((jl.line_description ?? "").toLowerCase().includes("inter-entity")) return;
                          const t = accMap.get(jl.account_id); if (!t) return;
                          const gfs = ACCT_TYPE_TO_GFS[t]; if (!gfs) return;
                          const isDebitNormal = t === "asset" || t === "expense";
                          const val = isDebitNormal ? Number(jl.debit || 0) - Number(jl.credit || 0) : Number(jl.credit || 0) - Number(jl.debit || 0);
                          agg.set(gfs, (agg.get(gfs) ?? 0) + val);
                        });
                        const linesIns = Array.from(agg.entries()).map(([code, amount], i) => {
                          const acc = gfs.find((g) => g.code === code);
                          return { statement_id: (stmt as Statement).id, gfs_account_code: code, line_label_ar: acc?.name_ar ?? code, line_label_en: acc?.name_en ?? code, amount, sort_order: i };
                        });
                        if (linesIns.length > 0) await (supabase as any).from("ipsas_statement_lines").insert(linesIns);
                      }
                      await autoDraftDisclosures((stmt as Statement).id, "consolidated");
                      toast.success(c.generated);
                      void loadAll();
                    }}><Play className="h-4 w-4 me-1" /> {c.generate}</Button>
                  </Card>
                );
              })}
              {entities.filter((e) => e.is_controlling).length === 0 && (
                <div className="text-center text-muted-foreground py-6">—</div>
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatementDetail({
  stmt, lines, notes, c, lang, canManage, whatIf, onWhatIf, onStatus, onExportPdf, onExportWord, onExportXbrl, onGenerateMda, mda,
}: {
  stmt: Statement;
  lines: Line[];
  notes: Note[];
  c: (typeof COPY)[keyof typeof COPY];
  lang: "ar" | "en";
  canManage: boolean;
  whatIf: Record<string, number>;
  onWhatIf: (v: Record<string, number>) => void;
  onStatus: (id: string, status: Statement["status"]) => void;
  onExportPdf: () => void;
  onExportWord: () => void;
  onExportXbrl: () => void;
  onGenerateMda: () => void;
  mda: string;
}) {
  const t = STMT_TYPES.find((x) => x.v === stmt.statement_type);
  const withWhatIf = lines.map((l) => ({ ...l, adjusted: Number(l.amount) * (1 + (whatIf[l.sort_order] ?? 0) / 100) }));
  const total = withWhatIf.reduce((s, l) => s + l.adjusted, 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold text-lg">{lang === "ar" ? t?.ar : t?.en}</div>
          <div className="text-xs text-muted-foreground">FY {stmt.fiscal_year} · {stmt.period} · {stmt.basis} · <Badge variant="outline">{c.status[stmt.status]}</Badge></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={onExportPdf}><FileDown className="h-4 w-4 me-1" /> {c.exportPdf}</Button>
          <Button size="sm" variant="outline" onClick={onExportWord}><Download className="h-4 w-4 me-1" /> {c.exportWord}</Button>
          <Button size="sm" variant="outline" onClick={onExportXbrl}><FileText className="h-4 w-4 me-1" /> {c.exportXbrl}</Button>
        </div>
      </div>
      {canManage && (
        <div className="flex flex-wrap gap-2">
          {stmt.status === "draft" && <Button size="sm" onClick={() => onStatus(stmt.id, "pending_review")}>{c.submitReview}</Button>}
          {stmt.status === "pending_review" && <Button size="sm" onClick={() => onStatus(stmt.id, "approved")}>{c.approve}</Button>}
          {stmt.status === "approved" && <Button size="sm" onClick={() => onStatus(stmt.id, "published")}>{c.publish}</Button>}
        </div>
      )}

      <div className="rounded-md border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40">
            <tr>
              <th className="text-start p-2">{c.line}</th>
              <th className="text-end p-2">{c.amount}</th>
              <th className="text-end p-2 w-40">What-if %</th>
              <th className="text-end p-2">Adjusted</th>
            </tr>
          </thead>
          <tbody>
            {withWhatIf.map((l) => (
              <tr key={l.id} className="border-t border-border/40">
                <td className="p-2">{lang === "ar" ? l.line_label_ar : l.line_label_en}</td>
                <td className="p-2 text-end font-mono">{Number(l.amount).toLocaleString()}</td>
                <td className="p-2 text-end">
                  <Input type="number" className="h-8 w-24 ms-auto text-end" value={whatIf[l.sort_order] ?? 0} onChange={(e) => onWhatIf({ ...whatIf, [l.sort_order]: Number(e.target.value) })} />
                </td>
                <td className="p-2 text-end font-mono">{l.adjusted.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-border font-semibold bg-muted/20">
              <td className="p-2">Σ</td><td /><td /><td className="p-2 text-end font-mono">{total.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="text-xs text-muted-foreground">{c.whatIfDesc}</div>

      <div className="rounded-md border border-border/40 p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-sm flex items-center gap-2"><Sparkles className="h-4 w-4 text-gold" /> {c.mdaHeader}</div>
          <Button size="sm" variant="outline" onClick={onGenerateMda}>{c.generateMda}</Button>
        </div>
        {mda && (
          <>
            <div className="text-xs text-amber-500">⚠ {c.aiDraftWarn}</div>
            <pre className="text-xs whitespace-pre-wrap font-sans">{mda}</pre>
          </>
        )}
      </div>

      {notes.length > 0 && (
        <div>
          <div className="font-semibold text-sm mb-2">{c.tabs.disclosures}</div>
          <div className="space-y-1">
            {notes.map((n) => (
              <div key={n.id} className="text-xs rounded border border-border/40 p-2">
                <span className="font-semibold">{n.standard_ref}</span> — {lang === "ar" ? n.note_title_ar : n.note_title_en}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
