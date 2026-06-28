import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { FileText, Sparkles, Plus, Trash2, Loader2, AlertTriangle, Calendar, CheckSquare, Square } from "lucide-react";
import {
  listContracts, createContract, updateContractStatus, deleteContract,
  analyzeContract, getContract, toggleObligation,
} from "@/lib/contracts.functions";

export const Route = createFileRoute("/_authenticated/contracts")({
  head: () => ({ meta: [{ title: "إدارة العقود — BMK" }] }),
  component: ContractsPage,
});

type Contract = {
  id: string; title: string; counterparty: string; contract_type: string;
  value: number | null; currency: string; start_date: string | null; end_date: string | null;
  status: string; ai_summary: string | null;
  ai_clauses: Array<{ title: string; summary: string }> | null;
  ai_risk_flags: Array<{ severity: string; issue: string }> | null;
  auto_renew: boolean; notice_days: number;
};
type Obligation = { id: string; description: string; party: string; due_date: string | null; status: string };

const STATUSES = ["draft", "active", "renewing", "expired", "terminated"] as const;
const TYPES = ["vendor", "customer", "employment", "lease", "service", "nda", "other"] as const;

function daysUntil(d: string | null) {
  if (!d) return null;
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
}

function ContractsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [list, setList] = useState<Contract[]>([]);
  const [selected, setSelected] = useState<Contract | null>(null);
  const [obs, setObs] = useState<Obligation[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [text, setText] = useState("");
  const [form, setForm] = useState({
    title: "", counterparty: "", contract_type: "vendor" as (typeof TYPES)[number],
    value: "" as string, currency: "USD", start_date: "", end_date: "",
    auto_renew: false, notice_days: 30,
  });

  const fnList = useServerFn(listContracts);
  const fnGet = useServerFn(getContract);
  const fnCreate = useServerFn(createContract);
  const fnUpd = useServerFn(updateContractStatus);
  const fnDel = useServerFn(deleteContract);
  const fnAnalyze = useServerFn(analyzeContract);
  const fnTog = useServerFn(toggleObligation);

  async function reload() {
    try { const r = await fnList(); setList(r.contracts as Contract[]); }
    catch (e) { toast.error((e as Error).message); }
  }
  useEffect(() => { reload(); }, []);

  async function open(c: Contract) {
    setSelected(c); setText("");
    try { const r = await fnGet({ data: { id: c.id } }); setSelected(r.contract as Contract); setObs(r.obligations as Obligation[]); }
    catch (e) { toast.error((e as Error).message); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy("create");
    try {
      await fnCreate({ data: {
        ...form,
        value: form.value ? Number(form.value) : undefined,
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
      } });
      setShowForm(false);
      setForm({ title: "", counterparty: "", contract_type: "vendor", value: "", currency: "USD", start_date: "", end_date: "", auto_renew: false, notice_days: 30 });
      toast.success(ar ? "تم الإنشاء" : "Created");
      reload();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  async function analyze() {
    if (!selected || text.length < 50) { toast.error(ar ? "النص قصير جداً" : "Text too short"); return; }
    setBusy("analyze");
    try {
      await fnAnalyze({ data: { id: selected.id, sourceText: text } });
      toast.success(ar ? "تم التحليل" : "Analysis complete");
      const r = await fnGet({ data: { id: selected.id } });
      setSelected(r.contract as Contract); setObs(r.obligations as Obligation[]);
      reload(); setText("");
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">{ar ? "إدارة العقود" : "Contracts Management"}</h1>
            <p className="text-sm text-muted-foreground">{ar ? "العقود + استخراج البنود والمخاطر بـ AI" : "Contracts + AI clause & risk extraction"}</p>
          </div>
        </div>
        <button onClick={() => setShowForm(s => !s)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded font-medium">
          <Plus className="w-4 h-4" /> {ar ? "عقد جديد" : "New"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-card border rounded-lg p-4 mb-6 grid md:grid-cols-3 gap-3">
          <input required className="border rounded px-3 py-2 bg-background" placeholder={ar ? "العنوان" : "Title"} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <input required className="border rounded px-3 py-2 bg-background" placeholder={ar ? "الطرف الآخر" : "Counterparty"} value={form.counterparty} onChange={e => setForm({ ...form, counterparty: e.target.value })} />
          <select className="border rounded px-3 py-2 bg-background" value={form.contract_type} onChange={e => setForm({ ...form, contract_type: e.target.value as (typeof TYPES)[number] })}>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <input type="number" step="0.01" className="border rounded px-3 py-2 bg-background" placeholder={ar ? "القيمة" : "Value"} value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} />
          <input className="border rounded px-3 py-2 bg-background" placeholder="Currency (3-letter)" maxLength={3} value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value.toUpperCase() })} />
          <div />
          <label className="text-xs">Start <input type="date" className="w-full border rounded px-3 py-1.5 bg-background" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} /></label>
          <label className="text-xs">End <input type="date" className="w-full border rounded px-3 py-1.5 bg-background" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} /></label>
          <label className="text-xs flex items-center gap-2 mt-5"><input type="checkbox" checked={form.auto_renew} onChange={e => setForm({ ...form, auto_renew: e.target.checked })} /> {ar ? "تجديد تلقائي" : "Auto-renew"}</label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border rounded">{ar ? "إلغاء" : "Cancel"}</button>
            <button disabled={busy === "create"} className="bg-primary text-primary-foreground px-4 py-2 rounded font-medium disabled:opacity-50">
              {busy === "create" ? <Loader2 className="w-4 h-4 animate-spin" /> : (ar ? "حفظ" : "Save")}
            </button>
          </div>
        </form>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-2">
          {list.length === 0 && <div className="text-center text-muted-foreground py-12 border rounded-lg">{ar ? "لا توجد عقود" : "No contracts"}</div>}
          {list.map(c => {
            const d = daysUntil(c.end_date);
            const expiring = d != null && d >= 0 && d <= c.notice_days;
            return (
              <button key={c.id} onClick={() => open(c)}
                className={`w-full text-start p-3 border rounded-lg hover:border-primary ${selected?.id === c.id ? "border-primary bg-accent/30" : ""}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{c.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-muted">{c.status}</span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">{c.counterparty} • {c.contract_type}</div>
                {c.value != null && <div className="text-xs mt-1">{c.value.toLocaleString()} {c.currency}</div>}
                {expiring && <div className="text-xs text-orange-600 flex items-center gap-1 mt-1"><AlertTriangle className="w-3 h-3" /> {ar ? `ينتهي خلال ${d} يوم` : `Expires in ${d}d`}</div>}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          {!selected && <div className="text-center text-muted-foreground py-20 border rounded-lg">{ar ? "اختر عقداً" : "Select a contract"}</div>}
          {selected && (
            <div className="space-y-4">
              <div className="bg-card border rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">{selected.title}</h2>
                    <div className="text-sm text-muted-foreground">{selected.counterparty} • {selected.contract_type}</div>
                    <div className="flex gap-4 text-xs mt-2 flex-wrap">
                      {selected.value != null && <span>💰 {selected.value.toLocaleString()} {selected.currency}</span>}
                      {selected.start_date && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {selected.start_date} → {selected.end_date ?? "—"}</span>}
                      {selected.auto_renew && <span className="text-green-600">↻ auto-renew</span>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <select value={selected.status} onChange={async e => { await fnUpd({ data: { id: selected.id, status: e.target.value as (typeof STATUSES)[number] } }); reload(); setSelected({ ...selected, status: e.target.value }); }}
                      className="text-xs border rounded px-2 py-1 bg-background">
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={async () => { if (confirm(ar ? "حذف؟" : "Delete?")) { await fnDel({ data: { id: selected.id } }); setSelected(null); reload(); } }}
                      className="text-xs flex items-center justify-center gap-1 px-2 py-1 border rounded hover:bg-destructive hover:text-destructive-foreground">
                      <Trash2 className="w-3 h-3" /> {ar ? "حذف" : "Delete"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-card border rounded-lg p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2"><Sparkles className="w-4 h-4" /> {ar ? "تحليل بنود العقد بـ AI" : "AI Clause Analysis"}</h3>
                <textarea className="w-full border rounded p-3 bg-background text-sm" rows={6}
                  placeholder={ar ? "الصق نص العقد هنا..." : "Paste contract text here..."}
                  value={text} onChange={e => setText(e.target.value)} />
                <button onClick={analyze} disabled={busy === "analyze" || text.length < 50}
                  className="mt-2 bg-primary text-primary-foreground px-4 py-2 rounded font-medium disabled:opacity-50 flex items-center gap-2">
                  {busy === "analyze" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {ar ? "تحليل" : "Analyze"}
                </button>
              </div>

              {selected.ai_summary && (
                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{ar ? "الملخص" : "Summary"}</h3>
                  <p className="text-sm text-muted-foreground">{selected.ai_summary}</p>
                </div>
              )}

              {Array.isArray(selected.ai_clauses) && selected.ai_clauses.length > 0 && (
                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{ar ? "البنود الرئيسية" : "Key Clauses"}</h3>
                  <div className="space-y-2">
                    {selected.ai_clauses.map((c, i) => (
                      <div key={i} className="text-sm border-s-2 border-primary ps-3">
                        <div className="font-medium">{c.title}</div>
                        <div className="text-muted-foreground">{c.summary}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {Array.isArray(selected.ai_risk_flags) && selected.ai_risk_flags.length > 0 && (
                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-2 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-orange-500" /> {ar ? "المخاطر" : "Risks"}</h3>
                  <div className="space-y-1">
                    {selected.ai_risk_flags.map((r, i) => (
                      <div key={i} className={`text-sm px-2 py-1 rounded ${r.severity === "high" ? "bg-red-500/10 text-red-700 dark:text-red-300" : r.severity === "medium" ? "bg-orange-500/10" : "bg-yellow-500/10"}`}>
                        <span className="font-medium uppercase text-xs me-2">{r.severity}</span>{r.issue}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {obs.length > 0 && (
                <div className="bg-card border rounded-lg p-4">
                  <h3 className="font-semibold mb-2">{ar ? "الالتزامات" : "Obligations"}</h3>
                  <div className="space-y-1">
                    {obs.map(o => (
                      <button key={o.id} onClick={async () => { await fnTog({ data: { id: o.id, status: o.status === "done" ? "pending" : "done" } }); const r = await fnGet({ data: { id: selected.id } }); setObs(r.obligations as Obligation[]); }}
                        className="w-full text-start flex items-start gap-2 text-sm p-2 hover:bg-accent rounded">
                        {o.status === "done" ? <CheckSquare className="w-4 h-4 text-green-600 shrink-0 mt-0.5" /> : <Square className="w-4 h-4 shrink-0 mt-0.5" />}
                        <span className={o.status === "done" ? "line-through text-muted-foreground" : ""}>
                          <span className="text-xs px-1.5 py-0.5 bg-muted rounded me-2">{o.party}</span>
                          {o.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
