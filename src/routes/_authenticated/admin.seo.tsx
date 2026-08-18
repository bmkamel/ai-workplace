import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import {
  listKeywords,
  saveKeyword,
  deleteKeyword,
  listFindings,
  runSeoScan,
  type KeywordRow,
  type FindingRow,
} from "@/lib/seo-admin.functions";

export const Route = createFileRoute("/_authenticated/admin/seo")({
  head: () => ({ meta: [{ title: "لوحة SEO — BMK" }, { name: "robots", content: "noindex" }] }),
  component: SeoAdminPage,
});

const SEVERITY_ORDER = ["critical", "high", "medium", "low"];

function SeoAdminPage() {
  const { lang } = useLang();
  const ar = lang === "ar";

  const kwList = useServerFn(listKeywords);
  const kwSave = useServerFn(saveKeyword);
  const kwDelete = useServerFn(deleteKeyword);
  const findingsFn = useServerFn(listFindings);
  const scanFn = useServerFn(runSeoScan);

  const [tab, setTab] = useState<"findings" | "keywords">("findings");
  const [keywords, setKeywords] = useState<KeywordRow[]>([]);
  const [findings, setFindings] = useState<FindingRow[]>([]);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [severityFilter, setSeverityFilter] = useState("");

  const [kw, setKw] = useState("");
  const [kwLang, setKwLang] = useState("ar");
  const [kwIntent, setKwIntent] = useState("informational");
  const [kwPriority, setKwPriority] = useState("medium");
  const [kwTarget, setKwTarget] = useState("");

  useEffect(() => {
    findingsFn().then(setFindings).catch(() => setDenied(true));
    kwList().then(setKeywords).catch(() => setDenied(true));
  }, [findingsFn, kwList]);

  async function scan() {
    setBusy(true);
    try {
      await scanFn({ data: {} } as never);
      setFindings(await findingsFn());
      toast.success(ar ? "اكتمل الفحص" : "Scan complete");
    } catch {
      toast.error(ar ? "تعذّر الفحص" : "Scan failed");
    } finally {
      setBusy(false);
    }
  }

  async function addKeyword() {
    if (kw.trim().length < 2) return;
    try {
      await kwSave({
        data: {
          keyword: kw.trim(),
          language: kwLang,
          intent: kwIntent,
          priority: kwPriority,
          target_page: kwTarget.trim() || null,
        },
      } as never);
      setKw("");
      setKwTarget("");
      setKeywords(await kwList());
    } catch {
      toast.error(ar ? "تعذّر الحفظ" : "Save failed");
    }
  }

  async function removeKeyword(id: string) {
    await kwDelete({ data: { id } } as never);
    setKeywords((k) => k.filter((x) => x.id !== id));
  }

  if (denied) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-cream/70">
        {ar ? "هذه الصفحة متاحة للمشرفين فقط." : "This page is available to administrators only."}
      </div>
    );
  }

  const shown = findings.filter((f) => !severityFilter || f.severity === severityFilter);
  const counts = SEVERITY_ORDER.map((s) => ({ s, n: findings.filter((f) => f.severity === s).length }));

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "لوحة تحسين الظهور (SEO)" : "SEO Control Center"}</h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "فحص تقني حتمي للعناوين والأوصاف والفهرسة والمصادر، مع إدارة الكلمات المفتاحية المستهدفة."
          : "Deterministic technical scan of titles, descriptions, indexing and sources, plus target keyword management."}
      </p>

      <div className="flex flex-wrap gap-2 mb-6">
        {(["findings", "keywords"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-md text-sm border ${
              tab === t ? "bg-gold text-navy-deep border-gold font-semibold" : "border-border/60 text-cream/80"
            }`}
          >
            {t === "findings" ? (ar ? "الملاحظات" : "Findings") : ar ? "الكلمات المفتاحية" : "Keywords"}
          </button>
        ))}
      </div>

      {tab === "findings" && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <button
              onClick={scan}
              disabled={busy}
              className="px-3 py-1.5 rounded border border-gold/50 text-gold text-sm disabled:opacity-50"
            >
              {busy ? (ar ? "جارٍ الفحص…" : "Scanning…") : ar ? "تشغيل الفحص" : "Run scan"}
            </button>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream"
            >
              <option value="">{ar ? "كل الدرجات" : "All severities"}</option>
              {SEVERITY_ORDER.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {counts.map((c) => (
              <span key={c.s} className="text-xs text-cream/60 rounded-full border border-border/50 px-2 py-1">
                {c.s}: {c.n}
              </span>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/50">
            <table className="w-full text-sm">
              <thead className="bg-card/50 text-cream/70 text-xs">
                <tr>
                  <th className="p-2 text-start">{ar ? "الصفحة" : "Page"}</th>
                  <th className="p-2 text-start">{ar ? "المشكلة" : "Issue"}</th>
                  <th className="p-2">{ar ? "الدرجة" : "Severity"}</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((f) => (
                  <tr key={f.id} className="border-t border-border/40 text-cream/90">
                    <td className="p-2 font-mono text-xs">{f.page_path}</td>
                    <td className="p-2">{ar ? f.message_ar : f.message_en}</td>
                    <td className="p-2 text-center text-xs">{f.severity}</td>
                  </tr>
                ))}
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={3} className="p-6 text-center text-cream/50">
                      {ar ? "لا توجد ملاحظات مفتوحة." : "No open findings."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "keywords" && (
        <>
          <div className="flex flex-wrap gap-2 mb-4">
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder={ar ? "كلمة مفتاحية" : "Keyword"}
              className="rounded bg-card/40 border border-border/50 px-3 py-1.5 text-sm text-cream"
            />
            <select value={kwLang} onChange={(e) => setKwLang(e.target.value)} className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream">
              <option value="ar">ar</option>
              <option value="en">en</option>
            </select>
            <select value={kwIntent} onChange={(e) => setKwIntent(e.target.value)} className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream">
              {["informational", "commercial", "transactional", "navigational"].map((i) => (
                <option key={i} value={i}>{i}</option>
              ))}
            </select>
            <select value={kwPriority} onChange={(e) => setKwPriority(e.target.value)} className="rounded bg-card/40 border border-border/50 px-2 py-1.5 text-sm text-cream">
              {["high", "medium", "low"].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <input
              value={kwTarget}
              onChange={(e) => setKwTarget(e.target.value)}
              placeholder={ar ? "الصفحة المستهدفة" : "Target page"}
              className="rounded bg-card/40 border border-border/50 px-3 py-1.5 text-sm text-cream"
            />
            <button onClick={addKeyword} className="px-3 py-1.5 rounded border border-gold/50 text-gold text-sm">
              {ar ? "إضافة" : "Add"}
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/50">
            <table className="w-full text-sm">
              <thead className="bg-card/50 text-cream/70 text-xs">
                <tr>
                  <th className="p-2 text-start">{ar ? "الكلمة" : "Keyword"}</th>
                  <th className="p-2">{ar ? "اللغة" : "Lang"}</th>
                  <th className="p-2">{ar ? "النية" : "Intent"}</th>
                  <th className="p-2">{ar ? "الأولوية" : "Priority"}</th>
                  <th className="p-2 text-start">{ar ? "الهدف" : "Target"}</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {keywords.map((k) => (
                  <tr key={k.id} className="border-t border-border/40 text-cream/90">
                    <td className="p-2">{k.keyword}</td>
                    <td className="p-2 text-center text-xs">{k.language}</td>
                    <td className="p-2 text-center text-xs">{k.intent}</td>
                    <td className="p-2 text-center text-xs">{k.priority}</td>
                    <td className="p-2 font-mono text-xs">{k.target_page ?? "—"}</td>
                    <td className="p-2 text-center">
                      <button onClick={() => removeKeyword(k.id)} className="text-xs text-red-300/80">
                        {ar ? "حذف" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
                {keywords.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-cream/50">
                      {ar ? "لا توجد كلمات مفتاحية بعد." : "No keywords yet."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
