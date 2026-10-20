import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { getStudioCapabilities, generateDevProposal } from "@/lib/dev-studio.functions";
import {
  canTransition,
  MAX_PROMPT_CHARS,
  type StudioCapabilities,
  type StudioProposal,
  type StudioStatus,
} from "@/lib/dev-studio";

export const Route = createFileRoute("/_authenticated/admin/dev-studio")({
  head: () => ({ meta: [{ title: "BMK AI Development Studio" }, { name: "robots", content: "noindex" }] }),
  component: DevStudioPage,
});

type AuditEntry = { at: string; event: string };
type Session = {
  id: string;
  prompt: string;
  status: StudioStatus;
  createdAt: string;
  proposal: StudioProposal | null;
  blockedFiles: string[];
  injectionFlags: string[];
  error: string | null;
  audit: AuditEntry[];
};
type StandardUpdate = {
  id: string;
  body: "IFRS" | "IPSAS";
  title: string;
  url: string;
  publishedOn: string;
  effectiveOn: string;
  review: "new" | "under_review" | "approved_for_content" | "not_applicable";
};

const SESSIONS_KEY = "bmk.devStudio.sessions.v1";
const STANDARDS_KEY = "bmk.devStudio.standards.v1";

const STATUS_LABEL: Record<StudioStatus, { ar: string; en: string }> = {
  draft: { ar: "مسودة", en: "Draft" },
  proposed: { ar: "مقترح", en: "Proposed" },
  testing: { ar: "قيد الاختبار", en: "Testing" },
  needs_approval: { ar: "بانتظار الموافقة", en: "Needs approval" },
  approved: { ar: "معتمد", en: "Approved" },
  deployed: { ar: "منشور", en: "Deployed" },
  failed: { ar: "فشل", en: "Failed" },
};

const OFFICIAL_SOURCES = [
  { body: "IFRS", name: "IFRS Foundation — News", url: "https://www.ifrs.org/news-and-events/" },
  { body: "IFRS", name: "IASB Work plan", url: "https://www.ifrs.org/projects/work-plan/" },
  { body: "IPSAS", name: "IPSASB — News", url: "https://www.ipsasb.org/news-events" },
  { body: "IPSAS", name: "IPSASB — Projects / Work plan", url: "https://www.ipsasb.org/consultations-projects" },
];

