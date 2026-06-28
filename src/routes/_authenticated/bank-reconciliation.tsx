import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Landmark, Plus, Trash2, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/bank-reconciliation")({
  head: () => ({ meta: [{ title: "تسوية البنوك — BMK" }] }),
  component: BankRecPage,
});

type Stmt = { id: string; statement_date: string; opening_balance: number; closing_balance: number; status: string; currency: string };
type Line = { id: string; line_date: string; description: string | null; reference: string | null; debit: number; credit: number; matched: boolean };

function BankRecPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [stmts, setStmts] = useState<Stmt[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [sform, setSForm] = useState({ statement_date: "", opening_balance: "", closing_balance: "" });
  const [lform, setLForm] = useState({ line_date: "", description: "", reference: "", debit: "0", credit: "0" });

  async function loadStmts() {
    const { data } = await supabase.from("bank_statements").select("*").order("statement_date", { ascending: false });
    setStmts((data ?? []) as Stmt[]);
  }
  async function loadLines(id: string) {
    const { data } = await supabase.from("bank_statement_lines").select("*").eq("statement_id", id).order("line_date");
    setLines((data ?? []) as Line[]);
  }
  useEffect(() => { loadStmts(); }, []);
  useEffect(() => { if (active) loadLines(active); }, [active]);

  async function addStmt(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("bank_statements").insert({
      user_id: u.user.id, statement_date: sform.statement_date,
      opening_balance: Number(sform.opening_balance) || 0,
      closing_balance: Number(sform.closing_balance) || 0,
    });
    if (error) return toast.error(error.message);
    setSForm({ statement_date: "", opening_balance: "", closing_balance: "" });
    loadStmts();
  }

  async function addLine(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("bank_statement_lines").insert({
      user_id: u.user.id, statement_id: active, line_date: lform.line_date,
      description: lform.description || null, reference: lform.reference || null,
      debit: Number(lform.debit) || 0, credit: Number(lform.credit) || 0,
    });
    if (error) return toast.error(error.message);
    setLForm({ line_date: "", description: "", reference: "", debit: "0", credit: "0" });
    loadLines(active);
  }

  async function toggleMatch(line: Line) {
    await supabase.from("bank_statement_lines").update({ matched: !line.matched }).eq("id", line.id);
    if (active) loadLines(active);
  }

  async function delStmt(id: string) {
    await supabase.from("bank_statements").delete().eq("id", id);
    if (active === id) { setActive(null); setLines([]); }
    loadStmts();
  }

  const totalDebit = lines.reduce((s, l) => s + Number(l.debit), 0);
  const totalCredit = lines.reduce((s, l) => s + Number(l.credit), 0);
  const matchedCount = lines.filter((l) => l.matched).length;

  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <Landmark className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "تسوية البنوك" : "Bank Reconciliation"}</h1>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-6">
        <div>
          <form onSubmit={addStmt} className="space-y-2 mb-4 rounded-xl border border-border/40 bg-card/40 p-3">
            <input required type="date" value={sform.statement_date} onChange={(e) => setSForm({ ...sform, statement_date: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <input type="number" step="0.01" placeholder={ar ? "الرصيد الافتتاحي" : "Opening"} value={sform.opening_balance} onChange={(e) => setSForm({ ...sform, opening_balance: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <input type="number" step="0.01" placeholder={ar ? "الرصيد الختامي" : "Closing"} value={sform.closing_balance} onChange={(e) => setSForm({ ...sform, closing_balance: e.target.value })} className="w-full rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
            <button className="w-full inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "كشف جديد" : "New Statement"}</button>
          </form>
          <div className="space-y-1">
            {stmts.map((s) => (
              <div key={s.id} className={`rounded-lg border px-3 py-2 flex items-center justify-between cursor-pointer ${active === s.id ? "border-gold bg-card/60" : "border-border/40 bg-card/30"}`} onClick={() => setActive(s.id)}>
                <div className="text-sm">
                  <div className="text-cream">{s.statement_date}</div>
                  <div className="text-cream/50 text-xs">{Number(s.closing_balance).toLocaleString()} {s.currency}</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); delStmt(s.id); }} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
            {stmts.length === 0 && <div className="text-cream/50 text-sm text-center py-6">{ar ? "لا كشوفات" : "No statements"}</div>}
          </div>
        </div>

        <div>
          {active ? (
            <>
              <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "مدين" : "Debit"}</div><div className="text-cream font-semibold">{totalDebit.toLocaleString()}</div></div>
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "دائن" : "Credit"}</div><div className="text-cream font-semibold">{totalCredit.toLocaleString()}</div></div>
                <div className="rounded-lg border border-border/40 p-2"><div className="text-cream/50">{ar ? "مطابق" : "Matched"}</div><div className="text-cream font-semibold">{matchedCount} / {lines.length}</div></div>
              </div>
              <form onSubmit={addLine} className="grid sm:grid-cols-6 gap-2 mb-3 rounded-xl border border-border/40 bg-card/40 p-3">
                <input required type="date" value={lform.line_date} onChange={(e) => setLForm({ ...lform, line_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input placeholder={ar ? "البيان" : "Description"} value={lform.description} onChange={(e) => setLForm({ ...lform, description: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input placeholder={ar ? "مرجع" : "Ref"} value={lform.reference} onChange={(e) => setLForm({ ...lform, reference: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input type="number" step="0.01" placeholder={ar ? "مدين" : "Debit"} value={lform.debit} onChange={(e) => setLForm({ ...lform, debit: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <input type="number" step="0.01" placeholder={ar ? "دائن" : "Credit"} value={lform.credit} onChange={(e) => setLForm({ ...lform, credit: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
                <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "إضافة بند" : "Add Line"}</button>
              </form>

              <div className="rounded-xl border border-border/40 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-card/60 text-cream/70">
                    <tr>
                      <th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th>
                      <th className="p-2 text-start">{ar ? "البيان" : "Description"}</th>
                      <th className="p-2 text-end">{ar ? "مدين" : "Debit"}</th>
                      <th className="p-2 text-end">{ar ? "دائن" : "Credit"}</th>
                      <th className="p-2 text-center">{ar ? "مطابقة" : "Match"}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((l) => (
                      <tr key={l.id} className="border-t border-border/30 text-cream">
                        <td className="p-2">{l.line_date}</td>
                        <td className="p-2">{l.description ?? "—"} {l.reference && <span className="text-xs text-cream/50">• {l.reference}</span>}</td>
                        <td className="p-2 text-end">{Number(l.debit).toLocaleString()}</td>
                        <td className="p-2 text-end">{Number(l.credit).toLocaleString()}</td>
                        <td className="p-2 text-center">
                          <button onClick={() => toggleMatch(l)} className={l.matched ? "text-emerald-400" : "text-cream/40"}>
                            <CheckCircle2 className="h-5 w-5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {lines.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-cream/50">{ar ? "لا بنود" : "No lines"}</td></tr>}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-border/40 p-10 text-center text-cream/50">{ar ? "اختر كشف بنك" : "Select a statement"}</div>
          )}
        </div>
      </div>
    </div>
  );
}
