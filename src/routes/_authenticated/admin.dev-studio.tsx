import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";
import { getStudioCapabilities, generateDevProposal, applyProposalToBranch, getBranchStatus, approveAndMerge, getStudioRepoInfo, reviewBranchWithAI, readRepoFile, summariseStandardUpdate, listRepoBranches, listBranchCommits, getBranchRunLogs, rerunFailedChecks, cancelBranchRun, closeStudioPr, commentOnPr, requestRollback, type RepoInfo } from "@/lib/dev-studio.functions";
import {
  canTransition,
  MAX_PROMPT_CHARS,
  type StudioCapabilities,
  type StudioProposal,
  type StudioReview,
  type StudioStatus,
  type StandardsSummary,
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
  grounded?: boolean;
  branch?: string;
  pr?: { number: number; url: string };
  headSha?: string;
  checks?: { state: string; runs: Array<{ name: string; conclusion: string | null; url: string }> };
  realDiff?: Array<{ filename: string; status: string; patch?: string }>;
  aiReview?: { review: StudioReview; model: string; headSha: string };
  mergeSha?: string;
};
type RunLog = { id: number; name: string; status: string; conclusion: string | null; url: string; failedLogs: Array<{ job: string; url: string; excerpt: string | null }> };
type CommitRow = { sha: string; message: string; author: string; date: string };
type StandardUpdate = {
  id: string;
  body: "IFRS" | "IPSAS";
  title: string;
  url: string;
  publishedOn: string;
  effectiveOn: string;
  review: "new" | "under_review" | "approved_for_content" | "not_applicable";
  notes?: string;
  aiSummary?: StandardsSummary;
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
  const applyFn = useServerFn(applyProposalToBranch);
  const statusFn = useServerFn(getBranchStatus);
  const mergeFn = useServerFn(approveAndMerge);
  const reviewFn = useServerFn(reviewBranchWithAI);
  const readFileFn = useServerFn(readRepoFile);
  const [fileView, setFileView] = useState<{ path: string; content: string | null } | null>(null);
  const [caps, setCaps] = useState<StudioCapabilities | null>(null);
  const [denied, setDenied] = useState(false);
  const [tab, setTab] = useState<"studio" | "standards">("studio");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [updates, setUpdates] = useState<StandardUpdate[]>([]);
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [repoError, setRepoError] = useState<string | null>(null);
  const repoFn = useServerFn(getStudioRepoInfo);
  const branchesFn = useServerFn(listRepoBranches);
  const commitsFn = useServerFn(listBranchCommits);
  const logsFn = useServerFn(getBranchRunLogs);
  const rerunFn = useServerFn(rerunFailedChecks);
  const cancelFn = useServerFn(cancelBranchRun);
  const closePrFn = useServerFn(closeStudioPr);
  const commentFn = useServerFn(commentOnPr);
  const rollbackFn = useServerFn(requestRollback);
  const [branches, setBranches] = useState<string[]>([]);
  const [histBranch, setHistBranch] = useState<string>("");
  const [commits, setCommits] = useState<CommitRow[] | null>(null);
  const [runLogs, setRunLogs] = useState<Record<string, RunLog[]>>({});
  const [commentText, setCommentText] = useState("");

  function refreshRepo() {
    setRepoError(null);
    repoFn().then((r) => { if (r.ok) setRepoInfo(r.info); else setRepoError(r.error); }).catch((e) => setRepoError((e as Error).message));
    branchesFn().then((r) => { if (r.ok) setBranches(r.branches); }).catch(() => {});
  }

  async function loadHistory(branch: string) {
    setHistBranch(branch); setCommits(null);
    const r = await commitsFn({ data: { branch } });
    if (r.ok) setCommits(r.commits); else toast.error(r.error);
  }

  async function loadRunLogs(s: Session) {
    if (!s.branch) return;
    setBusy(true);
    try {
      const r = await logsFn({ data: { branch: s.branch } });
      if (r.ok) setRunLogs((prev) => ({ ...prev, [s.id]: r.runs }));
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function rerunFailed(s: Session) {
    if (!s.branch) return;
    setBusy(true);
    try {
      const r = await rerunFn({ data: { branch: s.branch } });
      if (r.ok) { toast.success(ar ? `أُعيد تشغيل الوظائف الفاشلة في ${r.name}` : `Re-ran failed jobs in ${r.name}`); patch(s.id, (x) => ({ ...x, audit: [...x.audit, stamp(`rerun failed jobs: ${r.name}`)] })); }
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function cancelRun(s: Session) {
    if (!s.branch) return;
    setBusy(true);
    try {
      const r = await cancelFn({ data: { branch: s.branch } });
      if (r.ok) { toast.success(ar ? "أُلغي التشغيل الجاري" : "Cancelled the running job"); patch(s.id, (x) => ({ ...x, audit: [...x.audit, stamp(`cancelled run: ${r.name}`)] })); }
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function closePr(s: Session) {
    if (!s.pr) return;
    setBusy(true);
    try {
      const r = await closePrFn({ data: { prNumber: s.pr.number } });
      if (r.ok) { patch(s.id, (x) => ({ ...x, status: canTransition(x.status, "draft") ? "draft" : x.status, audit: [...x.audit, stamp(`PR #${s.pr!.number} closed (branch kept)`)] })); toast.success(ar ? "أُغلق الـ PR وبقي الفرع" : "PR closed, branch kept"); }
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function sendComment(s: Session) {
    if (!s.pr || commentText.trim().length < 2) return;
    setBusy(true);
    try {
      const r = await commentFn({ data: { prNumber: s.pr.number, body: commentText } });
      if (r.ok) { patch(s.id, (x) => ({ ...x, audit: [...x.audit, stamp(`review comment posted on PR #${s.pr!.number}`)] })); setCommentText(""); toast.success(ar ? "نُشر التعليق على الـ PR" : "Comment posted on the PR"); }
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function rollback(s: Session) {
    if (!s.pr) return;
    const typed = window.prompt(ar ? `اكتب REVERT لإنشاء PR تراجع عن الدمج #${s.pr.number}` : `Type REVERT to create a rollback PR for merge #${s.pr.number}`);
    if (typed !== "REVERT") return;
    setBusy(true);
    try {
      const r = await rollbackFn({ data: { prNumber: s.pr.number } });
      if (r.ok) { patch(s.id, (x) => ({ ...x, audit: [...x.audit, stamp(`rollback PR #${r.pr.number} created (needs checks + approval)`)] })); toast.success(ar ? `أُنشئ PR التراجع #${r.pr.number} — يحتاج فحوصات واعتمادًا مثل أي تغيير` : `Rollback PR #${r.pr.number} created — needs checks + approval like any change`); }
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  useEffect(() => {
    capsFn().then((c) => { setCaps(c); if (c.applyPatch) refreshRepo(); }).catch(() => setDenied(true));
    setSessions(load<Session>(SESSIONS_KEY));
    setUpdates(load<StandardUpdate>(STANDARDS_KEY));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capsFn]);

  const persist = (next: Session[]) => { setSessions(next); localStorage.setItem(SESSIONS_KEY, JSON.stringify(next.slice(0, 50))); };
  const persistUpdates = (next: StandardUpdate[]) => { setUpdates(next); localStorage.setItem(STANDARDS_KEY, JSON.stringify(next)); };
  const stamp = (event: string): AuditEntry => ({ at: new Date().toISOString(), event });

  function move(s: Session, to: StudioStatus, event: string) {
    if (!canTransition(s.status, to)) return;
    persist(sessions.map((x) => (x.id === s.id ? { ...x, status: to, audit: [...x.audit, stamp(event)] } : x)));
  }

  function patch(id: string, fn: (s: Session) => Session) {
    setSessions((prev) => { const next = prev.map((x) => (x.id === id ? fn(x) : x)); localStorage.setItem(SESSIONS_KEY, JSON.stringify(next.slice(0, 50))); return next; });
  }

  async function applyToBranch(s: Session) {
    if (!s.proposal) return;
    setBusy(true);
    try {
      const r = await applyFn({ data: { sessionId: s.id, title: s.proposal.title, files: s.proposal.files.map((f) => ({ path: f.path, action: f.action, content: f.content })) } });
      patch(s.id, (x) => r.ok
        ? { ...x, status: canTransition(x.status, "testing") ? "testing" : x.status, branch: r.branch, pr: r.pr, audit: [...x.audit, stamp(`branch ${r.branch} + PR #${r.pr.number} (CI started on GitHub Actions)`)] }
        : { ...x, audit: [...x.audit, stamp(`apply failed: ${r.error}`)] });
      if (!r.ok) toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function refreshStatus(s: Session) {
    if (!s.branch) return;
    setBusy(true);
    try {
      const r = await statusFn({ data: { branch: s.branch } });
      if (!r.ok) { toast.error(r.error); patch(s.id, (x) => ({ ...x, audit: [...x.audit, stamp(`status failed: ${r.error}`)] })); return; }
      patch(s.id, (x) => {
        const to: StudioStatus | null = r.checks.state === "success" ? "needs_approval" : r.checks.state === "failure" ? "failed" : null;
        return { ...x, headSha: r.headSha, checks: r.checks, realDiff: r.diff.files, status: to && canTransition(x.status, to) ? to : x.status, audit: [...x.audit, stamp(`checks ${r.checks.state} @ ${r.headSha.slice(0, 7)}`)] };
      });
    } finally { setBusy(false); }
  }

  async function approve(s: Session) {
    if (!s.branch || !s.pr || !s.headSha) return;
    const typed = window.prompt(ar ? `اكتب APPROVE لاعتماد ودمج ${s.headSha.slice(0, 7)}` : `Type APPROVE to approve and merge ${s.headSha.slice(0, 7)}`);
    if (typed !== "APPROVE") return;
    setBusy(true);
    try {
      const r = await mergeFn({ data: { branch: s.branch, prNumber: s.pr.number, approvedHeadSha: s.headSha, confirm: typed } });
      patch(s.id, (x) => r.ok
        ? { ...x, status: "approved", mergeSha: r.mergeSha, audit: [...x.audit, stamp(`approved & merged → ${r.mergeSha.slice(0, 7)}`)] }
        : { ...x, audit: [...x.audit, stamp(`merge refused: ${r.error}`)] });
      if (!r.ok) toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function aiReview(s: Session) {
    if (!s.branch) return;
    setBusy(true);
    try {
      const r = await reviewFn({ data: { branch: s.branch, lang } });
      patch(s.id, (x) => r.ok
        ? { ...x, aiReview: { review: r.review, model: r.model, headSha: r.headSha }, audit: [...x.audit, stamp(`AI advisory review (${r.model}): ${r.review.recommendation}`)] }
        : { ...x, audit: [...x.audit, stamp(`AI review failed: ${r.error}`)] });
      if (!r.ok) toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function viewFile(path: string) {
    setBusy(true);
    try {
      const r = await readFileFn({ data: { path } });
      if (r.ok) setFileView({ path, content: r.content });
      else toast.error(r.error);
    } finally { setBusy(false); }
  }

  async function submit() {
    const id = crypto.randomUUID();
    const base: Session = { id, prompt, status: "draft", createdAt: new Date().toISOString(), proposal: null, blockedFiles: [], injectionFlags: [], error: null, audit: [stamp("request created")] };
    let list = [base, ...sessions];
    persist(list); setSelected(id); setBusy(true);
    try {
      const r = await proposeFn({ data: { prompt, lang } });
      const upd: Session = r.ok
        ? { ...base, status: r.proposal.refused ? "failed" : "proposed", proposal: r.proposal, blockedFiles: r.blockedFiles, injectionFlags: r.injectionFlags, grounded: r.grounded, audit: [...base.audit, stamp(r.proposal.refused ? "AI refused request" : `AI proposal generated (${r.model}${r.grounded ? ", grounded in repo files" : ", ungrounded"})`), ...(r.blockedFiles.length ? [stamp(`blocked forbidden paths: ${r.blockedFiles.join(", ")}`)] : [])] }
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
    ["ciControl", "إعادة تشغيل/إلغاء فحوصات CI وسجلاتها", "CI rerun/cancel & real logs"],
    ["rollbackPr", "التراجع عبر PR عكسي (يحتاج اعتمادًا)", "Rollback via revert PR (needs approval)"],
    ["deploy", "نشر الإنتاج (لا واجهة متاحة)", "Production deploy (no API available)"],
    ["rollback", "تراجع فوري آلي (غير مدعوم — اليدوي فقط)", "Instant auto-rollback (unsupported — manual only)"],
  ];

  return (
    <div className="mx-auto max-w-7xl p-6 text-foreground space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">BMK AI Development Studio</h1>
        <p className="text-sm text-muted-foreground">{ar ? "يقترح الذكاء الاصطناعي خطة وتعديلات. عند ربط GitHub يمكن تطبيقها على فرع معزول واختبارها عبر CI ودمجها بموافقة صريحة؛ النشر يبقى يدويًا من Lovable. ليست بديلًا كاملًا لـ Lovable." : "AI proposes a plan and changes. Once GitHub is linked, they can be applied to an isolated branch, tested via CI and merged with explicit approval; publishing stays manual in Lovable. Not a full Lovable replacement."}</p>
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
            <div className="mt-3 rounded border border-border/40 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-sm">GitHub</h3>
                {caps.applyPatch ? (
                  <Button variant="outline" size="sm" disabled={busy} onClick={refreshRepo}>{ar ? "تحديث" : "Refresh"}</Button>
                ) : (
                  <Button size="sm" asChild><a href="https://lovable.dev/connectors/github" target="_blank" rel="noopener noreferrer">{ar ? "ربط GitHub بالمشروع" : "Connect GitHub to the project"}</a></Button>
                )}
              </div>
              {caps.applyPatch ? (
                repoInfo ? (
                  <div className="text-sm space-y-1">
                    <p><span className="text-muted-foreground">{ar ? "المستودع:" : "Repository:"}</span> <code dir="ltr">{repoInfo.fullName}</code></p>
                    <p><span className="text-muted-foreground">{ar ? "الفرع الافتراضي:" : "Default branch:"}</span> <code dir="ltr">{repoInfo.defaultBranch}</code> @ <code dir="ltr">{repoInfo.headSha.slice(0, 7)}</code></p>
                    <div>
                      <p className="text-muted-foreground">{ar ? "طلبات الدمج المفتوحة:" : "Open pull requests:"}</p>
                      {repoInfo.openPrs.length === 0 ? <p className="text-xs text-muted-foreground">{ar ? "لا يوجد." : "None."}</p> : (
                        <ul className="text-xs space-y-1">{repoInfo.openPrs.map((p) => <li key={p.number}><a className="underline" href={p.url} target="_blank" rel="noopener noreferrer">PR #{p.number}</a> <code dir="ltr">{p.branch}</code> — {p.title}</li>)}</ul>
                      )}
                    </div>
                  </div>
                ) : <p className="text-sm text-muted-foreground">{repoError ? (ar ? `تعذر القراءة: ${repoError}` : `Read failed: ${repoError}`) : (ar ? "جارٍ القراءة…" : "Reading…")}</p>
              ) : (
                <p className="text-xs text-muted-foreground">{ar ? "الربط يتم من إعدادات الاتصالات في Lovable (يختار المالك اتصال GitHub ويربطه بهذا المشروع)، ثم يُضاف STUDIO_GITHUB_REPO=owner/repo في أسرار المشروع. لا تُطلب أي مفاتيح داخل المنصة." : "Linking is done from Lovable connector settings (the owner picks a GitHub connection and links it to this project), then STUDIO_GITHUB_REPO=owner/repo is added to project secrets. No keys are ever entered inside the app."}</p>
              )}
            </div>
          </section>

          <section className="card-elevated p-4 space-y-2">
            <h2 className="font-semibold">{ar ? "سجل الفروع والإصدارات" : "Branch & release history"}</h2>
            {caps.repoRead ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="branch-pick" className="text-sm text-muted-foreground">{ar ? "الفرع:" : "Branch:"}</label>
                  <select id="branch-pick" dir="ltr" value={histBranch} onChange={(e) => loadHistory(e.target.value)} className="rounded border border-border bg-background p-1.5 text-sm">
                    <option value="">{ar ? "اختر فرعًا…" : "Pick a branch…"}</option>
                    {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                {histBranch && (commits ? (
                  <ul className="text-sm space-y-1" dir="ltr">
                    {commits.map((c) => <li key={c.sha} className="border-b border-border/40 py-1"><code>{c.sha.slice(0, 7)}</code> — {c.message} <span className="text-xs text-muted-foreground">({c.author}, {c.date.slice(0, 10)})</span></li>)}
                  </ul>
                ) : <p className="text-sm text-muted-foreground">{ar ? "جارٍ القراءة…" : "Loading…"}</p>)}
              </>
            ) : <p className="text-sm text-muted-foreground">{ar ? "يتطلب ربط GitHub." : "Requires the GitHub link."}</p>}
          </section>

          <section className="card-elevated p-4 space-y-1">
            <h2 className="font-semibold">{ar ? "حالة المعاينة" : "Preview status"}</h2>
            <p className="text-sm text-muted-foreground">{ar
              ? "لا توفر Lovable واجهة برمجية لمعاينة فروع GitHub منفصلة. المعاينة الحية الوحيدة هي معاينة المشروع الرئيسية وتعكس حالة العمل الحالية في Lovable (وليس فرع studio):"
              : "Lovable exposes no API for per-branch previews. The only live preview is the main project preview, reflecting the current Lovable workspace (not a studio branch):"}</p>
            <a className="text-sm underline" href="https://id-preview--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app" target="_blank" rel="noopener noreferrer" dir="ltr">id-preview--3156d2e7-b276-4e7c-9a08-a71e3aa9c49b.lovable.app</a>
            <p className="text-xs text-muted-foreground">{ar ? "بعد دمج PR في main تصل التغييرات إلى Lovable عبر مزامنة Git ثم تظهر في المعاينة. النشر للإنتاج يبقى يدويًا." : "After a PR merges into main, changes reach Lovable via Git sync and appear in the preview. Production publish stays manual."}</p>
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
                      <div>
                        <h3 className="font-semibold text-sm mb-1">{ar ? "الخطة (قابلة للتحرير قبل التطبيق)" : "Plan (editable before applying)"}</h3>
                        <ol className="list-decimal ps-5 text-sm space-y-1">
                          {cur.proposal.plan.map((p, i) => (
                            <li key={i}>
                              {cur.status === "proposed" || cur.status === "draft" ? (
                                <input
                                  aria-label={`${ar ? "خطوة" : "Step"} ${i + 1}`}
                                  value={p}
                                  maxLength={500}
                                  onChange={(e) => patch(cur.id, (x) => x.proposal ? { ...x, proposal: { ...x.proposal, plan: x.proposal.plan.map((q, j) => (j === i ? e.target.value : q)) } } : x)}
                                  className="w-full rounded border border-border/40 bg-background p-1 text-sm"
                                />
                              ) : p}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm mb-1">{ar ? "الملفات المقترحة و diff" : "Proposed files & diff"}</h3>
                        {cur.blockedFiles.length > 0 && <p className="text-xs text-destructive mb-2">{ar ? "مسارات محظورة حُذفت: " : "Forbidden paths removed: "}{cur.blockedFiles.join(", ")}</p>}
                        {cur.proposal.files.map((f) => (
                          <details key={f.path} className="mb-2 rounded border border-border/40">
                            <summary className="cursor-pointer p-2 text-sm"><code>{f.action}</code> {f.path} — {f.summary}</summary>
                            <pre dir="ltr" className="overflow-x-auto p-2 text-xs bg-muted/40 whitespace-pre">{f.diff || (ar ? "(لا diff)" : "(no diff)")}</pre>
                            {caps.repoRead && f.action !== "create" && (
                              <div className="p-2 pt-0">
                                <Button variant="ghost" size="sm" disabled={busy} onClick={() => viewFile(f.path)}>{ar ? "عرض الملف الحالي من المستودع" : "View current file from repo"}</Button>
                              </div>
                            )}
                          </details>
                        ))}
                        {fileView && (
                          <details open className="mb-2 rounded border border-primary/40">
                            <summary className="cursor-pointer p-2 text-sm font-semibold">{ar ? "الملف الحالي:" : "Current file:"} {fileView.path}</summary>
                            <pre dir="ltr" className="overflow-x-auto p-2 text-xs bg-muted/40 whitespace-pre max-h-96">{fileView.content ?? (ar ? "(الملف غير موجود في الفرع الافتراضي)" : "(file not found on default branch)")}</pre>
                          </details>
                        )}
                        <p className="text-xs text-muted-foreground">{cur.grounded
                          ? (ar ? "هذه المقترحات رُوجعت مقابل محتوى المستودع الفعلي (تمريرتان)." : "These proposals were refined against the actual repository contents (two passes).")
                          : (ar ? "الـ diff مقترح دون قراءة المستودع وقد لا يطابق الملفات الحالية." : "Diffs are proposed without reading the repository and may not match current files.")}</p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div><h3 className="font-semibold text-sm mb-1">{ar ? "الاختبارات المقترحة" : "Suggested tests"}</h3><ul className="list-disc ps-5 text-sm">{cur.proposal.tests.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
                        <div><h3 className="font-semibold text-sm mb-1">{ar ? "المخاطر" : "Risks"}</h3><ul className="list-disc ps-5 text-sm">{cur.proposal.risks.map((t, i) => <li key={i}>{t}</li>)}</ul></div>
                      </div>
                    </>
                  )}
                  {cur.realDiff && (
                    <div>
                      <h3 className="font-semibold text-sm mb-1">{ar ? "الفرق الفعلي في المستودع" : "Actual repository diff"} <code className="text-xs">{cur.branch}</code></h3>
                      {cur.realDiff.map((f) => <details key={f.filename} className="mb-1 rounded border border-border/40"><summary className="p-2 text-sm cursor-pointer">{f.status} {f.filename}</summary><pre dir="ltr" className="overflow-x-auto p-2 text-xs bg-muted/40">{f.patch ?? "(binary/large)"}</pre></details>)}
                    </div>
                  )}
                  {cur.aiReview && (
                    <div className="rounded border border-border/40 p-3 space-y-2">
                      <h3 className="font-semibold text-sm">{ar ? "مراجعة الذكاء الاصطناعي (استشارية فقط — لا تعتمد ولا تدمج)" : "AI review (advisory only — never approves or merges)"} <code className="text-xs">@ {cur.aiReview.headSha.slice(0, 7)}</code></h3>
                      <p className="text-sm">{cur.aiReview.review.summary}</p>
                      <p className="text-sm"><span className="text-muted-foreground">{ar ? "التوصية:" : "Recommendation:"}</span> <span className="font-semibold">{cur.aiReview.review.recommendation}</span></p>
                      {cur.aiReview.review.risks.length > 0 && <ul className="list-disc ps-5 text-sm">{cur.aiReview.review.risks.map((r, i) => <li key={i}>{r}</li>)}</ul>}
                      {cur.aiReview.review.notes.length > 0 && <ul className="list-disc ps-5 text-xs text-muted-foreground">{cur.aiReview.review.notes.map((r, i) => <li key={i}>{r}</li>)}</ul>}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{ar ? "سجل الاختبارات" : "Test log"}</h3>
                    {cur.checks ? (
                      <ul className="text-sm">{cur.checks.runs.map((r) => <li key={r.url}><a className="underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a> — {r.conclusion ?? (ar ? "قيد التشغيل" : "running")}</li>)}</ul>
                    ) : <p className="text-sm text-muted-foreground">{caps.sandboxTests ? (ar ? "لم تُجلب نتائج بعد." : "No results fetched yet.") : (ar ? "لم تُشغّل أي اختبارات: مستودع GitHub غير متصل." : "No tests run: GitHub repository not connected.")}</p>}
                    {cur.pr && <a className="text-xs underline" href={cur.pr.url} target="_blank" rel="noopener noreferrer">PR #{cur.pr.number}</a>}
                    {cur.branch && caps.ciControl && (
                      <div className="mt-2 space-y-2">
                        <Button variant="ghost" size="sm" disabled={busy} onClick={() => loadRunLogs(cur)}>{ar ? "عرض سجلات CI الحقيقية" : "View real CI logs"}</Button>
                        {runLogs[cur.id]?.map((r) => (
                          <div key={r.id} className="rounded border border-border/40 p-2 text-sm">
                            <p><a className="underline" href={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a> — {r.conclusion ?? r.status}</p>
                            {r.failedLogs.map((j) => (
                              <details key={j.url} className="mt-1">
                                <summary className="cursor-pointer text-xs text-destructive">{ar ? "وظيفة فاشلة:" : "Failed job:"} {j.job}</summary>
                                {j.excerpt ? (
                                  <div className="relative">
                                    <pre dir="ltr" className="overflow-x-auto p-2 text-xs bg-muted/40 max-h-64 whitespace-pre-wrap">{j.excerpt}</pre>
                                    <Button variant="ghost" size="sm" onClick={() => { navigator.clipboard.writeText(j.excerpt ?? ""); toast.success(ar ? "نُسخ السجل" : "Log copied"); }}>{ar ? "نسخ السجل" : "Copy log"}</Button>
                                  </div>
                                ) : <a className="text-xs underline" href={j.url} target="_blank" rel="noopener noreferrer">{ar ? "افتح السجل على GitHub" : "Open log on GitHub"}</a>}
                              </details>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" disabled={busy || !caps.applyPatch || !cur.proposal || cur.status !== "proposed"} onClick={() => applyToBranch(cur)}>{caps.applyPatch ? (ar ? "طبّق على فرع وافتح PR" : "Apply to branch & open PR") : (ar ? "طبّق (GitHub غير متصل)" : "Apply (GitHub not connected)")}</Button>
                    <Button variant="outline" disabled={busy || !cur.branch} onClick={() => refreshStatus(cur)}>{ar ? "حدّث الاختبارات و diff" : "Refresh checks & diff"}</Button>
                    <Button variant="outline" disabled={busy || !cur.branch || !caps.ai} onClick={() => aiReview(cur)}>{ar ? "مراجعة AI للـ diff الفعلي" : "AI review of real diff"}</Button>
                    <Button variant="outline" disabled={busy || cur.status !== "needs_approval" || !cur.headSha} onClick={() => approve(cur)}>{ar ? "اعتماد صريح ودمج" : "Explicit approve & merge"}</Button>
                    <Button variant="outline" disabled title={ar ? "لا توجد واجهة نشر متاحة للتطبيق" : "No deploy API available to the app"}>{ar ? "انشر (غير متاح)" : "Deploy (unavailable)"}</Button>
                    <Button variant="ghost" disabled={!canTransition(cur.status, "draft")} onClick={() => move(cur, "draft", "returned to draft")}>{ar ? "إرجاع لمسودة" : "Back to draft"}</Button>
                    {cur.branch && caps.ciControl && (
                      <>
                        <Button variant="outline" disabled={busy} onClick={() => rerunFailed(cur)}>{ar ? "إعادة تشغيل الفاشل" : "Re-run failed"}</Button>
                        <Button variant="outline" disabled={busy} onClick={() => cancelRun(cur)}>{ar ? "إلغاء تشغيل جارٍ" : "Cancel running"}</Button>
                      </>
                    )}
                    {cur.pr && !cur.mergeSha && <Button variant="ghost" disabled={busy} onClick={() => closePr(cur)}>{ar ? "إغلاق الـ PR (يبقى الفرع)" : "Close PR (branch kept)"}</Button>}
                    {cur.mergeSha && caps.rollbackPr && <Button variant="outline" disabled={busy} onClick={() => rollback(cur)}>{ar ? "تراجع: إنشاء PR عكسي" : "Rollback: create revert PR"}</Button>}
                  </div>
                  {cur.pr && !cur.mergeSha && (
                    <div className="space-y-1">
                      <label htmlFor="pr-comment" className="font-semibold text-sm block">{ar ? "تعليق مراجعة على الـ PR" : "Review comment on the PR"}</label>
                      <textarea id="pr-comment" value={commentText} maxLength={2000} onChange={(e) => setCommentText(e.target.value)} rows={2} className="w-full rounded border border-border bg-background p-2 text-sm" placeholder={ar ? "ملاحظاتك للمراجعين…" : "Your notes for reviewers…"} />
                      <Button variant="outline" size="sm" disabled={busy || commentText.trim().length < 2} onClick={() => sendComment(cur)}>{ar ? "نشر التعليق" : "Post comment"}</Button>
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-sm mb-1">{ar ? "سجل التدقيق" : "Audit log"}</h3>
                    <ul className="text-xs space-y-1" dir="ltr">{cur.audit.map((a, i) => <li key={i}><time>{a.at}</time> — {a.event}</li>)}</ul>
                    <p className="text-xs text-muted-foreground mt-1">{ar ? "طلبات الذكاء الاصطناعي تُسجّل أيضًا في سجل بوابة AI على الخادم. هذا السجل مؤقت (متصفحك فقط) — التخزين الدائم ينتظر موافقتك على ترحيل قاعدة البيانات المقترح (db/proposed/0014)." : "AI calls are also recorded server-side in the AI gateway log. This log is temporary (your browser only) — durable storage awaits your approval of the proposed DB migration (db/proposed/0014)."}</p>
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
  const [form, setForm] = useState<Omit<StandardUpdate, "id">>({ body: "IFRS", title: "", url: "", publishedOn: "", effectiveOn: "", review: "new", notes: "" });
  const [summarizing, setSummarizing] = useState<string | null>(null);
  const summariseFn = useServerFn(summariseStandardUpdate);
  const validUrl = /^https:\/\/(www\.)?(ifrs\.org|ipsasb\.org|ifac\.org)\//.test(form.url);
  const reviewLabel: Record<StandardUpdate["review"], [string, string]> = {
    new: ["جديد", "New"], under_review: ["قيد المراجعة", "Under review"], approved_for_content: ["معتمد لتحديث المحتوى", "Approved for content"], not_applicable: ["غير منطبق", "Not applicable"],
  };

  async function summarise(u: StandardUpdate) {
    if (!u.notes || u.notes.trim().length < 20) { toast.error(ar ? "أضف ملاحظاتك عن التحديث أولًا (20 حرفًا على الأقل) — الذكاء يلخّص ما تقدمه أنت فقط" : "Add your notes about the update first (20+ chars) — AI summarises only what you provide"); return; }
    setSummarizing(u.id);
    try {
      const r = await summariseFn({ data: { body: u.body, title: u.title, url: u.url, notes: u.notes } });
      if (r.ok) onChange(updates.map((x) => x.id === u.id ? { ...x, aiSummary: r.summary } : x));
      else toast.error(r.error);
    } finally { setSummarizing(null); }
  }

  return (
    <section className="space-y-4">
      <div className="card-elevated p-4">
        <h2 className="font-semibold mb-2">{ar ? "المصادر الرسمية" : "Official sources"}</h2>
        <ul className="text-sm space-y-1">{OFFICIAL_SOURCES.map((s) => <li key={s.url}><span className="font-semibold">{s.body}</span> — <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}</ul>
        <p className="text-xs text-muted-foreground mt-2">{ar ? "لا يوجد جلب تلقائي. سجّل التحديثات يدويًا بعنوان ورابط وملاحظاتك؛ يمكن للذكاء الاصطناعي تلخيص ملاحظاتك فقط (بدون وصول للويب ودون اختراع أحكام). لا يتغير أي منطق محاسبي دون اعتماد." : "No automatic fetching. Log updates manually with a title, link and your notes; AI can summarise your notes only (no web access, no invented provisions). No accounting logic changes without approval."}</p>
      </div>
      <form className="card-elevated p-4 grid gap-2 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!validUrl || !form.title.trim()) { toast.error(ar ? "أدخل عنوانًا ورابطًا رسميًا" : "Enter a title and an official link"); return; } onChange([{ ...form, id: crypto.randomUUID() }, ...updates]); setForm({ ...form, title: "", url: "", publishedOn: "", effectiveOn: "", notes: "" }); }}>
        <select aria-label={ar ? "الجهة" : "Body"} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value as StandardUpdate["body"] })} className="rounded border border-border bg-background p-2 text-sm"><option>IFRS</option><option>IPSAS</option></select>
        <input aria-label={ar ? "العنوان" : "Title"} maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder={ar ? "العنوان" : "Title"} className="rounded border border-border bg-background p-2 text-sm" />
        <input aria-label={ar ? "الرابط الرسمي" : "Official URL"} dir="ltr" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://www.ifrs.org/..." className="rounded border border-border bg-background p-2 text-sm" />
        <label className="text-xs">{ar ? "تاريخ النشر" : "Published"}<input type="date" value={form.publishedOn} onChange={(e) => setForm({ ...form, publishedOn: e.target.value })} className="block w-full rounded border border-border bg-background p-2 text-sm" /></label>
        <label className="text-xs">{ar ? "تاريخ النفاذ" : "Effective"}<input type="date" value={form.effectiveOn} onChange={(e) => setForm({ ...form, effectiveOn: e.target.value })} className="block w-full rounded border border-border bg-background p-2 text-sm" /></label>
        <textarea aria-label={ar ? "ملاحظاتك عن التحديث" : "Your notes about the update"} maxLength={4000} value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder={ar ? "ملاحظاتك باختصار عن مضمون التحديث (تُستخدم لتلخيص AI لاحقًا)" : "Your short notes on what the update says (used later for AI summary)"} className="rounded border border-border bg-background p-2 text-sm sm:col-span-2" rows={3} />
        <Button type="submit" className="self-end">{ar ? "تسجيل التحديث" : "Log update"}</Button>
      </form>
      <div className="card-elevated p-4 overflow-x-auto">
        <h2 className="font-semibold mb-2">{ar ? "السجل (هذا المتصفح فقط)" : "Log (this browser only)"}</h2>
        {updates.length === 0 ? <p className="text-sm text-muted-foreground">{ar ? "لا تحديثات مسجلة." : "No updates logged."}</p> : (
          <table className="w-full text-sm"><thead><tr className="text-start"><th className="text-start">{ar ? "الجهة" : "Body"}</th><th className="text-start">{ar ? "العنوان" : "Title"}</th><th className="text-start">{ar ? "النشر" : "Published"}</th><th className="text-start">{ar ? "النفاذ" : "Effective"}</th><th className="text-start">{ar ? "المراجعة" : "Review"}</th><th className="text-start">{ar ? "ملخص AI" : "AI summary"}</th></tr></thead>
            <tbody>{updates.map((u) => (
              <tr key={u.id} className="border-t border-border/40"><td>{u.body}</td><td><a className="underline" href={u.url} target="_blank" rel="noopener noreferrer">{u.title}</a></td><td>{u.publishedOn || "—"}</td><td>{u.effectiveOn || "—"}</td>
                <td><select aria-label={ar ? "حالة المراجعة" : "Review status"} value={u.review} onChange={(e) => onChange(updates.map((x) => x.id === u.id ? { ...x, review: e.target.value as StandardUpdate["review"] } : x))} className="rounded border border-border bg-background p-1 text-xs">{(Object.keys(reviewLabel) as StandardUpdate["review"][]).map((k) => <option key={k} value={k}>{ar ? reviewLabel[k][0] : reviewLabel[k][1]}</option>)}</select></td>
                <td className="max-w-xs">
                  {u.aiSummary ? (
                    <details><summary className="cursor-pointer text-xs underline">{ar ? "عرض الملخص" : "View summary"}</summary>
                      <div className="text-xs space-y-1 p-1">
                        <p>{ar ? u.aiSummary.summaryAr : u.aiSummary.summaryEn}</p>
                        {u.aiSummary.impactAreas.length > 0 && <p><span className="text-muted-foreground">{ar ? "مجالات التأثير: " : "Impact areas: "}</span>{u.aiSummary.impactAreas.join("، ")}</p>}
                        {u.aiSummary.suggestedActions.length > 0 && <ul className="list-disc ps-4">{u.aiSummary.suggestedActions.map((a, i) => <li key={i}>{a}</li>)}</ul>}
                      </div>
                    </details>
                  ) : (
                    <Button variant="ghost" size="sm" disabled={summarizing === u.id} onClick={() => summarise(u)}>{summarizing === u.id ? (ar ? "جارٍ التلخيص…" : "Summarising…") : (ar ? "لخّص ملاحظاتي" : "Summarise my notes")}</Button>
                  )}
                </td></tr>
            ))}</tbody></table>
        )}
      </div>
    </section>
  );
}