function load<T>(key: string): T[] {
  try { const v = JSON.parse(localStorage.getItem(key) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

function DevStudioPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const capsFn = useServerFn(getStudioCapabilities);
  const proposeFn = useServerFn(generateDevProposal);
  const [caps, setCaps] = useState<StudioCapabilities | null>(null);
  const [denied, setDenied] = useState(false);
  const [tab, setTab] = useState<"studio" | "standards">("studio");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [updates, setUpdates] = useState<StandardUpdate[]>([]);

  useEffect(() => {
    capsFn().then(setCaps).catch(() => setDenied(true));
    setSessions(load<Session>(SESSIONS_KEY));
    setUpdates(load<StandardUpdate>(STANDARDS_KEY));
  }, [capsFn]);

  const persist = (next: Session[]) => { setSessions(next); localStorage.setItem(SESSIONS_KEY, JSON.stringify(next.slice(0, 50))); };
  const persistUpdates = (next: StandardUpdate[]) => { setUpdates(next); localStorage.setItem(STANDARDS_KEY, JSON.stringify(next)); };
  const stamp = (event: string): AuditEntry => ({ at: new Date().toISOString(), event });

  function move(s: Session, to: StudioStatus, event: string) {
    if (!canTransition(s.status, to)) return;
    persist(sessions.map((x) => (x.id === s.id ? { ...x, status: to, audit: [...x.audit, stamp(event)] } : x)));
  }

  async function submit() {
    const id = crypto.randomUUID();
    const base: Session = { id, prompt, status: "draft", createdAt: new Date().toISOString(), proposal: null, blockedFiles: [], injectionFlags: [], error: null, audit: [stamp("request created")] };
    let list = [base, ...sessions];
    persist(list); setSelected(id); setBusy(true);
    try {
      const r = await proposeFn({ data: { prompt, lang } });
      const upd: Session = r.ok
        ? { ...base, status: r.proposal.refused ? "failed" : "proposed", proposal: r.proposal, blockedFiles: r.blockedFiles, injectionFlags: r.injectionFlags, audit: [...base.audit, stamp(r.proposal.refused ? "AI refused request" : `AI proposal generated (${r.model})`), ...(r.blockedFiles.length ? [stamp(`blocked forbidden paths: ${r.blockedFiles.join(", ")}`)] : [])] }
        : { ...base, status: "failed", error: r.error, audit: [...base.audit, stamp(`failed: ${r.error}`)] };
      list = list.map((x) => (x.id === id ? upd : x));
      persist(list);
      if (r.ok) setPrompt("");
    } catch (e) {
      persist(list.map((x) => (x.id === id ? { ...x, status: "failed", error: (e as Error).message, audit: [...x.audit, stamp("server error")] } : x)));
    } finally { setBusy(false); }
  }

  if (denied) return <div className="p-8 text-foreground">{ar ? "هذه الصفحة للأدمن فقط." : "Admins only."}</div>;
  if (!caps) return <div className="p-8 text-muted-foreground">{ar ? "جارٍ التحميل…" : "Loading…"}</div>;

  const cur = sessions.find((s) => s.id === selected) ?? null;
  const capRows: Array<[keyof StudioCapabilities, string, string]> = [
    ["ai", "توليد الخطة والتعديلات المقترحة", "AI plan & proposed patch"],
    ["repoRead", "قراءة المستودع (Git)", "Repository read (Git)"],
    ["applyPatch", "تطبيق التعديل في فرع معزول", "Apply patch on isolated branch"],
    ["sandboxTests", "اختبارات وتحليل ثابت في بيئة معزولة", "Isolated sandbox tests & static analysis"],
    ["deploy", "خط نشر منفصل", "Separate deploy pipeline"],
    ["rollback", "التراجع", "Rollback"],
  ];

  return (
    <div className="mx-auto max-w-7xl p-6 text-foreground space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">BMK AI Development Studio</h1>
        <p className="text-sm text-muted-foreground">{ar ? "نموذج أولي: يقترح الذكاء الاصطناعي خطة وتعديلات فقط. لا يطبّق ملفات ولا يشغّل اختبارات ولا ينشر حتى تُربط البنية المطلوبة. ليست بديلًا كاملًا لـ Lovable." : "Prototype: AI only proposes a plan and changes. It does not apply files, run tests or deploy until the required infrastructure is connected. Not a full Lovable replacement."}</p>
        <div className="flex gap-2">
          <Button variant={tab === "studio" ? "default" : "outline"} onClick={() => setTab("studio")}>{ar ? "طلبات التطوير" : "Dev requests"}</Button>
          <Button variant={tab === "standards" ? "default" : "outline"} onClick={() => setTab("standards")}>{ar ? "مراقبة IFRS / IPSAS" : "IFRS / IPSAS monitor"}</Button>
        </div>
      </header>

      {tab === "studio" ? (
        <>
          <section className="card-elevated p-4">
            <h2 className="font-semibold mb-2">{ar ? "حالة الربط" : "Connection status"}</h2>
            <ul className="grid gap-1 sm:grid-cols-2 text-sm">
              {capRows.map(([k, a, e]) => (
                <li key={k} className="flex justify-between gap-2 border-b border-border/40 py-1">
                  <span>{ar ? a : e}</span>
                  <span className={caps[k] ? "text-primary font-semibold" : "text-muted-foreground"}>{caps[k] ? (ar ? "متصل" : "Connected") : (ar ? "غير متصل — يتطلب إعداد المالك" : "Not connected — owner setup required")}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="card-elevated p-3 space-y-2">
              <h2 className="font-semibold">{ar ? "الجلسات (محفوظة في هذا المتصفح)" : "Sessions (this browser only)"}</h2>
              {sessions.length === 0 && <p className="text-sm text-muted-foreground">{ar ? "لا طلبات بعد." : "No requests yet."}</p>}
              {sessions.map((s) => (
                <button key={s.id} onClick={() => setSelected(s.id)} className={`block w-full text-start rounded p-2 text-sm border ${s.id === selected ? "border-primary" : "border-border/40"}`}>
                  <span className="block truncate">{s.proposal?.title ?? s.prompt}</span>
                  <span className="text-xs text-muted-foreground">{ar ? STATUS_LABEL[s.status].ar : STATUS_LABEL[s.status].en}</span>
                </button>
              ))}
            </aside>

            <main className="space-y-4">
              <section className="card-elevated p-4 space-y-2">
                <label htmlFor="studio-prompt" className="font-semibold block">{ar ? "صف التعديل المطلوب" : "Describe the change"}</label>
                <textarea id="studio-prompt" value={prompt} maxLength={MAX_PROMPT_CHARS} onChange={(e) => setPrompt(e.target.value)} rows={5} className="w-full rounded border border-border bg-background p-2 text-sm" placeholder={ar ? "مثال: أضف زر مشاركة لصفحة الشهادة…" : "e.g. Add a share button to the certificate page…"} />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{prompt.length}/{MAX_PROMPT_CHARS}</span>
                  <Button onClick={submit} disabled={busy || !caps.ai || prompt.trim().length < 10}>{busy ? (ar ? "جارٍ التوليد…" : "Generating…") : (ar ? "اقترح خطة وتعديلات" : "Propose plan & changes")}</Button>
                </div>
              </section>

              {cur && (
                <section className="card-elevated p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">{cur.proposal?.title ?? (ar ? "طلب" : "Request")}</h2>
                    <span className="rounded bg-muted px-2 py-1 text-xs">{ar ? STATUS_LABEL[cur.status].ar : STATUS_LABEL[cur.status].en}</span>
                  </div>
                  {cur.error && <p role="alert" className="text-destructive text-sm">{cur.error}</p>}
                  {cur.injectionFlags.length > 0 && <p className="text-sm text-destructive">{ar ? "تحذير: الطلب يحتوي على أنماط مشبوهة: " : "Warning: suspicious patterns: "}{cur.injectionFlags.join(", ")}</p>}
                  {cur.proposal?.refused && <p className="text-sm">{ar ? "رفض المساعد: " : "AI refused: "}{cur.proposal.refusalReason}</p>}
                  {cur.proposal && (
                    <>
                      <div><h3 className="font-semibold text-sm mb-1">{ar ? "الخطة" : "Plan"}</h3><ol className="list-decimal ps-5 text-sm space-y-1">{cur.proposal.plan.map((p, i) => <li key={i}>{p}</li>)}</ol></div>
                      <div>
                        <h3 className="font-semibold text-sm mb-1">{ar ? "الملفات المقترحة و diff" : "Proposed files & diff"}</h3>
                        {cur.blockedFiles.length > 0 && <p className="text-xs text-destructive mb-2">{ar ? "مسارات محظورة حُذفت: " : "Forbidden paths removed: "}{cur.blockedFiles.join(", ")}</p>}
                        {cur.proposal.files.map((f) => (
                          <details key={f.path} className="mb-2 rounded border border-border/40">
                            <summary className="cursor-pointer p-2 text-sm"><code>{f.action}</code> {f.path} — {f.summary}</summary>
                            <pre dir="ltr" className="overflow-x-auto p-2 text-xs bg-muted/40 whitespace-pre">{f.diff || (ar ? "(لا diff)" : "(no diff)")}</pre>
                          </details>
                        ))}
                        <p className="text-xs text-muted-foreground">{ar ? "الـ diff مقترح دون قراءة المستودع وقد لا يطابق الملفات الحالية." : "Diffs are proposed without reading the repository and may not match current files."}</p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div><h3 className="font-semibold text-sm mb-1">{ar ? "الاختبارات المقترحة" : "Suggested tests"}</h3><ul className="list-disc ps-5 text-sm">{cur.proposal.tests.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
                        <div><h3 className="font-semibold text-sm mb-1">{ar ? "المخاطر" : "Risks"}</h3><ul className="list-disc ps-5 text-sm">{cur.proposal.risks.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
                      </div>
                    </>
                  )}
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{ar ? "سجل الاختبارات" : "Test log"}</h3>
                    <p className="text-sm text-muted-foreground">{ar ? "لم تُشغّل أي اختبارات: مشغّل الاختبارات المعزول غير متصل." : "No tests run: isolated test runner is not connected."}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" disabled={!caps.sandboxTests || !canTransition(cur.status, "testing")} title={ar ? "يتطلب مشغّل اختبارات معزول" : "Requires isolated test runner"}>{ar ? "شغّل الاختبارات (غير متصل)" : "Run tests (not connected)"}</Button>
                    <Button variant="outline" disabled={!canTransition(cur.status, "approved")} onClick={() => move(cur, "approved", "admin approved")}>{ar ? "اعتماد" : "Approve"}</Button>
                    <Button variant="outline" disabled={!caps.deploy || !canTransition(cur.status, "deployed")} title={ar ? "يتطلب خط نشر منفصل" : "Requires deploy pipeline"}>{ar ? "انشر (غير متصل)" : "Deploy (not connected)"}</Button>
                    <Button variant="ghost" disabled={!canTransition(cur.status, "draft")} onClick={() => move(cur, "draft", "returned to draft")}>{ar ? "إرجاع لمسودة" : "Back to draft"}</Button>
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{ar ? "سجل التدقيق" : "Audit log"}</h3>
                    <ul className="text-xs space-y-1" dir="ltr">{cur.audit.map((a, i) => <li key={i}><time>{a.at}</time> — {a.event}</li>)}</ul>
                    <p className="text-xs text-muted-foreground mt-1">{ar ? "طلبات الذكاء الاصطناعي تُسجّل أيضًا في سجل بوابة AI على الخادم." : "AI calls are also recorded server-side in the AI gateway log."}</p>
                  </div>
                </section>
              )}
            </main>
          </div>
        </>
      ) : (
        <StandardsMonitor ar={ar} updates={updates} onChange={persistUpdates} />
      )}
    </div>
  );
}

function StandardsMonitor({ ar, updates, onChange }: { ar: boolean; updates: StandardUpdate[]; onChange: (u: StandardUpdate[]) => void }) {
  const [form, setForm] = useState<Omit<StandardUpdate, "id">>({ body: "IFRS", title: "", url: "", publishedOn: "", effectiveOn: "", review: "new" });
  const validUrl = /^https:\/\/(www\.)?(ifrs\.org|ipsasb\.org|ifac\.org)\//.test(form.url);
  const reviewLabel: Record<StandardUpdate["review"], [string, string]> = {
    new: ["جديد", "New"], under_review: ["قيد المراجعة", "Under review"], approved_for_content: ["معتمد لتحديث المحتوى", "Approved for content"], not_applicable: ["غير منطبق", "Not applicable"],
  };
  return (
    <section className="space-y-4">
      <div className="card-elevated p-4">
        <h2 className="font-semibold mb-2">{ar ? "المصادر الرسمية" : "Official sources"}</h2>
        <ul className="text-sm space-y-1">{OFFICIAL_SOURCES.map((s) => <li key={s.url}><span className="font-semibold">{s.body}</span> — <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul>
        <p className="text-xs text-muted-foreground mt-2">{ar ? "لا يوجد جلب تلقائي بعد. سجّل التحديثات يدويًا بعنوان ورابط فقط، دون نسخ نصوص محمية. لا يتغير أي منطق محاسبي دون اعتماد." : "No automatic fetching yet. Log updates manually with a title and link only, without copying protected text. No accounting logic changes without approval."}</p>
      </div>
      <form className="card-elevated p-4 grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!validUrl || !form.title.trim()) { toast.error(ar ? "أدخل عنوانًا ورابطًا رسميًا" : "Enter a title and an official link"); return; } onChange([{ ...form, id: crypto.randomUUID() }, ...updates]); setForm({ ...form, title: "", url: "", publishedOn: "", effectiveOn: "" }); }}>
        <select aria-label={ar ? "الجهة" : "Body"} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value as StandardUpdate["body"] })} className="rounded border border-border bg-background p-2 text-sm"><option>IFRS</option><option>IPSAS</option></select>
        <input aria-label={ar ? "العنوان" : "Title"} maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={ar ? "العنوان" : "Title"} className="rounded border border-border bg-background p-2 text-sm" />
        <input aria-label={ar ? "الرابط الرسمي" : "Official URL"} dir="ltr" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://www.ifrs.org/..." className="rounded border border-border bg-background p-2 text-sm" />
        <label className="text-xs">{ar ? "تاريخ النشر" : "Published"}<input type="date" value={form.publishedOn} onChange={(e) => setForm({ ...form, publishedOn: e.target.value })} className="block w-full rounded border border-border bg-background p-2 text-sm" /></label>
        <label className="text-xs">{ar ? "تاريخ النفاذ" : "Effective"}<input type="date" value={form.effectiveOn} onChange={(e) => setForm({ ...form, effectiveOn: e.target.value })} className="block w-full rounded border border-border bg-background p-2 text-sm" /></label>
        <Button type="submit" className="self-end">{ar ? "تسجيل التحديث" : "Log update"}</Button>
      </form>
      <div className="card-elevated p-4 overflow-x-auto">
        <h2 className="font-semibold mb-2">{ar ? "السجل (هذا المتصفح فقط)" : "Log (this browser only)"}</h2>
        {updates.length === 0 ? <p className="text-sm text-muted-foreground">{ar ? "لا تحديثات مسجلة." : "No updates logged."}</p> : (
          <table className="w-full text-sm"><thead><tr className="text-start"><th className="text-start">{ar ? "الجهة" : "Body"}</th><th className="text-start">{ar ? "العنوان" : "Title"}</th><th className="text-start">{ar ? "النشر" : "Published"}</th><th className="text-start">{ar ? "النفاذ" : "Effective"}</th><th className="text-start">{ar ? "المراجعة" : "Review"}</th></tr></thead>
            <tbody>{updates.map((u) => (
              <tr key={u.id} className="border-t border-border/40"><td>{u.body}</td><td><a className="underline" href={u.url} target="_blank" rel="noopener noreferrer">{u.title}</a></td><td>{u.publishedOn || "—"}</td><td>{u.effectiveOn || "—"}</td>
                <td><select aria-label={ar ? "حالة المراجعة" : "Review status"} value={u.review} onChange={(e) => onChange(updates.map((x) => x.id === u.id ? { ...x, review: e.target.value as StandardUpdate["review"] } : x))} className="rounded border border-border bg-background p-1 text-xs">{(Object.keys(reviewLabel) as StandardUpdate["review"][]).map((k) => <option key={k} value={k}>{ar ? reviewLabel[k][0] : reviewLabel[k][1]}</option>)}</select></td></tr>
            ))}</tbody></table>
        )}
      </div>
    </section>
  );
}
