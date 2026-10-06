import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { TrendingUp, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/budget-execution-tracker")({
  head: () => ({ meta: [{ title: "متابعة تنفيذ الموازنة — BMK" }] }),
  component: BudgetExecutionPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Entity = { id: string; name_ar: string; name_en: string };
type Appr = {
  id: string;
  entity_id: string;
  gfs_account_code: string;
  fiscal_year: string;
  original_budget: number;
  revised_budget: number;
};
type Exec = {
  id: string;
  appropriation_id: string;
  period: string;
  actual_amount: number;
  committed_amount: number;
  variance_note: string | null;
};
type Acc = { code: string; name_ar: string; name_en: string };

const COPY = {
  ar: {
    title: "متابعة تنفيذ الموازنة",
    desc: "لكل اعتماد: الموازنة الأصلية/المعدّلة، الفعلي، المرتبط، والمتبقي — وفق IPSAS 24.",
    entity: "الجهة",
    year: "السنة المالية",
    account: "الحساب",
    original: "أصلية",
    revised: "معدّلة",
    actual: "فعلي",
    committed: "مرتبط",
    remaining: "متبقٍ",
    execution: "نسبة التنفيذ",
    variance: "الانحراف",
    varianceNote: "تفسير الانحراف (>10%)",
    addAppr: "إضافة اعتماد",
    addExec: "تسجيل تنفيذ",
    period: "الفترة (2026-Q2)",
    empty: "لا اعتمادات",
    save: "حفظ",
    noVarianceWarn: "انحراف يتجاوز 10% بدون مذكرة تفسيرية (IPSAS 24)",
  },
  en: {
    title: "Budget Execution Tracker",
    desc: "Per appropriation: original / revised budget, actual, committed, remaining — IPSAS 24 aligned.",
    entity: "Entity",
    year: "Fiscal year",
    account: "Account",
    original: "Original",
    revised: "Revised",
    actual: "Actual",
    committed: "Committed",
    remaining: "Remaining",
    execution: "Execution %",
    variance: "Variance",
    varianceNote: "Variance explanation (>10%)",
    addAppr: "Add appropriation",
    addExec: "Record execution",
    period: "Period (2026-Q2)",
    empty: "No appropriations",
    save: "Save",
    noVarianceWarn: "Variance exceeds 10% without explanatory note (IPSAS 24)",
  },
} as const;

function BudgetExecutionPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [entities, setEntities] = useState<Entity[]>([]);
  const [accounts, setAccounts] = useState<Acc[]>([]);
  const [apprs, setApprs] = useState<Appr[]>([]);
  const [execs, setExecs] = useState<Exec[]>([]);
  const [filterEntity, setFilterEntity] = useState<string>("");
  const [filterYear, setFilterYear] = useState<string>(String(new Date().getFullYear()));

  const [apprForm, setApprForm] = useState({ entity_id: "", gfs_account_code: "", fiscal_year: filterYear, original_budget: "", revised_budget: "" });
  const [execForm, setExecForm] = useState({ appropriation_id: "", period: "", actual_amount: "", committed_amount: "", variance_note: "" });

  async function loadAll() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const s = supabase as any;
    const [ents, accs, aps, exs] = await Promise.all([
      s.from("gov_entities").select("id,name_ar,name_en").order("name_en"),
      s.from("gfs_coa_accounts").select("code,name_ar,name_en").order("code"),
      s.from("budget_appropriations").select("*"),
      s.from("budget_execution").select("*"),
    ]);
    setEntities((ents.data ?? []) as Entity[]);
    setAccounts((accs.data ?? []) as Acc[]);
    setApprs((aps.data ?? []) as Appr[]);
    setExecs((exs.data ?? []) as Exec[]);
  }
  useEffect(() => { void loadAll(); }, []);

  const filteredApprs = useMemo(() => apprs.filter(
    (a) => (!filterEntity || a.entity_id === filterEntity) && (!filterYear || a.fiscal_year === filterYear),
  ), [apprs, filterEntity, filterYear]);

  function execAggregate(apprId: string) {
    const rows = execs.filter((e) => e.appropriation_id === apprId);
    const actual = rows.reduce((s, e) => s + Number(e.actual_amount || 0), 0);
    const committed = rows.reduce((s, e) => s + Number(e.committed_amount || 0), 0);
    const hasNote = rows.some((e) => e.variance_note && e.variance_note.trim().length > 0);
    return { actual, committed, hasNote };
  }

  async function submitAppr(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("budget_appropriations").insert({
      user_id: u.user.id,
      entity_id: apprForm.entity_id,
      gfs_account_code: apprForm.gfs_account_code,
      fiscal_year: apprForm.fiscal_year,
      original_budget: Number(apprForm.original_budget || 0),
      revised_budget: Number(apprForm.revised_budget || apprForm.original_budget || 0),
    });
    if (error) return toast.error(error.message);
    toast.success("✓");
    setApprForm({ ...apprForm, gfs_account_code: "", original_budget: "", revised_budget: "" });
    void loadAll();
  }

  async function submitExec(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("budget_execution").insert({
      user_id: u.user.id,
      appropriation_id: execForm.appropriation_id,
      period: execForm.period,
      actual_amount: Number(execForm.actual_amount || 0),
      committed_amount: Number(execForm.committed_amount || 0),
      variance_note: execForm.variance_note || null,
    });
    if (error) return toast.error(error.message);
    toast.success("✓");
    setExecForm({ appropriation_id: "", period: "", actual_amount: "", committed_amount: "", variance_note: "" });
    void loadAll();
  }

  return (
    <div className="container mx-auto p-6 space-y-6" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><TrendingUp className="h-7 w-7 text-gold" /> {c.title}</h1>
        <p className="text-muted-foreground mt-1">{c.desc}</p>
      </div>

      <Card className="p-4 grid md:grid-cols-2 gap-3">
        <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterEntity} onChange={(e) => setFilterEntity(e.target.value)}>
          <option value="">{c.entity}: —</option>
          {entities.map((e) => <option key={e.id} value={e.id}>{lang === "ar" ? e.name_ar : e.name_en}</option>)}
        </select>
        <Input value={filterYear} onChange={(e) => setFilterYear(e.target.value)} placeholder={c.year} />
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="font-semibold mb-3">{c.addAppr}</div>
          <form onSubmit={submitAppr} className="space-y-2">
            <select required className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={apprForm.entity_id} onChange={(e) => setApprForm({ ...apprForm, entity_id: e.target.value })}>
              <option value="">{c.entity}</option>
              {entities.map((e) => <option key={e.id} value={e.id}>{lang === "ar" ? e.name_ar : e.name_en}</option>)}
            </select>
            <select required className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={apprForm.gfs_account_code} onChange={(e) => setApprForm({ ...apprForm, gfs_account_code: e.target.value })}>
              <option value="">{c.account}</option>
              {accounts.map((a) => <option key={a.code} value={a.code}>{a.code} — {lang === "ar" ? a.name_ar : a.name_en}</option>)}
            </select>
            <Input required placeholder={c.year} value={apprForm.fiscal_year} onChange={(e) => setApprForm({ ...apprForm, fiscal_year: e.target.value })} />
            <Input required type="number" placeholder={c.original} value={apprForm.original_budget} onChange={(e) => setApprForm({ ...apprForm, original_budget: e.target.value })} />
            <Input type="number" placeholder={c.revised} value={apprForm.revised_budget} onChange={(e) => setApprForm({ ...apprForm, revised_budget: e.target.value })} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4 me-2" /> {c.save}</Button>
          </form>
        </Card>

        <Card className="p-4">
          <div className="font-semibold mb-3">{c.addExec}</div>
          <form onSubmit={submitExec} className="space-y-2">
            <select required className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={execForm.appropriation_id} onChange={(e) => setExecForm({ ...execForm, appropriation_id: e.target.value })}>
              <option value="">—</option>
              {filteredApprs.map((a) => {
                const acc = accounts.find((x) => x.code === a.gfs_account_code);
                return <option key={a.id} value={a.id}>{a.gfs_account_code} — {lang === "ar" ? acc?.name_ar : acc?.name_en} ({a.fiscal_year})</option>;
              })}
            </select>
            <Input required placeholder={c.period} value={execForm.period} onChange={(e) => setExecForm({ ...execForm, period: e.target.value })} />
            <Input required type="number" placeholder={c.actual} value={execForm.actual_amount} onChange={(e) => setExecForm({ ...execForm, actual_amount: e.target.value })} />
            <Input type="number" placeholder={c.committed} value={execForm.committed_amount} onChange={(e) => setExecForm({ ...execForm, committed_amount: e.target.value })} />
            <Input placeholder={c.varianceNote} value={execForm.variance_note} onChange={(e) => setExecForm({ ...execForm, variance_note: e.target.value })} />
            <Button type="submit" className="w-full"><Plus className="h-4 w-4 me-2" /> {c.save}</Button>
          </form>
        </Card>
      </div>

      <div className="space-y-3">
        {filteredApprs.length === 0 && <Card className="p-8 text-center text-muted-foreground">{c.empty}</Card>}
        {filteredApprs.map((a) => {
          const acc = accounts.find((x) => x.code === a.gfs_account_code);
          const ent = entities.find((x) => x.id === a.entity_id);
          const base = Number(a.revised_budget) || Number(a.original_budget) || 0;
          const { actual, committed, hasNote } = execAggregate(a.id);
          const remaining = base - actual - committed;
          const execPct = base > 0 ? (actual / base) * 100 : 0;
          const variancePct = base > 0 ? ((actual - base) / base) * 100 : 0;
          const overThreshold = Math.abs(variancePct) > 10;
          return (
            <Card key={a.id} className="p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">{lang === "ar" ? ent?.name_ar : ent?.name_en} · {a.gfs_account_code}</div>
                  <div className="text-sm text-muted-foreground">{lang === "ar" ? acc?.name_ar : acc?.name_en} · {a.fiscal_year}</div>
                </div>
                <div className="text-end">
                  <div className="text-sm text-muted-foreground">{c.execution}</div>
                  <div className="font-bold text-lg">{execPct.toFixed(1)}%</div>
                </div>
              </div>
              <Progress value={Math.min(100, Math.max(0, execPct))} />
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
                <Stat label={c.original} value={a.original_budget} />
                <Stat label={c.revised} value={a.revised_budget} />
                <Stat label={c.actual} value={actual} />
                <Stat label={c.committed} value={committed} />
                <Stat label={c.remaining} value={remaining} tone={remaining < 0 ? "danger" : "default"} />
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className={overThreshold ? "text-amber-500" : "text-muted-foreground"}>
                  {c.variance}: {variancePct.toFixed(1)}%
                </span>
                {overThreshold && !hasNote && (
                  <span className="text-amber-500">⚠ {c.noVarianceWarn}</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: number; tone?: "default" | "danger" }) {
  return (
    <div className={`rounded-md border border-border/40 px-3 py-2 ${tone === "danger" ? "border-destructive/40 bg-destructive/5" : ""}`}>
      <div className="text-[11px] text-muted-foreground">{label}</div>
      <div className="font-mono">{Number(value).toLocaleString()}</div>
    </div>
  );
}
