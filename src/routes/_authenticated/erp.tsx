import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, Database, BookOpen, FileText, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { seedChartOfAccounts, postJournalEntry, getTrialBalance } from "@/lib/erp.functions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/erp")({
  head: () => ({ meta: [
    { title: "BMK Accounting ERP Simulator | محاكي المحاسبة" },
    { name: "description", content: "Practice user-owned journal entries, chart of accounts and trial balances in the BMK training simulator." },
    { property: "og:title", content: "BMK Accounting ERP Simulator" },
    { property: "og:description", content: "Journal entries and trial balances for accounting practice." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ErpPage,
});

type Account = { id: string; code: string; name_en: string; name_ar: string; type: string };
type Entry = { id: string; entry_no: number; entry_date: string; description: string; total_amount: number; posted_at: string | null };
type TBRow = { id: string; code: string; name_en: string; name_ar: string; type: string; debit: number; credit: number; balance: number };

function ErpPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();
  const [tab, setTab] = useState<"coa" | "new" | "journal" | "tb">("coa");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [tb, setTb] = useState<TBRow[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const refreshRequest = useRef(0);

  const seed = useServerFn(seedChartOfAccounts);
  const post = useServerFn(postJournalEntry);
  const tbFn = useServerFn(getTrialBalance);

  const t = ar
    ? { title: "محاكي ERP", subtitle: "بيئة محاسبية تفاعلية: شجرة الحسابات، القيود، ميزان المراجعة.", coa: "شجرة الحسابات", newEntry: "قيد جديد", journal: "اليومية", tb: "ميزان المراجعة", seed: "إنشاء شجرة الحسابات الافتراضية", code: "الرمز", name: "الاسم", type: "النوع", noAccounts: "لا توجد حسابات بعد. اضغط الزر لإنشاء شجرة قياسية.", date: "التاريخ", desc: "البيان", account: "الحساب", debit: "مدين", credit: "دائن", line: "بند", add: "إضافة بند", post: "ترحيل القيد", balanced: "متوازن", unbalanced: "غير متوازن", entryNo: "رقم القيد", total: "الإجمالي", noEntries: "لا توجد قيود مرحلة بعد.", balance: "الرصيد", noTb: "لا توجد بيانات بعد. أنشئ قيوداً أولاً.", types: { asset: "أصل", liability: "التزام", equity: "حقوق ملكية", revenue: "إيراد", expense: "مصروف" } as Record<string, string> }
    : { title: "ERP Simulator", subtitle: "Interactive accounting: chart of accounts, journal entries, trial balance.", coa: "Chart of Accounts", newEntry: "New Entry", journal: "Journal", tb: "Trial Balance", seed: "Seed default Chart of Accounts", code: "Code", name: "Name", type: "Type", noAccounts: "No accounts yet. Click to seed a standard chart.", date: "Date", desc: "Description", account: "Account", debit: "Debit", credit: "Credit", line: "Line", add: "Add line", post: "Post entry", balanced: "Balanced", unbalanced: "Unbalanced", entryNo: "Entry #", total: "Total", noEntries: "No posted entries yet.", balance: "Balance", noTb: "No data yet. Post entries first.", types: { asset: "Asset", liability: "Liability", equity: "Equity", revenue: "Revenue", expense: "Expense" } as Record<string, string> };

  async function refresh() {
    const request = ++refreshRequest.current;
    setLoading(true); setLoadError(false);
    try {
      const { data: u, error: authError } = await supabase.auth.getUser();
      if (authError || !u.user) throw new Error("Not signed in");
      const [a, e, res] = await Promise.all([
        supabase.from("erp_accounts").select("id,code,name_en,name_ar,type").eq("user_id", u.user.id).order("code"),
        supabase.from("erp_journal_entries").select("id,entry_no,entry_date,description,total_amount,posted_at").eq("user_id", u.user.id).eq("status", "posted").order("entry_no", { ascending: false }),
        tbFn(),
      ]);
      if (a.error) throw a.error;
      if (e.error) throw e.error;
      if (request !== refreshRequest.current) return;
      setAccounts((a.data ?? []) as Account[]);
      setEntries((e.data ?? []) as Entry[]);
      setTb(res.rows as TBRow[]);
    } catch {
      if (request === refreshRequest.current) setLoadError(true);
    } finally {
      if (request === refreshRequest.current) setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    return () => { refreshRequest.current++; };
    /* eslint-disable-next-line */
  }, []);

  async function handleSeed() {
    try {
      const r = await seed();
      toast.success(r.seeded ? (ar ? "تم إنشاء شجرة الحسابات" : "Chart created") : (ar ? "موجودة مسبقاً" : "Already exists"));
      refresh();
    } catch (e) { toast.error(String(e)); }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="mb-6">
        <button onClick={() => navigate({ to: "/dashboard" })} className="text-sm text-cream/60 hover:text-gold mb-2">← {ar ? "العودة" : "Back"}</button>
        <h1 className="font-display text-3xl font-bold text-cream">{t.title}</h1>
        <p className="text-cream/70 mt-1 text-sm max-w-2xl">{t.subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="text-[11px] text-cream/50 self-center mr-2">{ar ? "محاكيات ERP:" : "ERP simulators:"}</span>
        <a href="/erp-sap" className="text-xs px-3 py-1.5 rounded-full border border-gold/40 text-gold hover:bg-gold/10">SAP S/4HANA</a>
        <a href="/erp-oracle" className="text-xs px-3 py-1.5 rounded-full border border-red-500/40 text-red-300 hover:bg-red-500/10">Oracle Fusion</a>
        <a href="/erp-dynamics" className="text-xs px-3 py-1.5 rounded-full border border-sky-500/40 text-sky-300 hover:bg-sky-500/10">Dynamics 365</a>
        <a href="/erp-odoo" className="text-xs px-3 py-1.5 rounded-full border border-violet-500/40 text-violet-300 hover:bg-violet-500/10">Odoo</a>
        <a href="/erp-qb" className="text-xs px-3 py-1.5 rounded-full border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10">QuickBooks</a>
        <a href="/erp-workday" className="text-xs px-3 py-1.5 rounded-full border border-orange-500/40 text-orange-300 hover:bg-orange-500/10">Workday</a>
        <a href="/erp-netsuite" className="text-xs px-3 py-1.5 rounded-full border border-emerald-700/40 text-emerald-300 hover:bg-emerald-700/10">NetSuite</a>
        <a href="/erp-sage" className="text-xs px-3 py-1.5 rounded-full border border-green-700/40 text-green-300 hover:bg-green-700/10">Sage X3</a>
      </div>
      <p className="mb-6 max-w-3xl text-xs leading-relaxed text-cream/60">
        {ar
          ? "محاكيات تدريبية من BMK وليست برامج الشركات نفسها؛ أسماء SAP وOracle وDynamics وOdoo وQuickBooks وWorkday وNetSuite وSage علامات لأصحابها وتُستخدم وصفياً فقط. محاكي SAP هو الأعمق (مشتريات ومبيعات ومطابقة ثلاثية)، وبقية المحاكيات تركز حالياً على دورة الفواتير والترحيل لدفتر الأستاذ."
          : "BMK training simulators, not the vendors' own software; SAP, Oracle, Dynamics, Odoo, QuickBooks, Workday, NetSuite and Sage are trademarks of their owners, used descriptively only. The SAP simulator is the deepest (procurement, sales, three-way match); the others currently focus on the invoice cycle and ledger posting."}
      </p>

      <div className="flex flex-wrap gap-2 border-b border-border/40 mb-6">
        {([["coa", t.coa, Database], ["new", t.newEntry, Plus], ["journal", t.journal, BookOpen], ["tb", t.tb, BarChart3]] as const).map(([k, l, Icon]) => (
          <button key={k} onClick={() => setTab(k)} className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold border-b-2 -mb-px ${tab === k ? "border-gold text-gold" : "border-transparent text-cream/60 hover:text-cream"}`}>
            <Icon className="h-4 w-4" /> {l}
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3 border-y border-border py-4">
        <span className="text-sm text-muted-foreground">{ar ? "محاكاة تدريبية؛ بياناتك الخاصة فقط، وليست دفاتر شركة فعلية." : "Training simulation; your own data only, not a real company's books."}</span>
        <Button asChild variant="outline" size="sm"><Link to="/practice/$slug" params={{ slug: "general-accountant" }}>{ar ? "مسار المحاسب العام" : "General accountant path"}</Link></Button>
        <Button asChild variant="outline" size="sm"><Link to="/financial-reports">{ar ? "التقارير المالية" : "Financial reports"}</Link></Button>
      </div>
      {loadError ? <div role="alert" className="text-sm text-destructive">{ar ? "تعذر تحميل بيانات المحاكي." : "Could not load simulator data."}<Button variant="outline" className="ms-2" onClick={refresh}>{ar ? "إعادة المحاولة" : "Retry"}</Button></div> : loading ? (
        <p className="text-cream/60 text-sm">…</p>
      ) : tab === "coa" ? (
        <CoaTab accounts={accounts} t={t} ar={ar} onSeed={handleSeed} />
      ) : tab === "new" ? (
        <NewEntryTab accounts={accounts} t={t} ar={ar} onPosted={() => { refresh(); setTab("journal"); }} postFn={post} />
      ) : tab === "journal" ? (
        <JournalTab entries={entries} t={t} ar={ar} />
      ) : (
        <TbTab rows={tb} t={t} ar={ar} />
      )}
    </div>
  );
}

function CoaTab({ accounts, t, ar, onSeed }: { accounts: Account[]; t: ReturnType<typeof useT>; ar: boolean; onSeed: () => void }) {
  if (accounts.length === 0) {
    return (
      <div className="rounded-xl border border-gold/40 bg-gold/5 p-8 text-center">
        <p className="text-cream/80 mb-4">{t.noAccounts}</p>
        <button onClick={onSeed} className="rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft">{t.seed}</button>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto rounded-xl border border-border/40">
      <table className="w-full text-sm">
        <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">{t.code}</th><th className="px-3 py-2 text-start">{t.name}</th><th className="px-3 py-2 text-start">{t.type}</th></tr></thead>
        <tbody>{accounts.map((a) => (
          <tr key={a.id} className="border-t border-border/30">
            <td className="px-3 py-2 font-mono text-gold">{a.code}</td>
            <td className="px-3 py-2 text-cream">{ar ? a.name_ar : a.name_en}</td>
            <td className="px-3 py-2 text-cream/70 capitalize">{t.types[a.type] ?? a.type}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

type Line = { account_id: string; debit: string; credit: string; line_description: string };

function NewEntryTab({ accounts, t, ar, onPosted, postFn }: { accounts: Account[]; t: ReturnType<typeof useT>; ar: boolean; onPosted: () => void; postFn: ReturnType<typeof useServerFn<typeof postJournalEntry>> }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [desc, setDesc] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { account_id: "", debit: "", credit: "", line_description: "" },
    { account_id: "", debit: "", credit: "", line_description: "" },
  ]);
  const [busy, setBusy] = useState(false);

  const totals = useMemo(() => {
    const d = lines.reduce((s, l) => s + (parseFloat(l.debit) || 0), 0);
    const c = lines.reduce((s, l) => s + (parseFloat(l.credit) || 0), 0);
    return { d, c, balanced: Math.abs(d - c) < 0.001 && d > 0 };
  }, [lines]);

  if (accounts.length === 0) return <p className="text-cream/70 text-sm">{ar ? "أنشئ شجرة الحسابات أولاً." : "Seed the chart of accounts first."}</p>;

  function update(i: number, patch: Partial<Line>) {
    setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  }

  async function submit() {
    if (!desc.trim() || !totals.balanced) return;
    setBusy(true);
    try {
      const payload = {
        entry_date: date,
        description: desc,
        lines: lines
          .filter((l) => l.account_id && (parseFloat(l.debit) > 0 || parseFloat(l.credit) > 0))
          .map((l) => ({
            account_id: l.account_id,
            debit: parseFloat(l.debit) || 0,
            credit: parseFloat(l.credit) || 0,
            line_description: l.line_description || undefined,
          })),
      };
      await postFn({ data: payload });
      toast.success(ar ? "تم ترحيل القيد +10 نقاط" : "Posted +10 pts");
      onPosted();
    } catch (e) { toast.error(String(e)); } finally { setBusy(false); }
  }

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-3">
        <label className="text-sm"><span className="text-cream/70 block mb-1">{t.date}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-md bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
        <label className="text-sm"><span className="text-cream/70 block mb-1">{t.desc}</span>
          <input value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-md bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/40">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-2 py-2 text-start">{t.account}</th><th className="px-2 py-2 text-end">{t.debit}</th><th className="px-2 py-2 text-end">{t.credit}</th><th className="w-8"></th></tr></thead>
          <tbody>{lines.map((l, i) => (
            <tr key={i} className="border-t border-border/30">
              <td className="px-2 py-1">
                <select value={l.account_id} onChange={(e) => update(i, { account_id: e.target.value })} className="w-full rounded bg-card/30 border border-border/40 px-2 py-1.5 text-cream">
                  <option value="">—</option>
                  {accounts.map((a) => <option key={a.id} value={a.id}>{a.code} · {ar ? a.name_ar : a.name_en}</option>)}
                </select>
              </td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.01" value={l.debit} onChange={(e) => update(i, { debit: e.target.value, credit: e.target.value ? "" : l.credit })} className="w-28 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2 py-1"><input type="number" min="0" step="0.01" value={l.credit} onChange={(e) => update(i, { credit: e.target.value, debit: e.target.value ? "" : l.debit })} className="w-28 rounded bg-card/30 border border-border/40 px-2 py-1.5 text-end text-cream" /></td>
              <td className="px-2"><button onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))} className="text-cream/40 hover:text-red-400"><Trash2 className="h-4 w-4" /></button></td>
            </tr>
          ))}</tbody>
          <tfoot><tr className="border-t border-border/40 bg-card/30 font-semibold">
            <td className="px-2 py-2 text-cream/70">{t.total}</td>
            <td className="px-2 py-2 text-end text-cream">{totals.d.toFixed(2)}</td>
            <td className="px-2 py-2 text-end text-cream">{totals.c.toFixed(2)}</td>
            <td></td>
          </tr></tfoot>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3">
        <button onClick={() => setLines((ls) => [...ls, { account_id: "", debit: "", credit: "", line_description: "" }])} className="inline-flex items-center gap-1 rounded-md border border-border/40 px-3 py-1.5 text-sm text-cream/80 hover:border-gold hover:text-gold"><Plus className="h-4 w-4" /> {t.add}</button>
        <div className="flex items-center gap-3">
          <span className={`text-xs px-2 py-1 rounded ${totals.balanced ? "bg-green-500/15 text-green-300" : "bg-red-500/15 text-red-300"}`}>{totals.balanced ? t.balanced : t.unbalanced}</span>
          <button disabled={!totals.balanced || !desc.trim() || busy} onClick={submit} className="rounded-md bg-gold px-5 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50 hover:bg-gold-soft">{busy ? "…" : t.post}</button>
        </div>
      </div>
    </div>
  );
}

function JournalTab({ entries, t, ar }: { entries: Entry[]; t: ReturnType<typeof useT>; ar: boolean }) {
  if (entries.length === 0) return <p className="text-cream/60 text-sm">{t.noEntries}</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-border/40">
      <table className="w-full text-sm">
        <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">{t.entryNo}</th><th className="px-3 py-2 text-start">{t.date}</th><th className="px-3 py-2 text-start">{t.desc}</th><th className="px-3 py-2 text-end">{t.total}</th></tr></thead>
        <tbody>{entries.map((e) => (
          <tr key={e.id} className="border-t border-border/30">
            <td className="px-3 py-2 font-mono text-gold">#{e.entry_no}</td>
            <td className="px-3 py-2 text-cream/80">{e.entry_date}</td>
            <td className="px-3 py-2 text-cream">{e.description}</td>
            <td className="px-3 py-2 text-end text-cream font-semibold">{Number(e.total_amount).toFixed(2)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function TbTab({ rows, t, ar }: { rows: TBRow[]; t: ReturnType<typeof useT>; ar: boolean }) {
  if (rows.length === 0) return <p className="text-cream/60 text-sm">{t.noTb}</p>;
  const totals = rows.reduce((s, r) => ({ d: s.d + r.debit, c: s.c + r.credit }), { d: 0, c: 0 });
  return (
    <div className="overflow-x-auto rounded-xl border border-border/40">
      <table className="w-full text-sm">
        <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">{t.code}</th><th className="px-3 py-2 text-start">{t.name}</th><th className="px-3 py-2 text-end">{t.debit}</th><th className="px-3 py-2 text-end">{t.credit}</th><th className="px-3 py-2 text-end">{t.balance}</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-t border-border/30">
            <td className="px-3 py-2 font-mono text-gold">{r.code}</td>
            <td className="px-3 py-2 text-cream">{ar ? r.name_ar : r.name_en}</td>
            <td className="px-3 py-2 text-end text-cream/90">{r.debit.toFixed(2)}</td>
            <td className="px-3 py-2 text-end text-cream/90">{r.credit.toFixed(2)}</td>
            <td className="px-3 py-2 text-end font-semibold text-gold">{r.balance.toFixed(2)}</td>
          </tr>
        ))}</tbody>
        <tfoot><tr className="border-t-2 border-gold/40 bg-card/30 font-semibold">
          <td colSpan={2} className="px-3 py-2 text-cream/70">{t.total}</td>
          <td className="px-3 py-2 text-end text-cream">{totals.d.toFixed(2)}</td>
          <td className="px-3 py-2 text-end text-cream">{totals.c.toFixed(2)}</td>
          <td></td>
        </tr></tfoot>
      </table>
    </div>
  );
}

// helper type for translation objects
function useT() { return null as unknown as ReturnType<typeof makeT>; }
function makeT() { return { types: {} as Record<string, string>, code: "", name: "", type: "", noAccounts: "", seed: "", date: "", desc: "", account: "", debit: "", credit: "", line: "", add: "", post: "", balanced: "", unbalanced: "", entryNo: "", total: "", noEntries: "", balance: "", noTb: "" }; }
