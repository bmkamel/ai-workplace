import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { ShieldAlert, Sparkles, Trash2, Plus, Loader2, CheckCircle2 } from "lucide-react";
import {
  listRisks, createRisk, updateRiskStatus, deleteRisk, assessRiskAI,
  listCompliance, seedCompliance, updateComplianceCheck,
} from "@/lib/risk.functions";

export const Route = createFileRoute("/_authenticated/risk")({
  head: () => ({ meta: [{ title: "إدارة المخاطر والامتثال — BMK" }] }),
  component: RiskPage,
});

type Risk = {
  id: string; title: string; description: string | null; category: string;
  likelihood: number; impact: number; risk_score: number; status: string;
  mitigation: string | null; owner: string | null; due_date: string | null;
  ai_assessment: Record<string, unknown> | null;
};
type Check = {
  id: string; framework: string; control_ref: string; control_title: string;
  status: string; notes: string | null; evidence: string | null; last_reviewed_at: string | null;
};

const CATEGORIES = ["operational", "financial", "compliance", "strategic", "cyber", "reputation"] as const;
const STATUSES = ["open", "mitigating", "monitoring", "closed"] as const;

function scoreColor(s: number) {
  if (s >= 20) return "bg-red-600 text-white";
  if (s >= 12) return "bg-orange-500 text-white";
  if (s >= 6) return "bg-yellow-500 text-black";
  return "bg-green-600 text-white";
}

function RiskPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [tab, setTab] = useState<"risks" | "compliance">("risks");
  const [risks, setRisks] = useState<Risk[]>([]);
  const [checks, setChecks] = useState<Check[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", description: "", category: "operational" as (typeof CATEGORIES)[number],
    likelihood: 3, impact: 3, owner: "", mitigation: "",
  });

  const fnListR = useServerFn(listRisks);
  const fnCreateR = useServerFn(createRisk);
  const fnUpdR = useServerFn(updateRiskStatus);
  const fnDelR = useServerFn(deleteRisk);
  const fnAssess = useServerFn(assessRiskAI);
  const fnListC = useServerFn(listCompliance);
  const fnSeedC = useServerFn(seedCompliance);
  const fnUpdC = useServerFn(updateComplianceCheck);

  async function reloadR() {
    try { const r = await fnListR(); setRisks(r.risks as Risk[]); } catch (e) { toast.error((e as Error).message); }
  }
  async function reloadC() {
    try { const r = await fnListC(); setChecks(r.checks as Check[]); } catch (e) { toast.error((e as Error).message); }
  }
  useEffect(() => { reloadR(); reloadC(); }, []);

  async function addRisk(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBusy("create");
    try {
      await fnCreateR({ data: { ...form, description: form.description || undefined, owner: form.owner || undefined, mitigation: form.mitigation || undefined } });
      setForm({ title: "", description: "", category: "operational", likelihood: 3, impact: 3, owner: "", mitigation: "" });
      toast.success(ar ? "تم إضافة المخاطرة" : "Risk added");
      reloadR();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  async function assess(id: string) {
    setBusy(id);
    try {
      await fnAssess({ data: { id } });
      toast.success(ar ? "تم تقييم AI" : "AI assessment complete");
      reloadR();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  async function seed(fw: "IFRS" | "COSO" | "SOX") {
    setBusy("seed-" + fw);
    try { await fnSeedC({ data: { framework: fw } }); toast.success(fw + " ✓"); reloadC(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setBusy(null); }
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">{ar ? "مركز المخاطر والامتثال" : "Risk & Compliance Center"}</h1>
          <p className="text-sm text-muted-foreground">{ar ? "سجل المخاطر + قوائم تحقق COSO / IFRS / SOX" : "Risk register + COSO / IFRS / SOX checklists"}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b">
        {(["risks", "compliance"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 -mb-px border-b-2 ${tab === t ? "border-primary text-primary font-medium" : "border-transparent text-muted-foreground"}`}>
            {t === "risks" ? (ar ? "سجل المخاطر" : "Risk Register") : (ar ? "الامتثال" : "Compliance")}
          </button>
        ))}
      </div>

      {tab === "risks" && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={addRisk} className="lg:col-span-1 space-y-3 bg-card border rounded-lg p-4">
            <h2 className="font-semibold flex items-center gap-2"><Plus className="w-4 h-4" />{ar ? "إضافة مخاطرة" : "Add Risk"}</h2>
            <input className="w-full border rounded px-3 py-2 bg-background" placeholder={ar ? "العنوان" : "Title"} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <textarea className="w-full border rounded px-3 py-2 bg-background" rows={3} placeholder={ar ? "الوصف" : "Description"} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <select className="w-full border rounded px-3 py-2 bg-background" value={form.category} onChange={e => setForm({ ...form, category: e.target.value as (typeof CATEGORIES)[number] })}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs">{ar ? "الاحتمال" : "Likelihood"} ({form.likelihood})
                <input type="range" min={1} max={5} value={form.likelihood} onChange={e => setForm({ ...form, likelihood: +e.target.value })} className="w-full" />
              </label>
              <label className="text-xs">{ar ? "الأثر" : "Impact"} ({form.impact})
                <input type="range" min={1} max={5} value={form.impact} onChange={e => setForm({ ...form, impact: +e.target.value })} className="w-full" />
              </label>
            </div>
            <div className="text-sm">{ar ? "الدرجة" : "Score"}: <span className={`px-2 py-0.5 rounded ${scoreColor(form.likelihood * form.impact)}`}>{form.likelihood * form.impact}</span></div>
            <input className="w-full border rounded px-3 py-2 bg-background" placeholder={ar ? "المسؤول" : "Owner"} value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} />
            <textarea className="w-full border rounded px-3 py-2 bg-background" rows={2} placeholder={ar ? "خطة التخفيف" : "Mitigation"} value={form.mitigation} onChange={e => setForm({ ...form, mitigation: e.target.value })} />
            <button disabled={busy === "create"} className="w-full bg-primary text-primary-foreground rounded py-2 font-medium disabled:opacity-50">
              {busy === "create" ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : (ar ? "حفظ" : "Save")}
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {risks.length === 0 && <div className="text-center text-muted-foreground py-12 border rounded-lg">{ar ? "لا توجد مخاطر مسجلة" : "No risks registered yet"}</div>}
            {risks.map(r => (
              <div key={r.id} className="bg-card border rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${scoreColor(r.risk_score)}`}>{r.risk_score}</span>
                      <h3 className="font-semibold">{r.title}</h3>
                      <span className="text-xs px-2 py-0.5 bg-muted rounded">{r.category}</span>
                    </div>
                    {r.description && <p className="text-sm text-muted-foreground mt-1">{r.description}</p>}
                    <div className="text-xs text-muted-foreground mt-2">L{r.likelihood} × I{r.impact} {r.owner && `• ${r.owner}`}</div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <select value={r.status} onChange={async e => { await fnUpdR({ data: { id: r.id, status: e.target.value as (typeof STATUSES)[number] } }); reloadR(); }}
                      className="text-xs border rounded px-2 py-1 bg-background">
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={() => assess(r.id)} disabled={busy === r.id} className="text-xs flex items-center gap-1 px-2 py-1 border rounded hover:bg-accent disabled:opacity-50">
                      {busy === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />} AI
                    </button>
                    <button onClick={async () => { if (confirm(ar ? "حذف؟" : "Delete?")) { await fnDelR({ data: { id: r.id } }); reloadR(); } }}
                      className="text-xs flex items-center gap-1 px-2 py-1 border rounded hover:bg-destructive hover:text-destructive-foreground">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                {r.ai_assessment && (
                  <div className="mt-3 p-3 bg-muted/50 rounded text-xs space-y-1">
                    <div className="font-semibold flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Assessment</div>
                    {typeof r.ai_assessment.rationale === "string" && <div>{r.ai_assessment.rationale}</div>}
                    {Array.isArray(r.ai_assessment.recommended_mitigations) && (
                      <ul className="list-disc ms-5">{(r.ai_assessment.recommended_mitigations as string[]).map((m, i) => <li key={i}>{m}</li>)}</ul>
                    )}
                    {typeof r.ai_assessment.residual_risk_estimate === "string" &&
                      <div>{ar ? "المخاطر المتبقية" : "Residual"}: <strong>{r.ai_assessment.residual_risk_estimate}</strong></div>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "compliance" && (
        <div className="space-y-6">
          <div className="flex gap-2 flex-wrap">
            {(["IFRS", "COSO", "SOX"] as const).map(fw => (
              <button key={fw} onClick={() => seed(fw)} disabled={busy === "seed-" + fw}
                className="px-3 py-1.5 border rounded text-sm hover:bg-accent disabled:opacity-50">
                {busy === "seed-" + fw ? <Loader2 className="w-3 h-3 animate-spin" /> : `+ ${fw}`}
              </button>
            ))}
          </div>
          {["IFRS", "COSO", "SOX"].map(fw => {
            const items = checks.filter(c => c.framework === fw);
            if (!items.length) return null;
            const done = items.filter(c => c.status === "compliant").length;
            return (
              <div key={fw} className="bg-card border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-lg">{fw}</h3>
                  <div className="text-sm text-muted-foreground">{done} / {items.length} {ar ? "مكتمل" : "compliant"}</div>
                </div>
                <div className="space-y-2">
                  {items.map(c => (
                    <div key={c.id} className="flex items-center gap-3 p-2 border rounded">
                      <CheckCircle2 className={`w-5 h-5 ${c.status === "compliant" ? "text-green-600" : c.status === "partial" ? "text-yellow-600" : c.status === "non_compliant" ? "text-red-600" : "text-muted-foreground"}`} />
                      <div className="flex-1">
                        <div className="text-sm font-medium">{c.control_ref} — {c.control_title}</div>
                        {c.notes && <div className="text-xs text-muted-foreground">{c.notes}</div>}
                      </div>
                      <select value={c.status} onChange={async e => { await fnUpdC({ data: { id: c.id, status: e.target.value as "pending" | "compliant" | "partial" | "non_compliant" } }); reloadC(); }}
                        className="text-xs border rounded px-2 py-1 bg-background">
                        <option value="pending">pending</option>
                        <option value="compliant">compliant</option>
                        <option value="partial">partial</option>
                        <option value="non_compliant">non_compliant</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {checks.length === 0 && <div className="text-center text-muted-foreground py-12 border rounded-lg">{ar ? "اختر إطار عمل لبدء قائمة التحقق" : "Pick a framework to seed checklist"}</div>}
        </div>
      )}
    </div>
  );
}
