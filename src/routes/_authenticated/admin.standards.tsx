import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { validateEntry, type JournalEntry } from "@/lib/standards-validator";

export const Route = createFileRoute("/_authenticated/admin/standards")({
  component: AdminStandardsPage,
});

type Std = {
  id: string;
  standard_code: string;
  standard_name_en: string;
  standard_name_ar: string;
  framework: "IFRS" | "IPSAS" | string;
  rule_json: Record<string, unknown>;
  is_active: boolean;
};

// --- Per-standard schema hints (required keys + allowed value shapes) ---
type FieldSpec = {
  key: string;
  type: "string" | "number" | "boolean" | "enum" | "array";
  required?: boolean;
  options?: string[];
  hint_en?: string;
  hint_ar?: string;
};

const SCHEMAS: Record<string, FieldSpec[]> = {
  "IFRS-15": [
    { key: "recognize", type: "enum", required: true, options: ["performance_obligation", "point_in_time", "over_time"] },
    { key: "disclose_disaggregation", type: "boolean", required: true },
  ],
  "IAS-2": [
    { key: "measure", type: "enum", required: true, options: ["lower_of_cost_or_NRV", "cost", "NRV"] },
    { key: "methods", type: "array", required: true, hint_en: "Allowed costing methods (FIFO, Weighted Average...)" },
  ],
  "IAS-16": [
    { key: "componentization", type: "boolean", required: true },
    { key: "depreciation_methods", type: "array", required: true, hint_en: "e.g. SL, DDB, UOP" },
  ],
  "IAS-36": [
    { key: "test", type: "string", required: true, hint_en: "Impairment trigger expression" },
  ],
  "IFRS-9": [
    { key: "ecl_model", type: "enum", required: true, options: ["3_stage", "simplified"] },
  ],
  "IPSAS-1": [
    { key: "basis", type: "enum", options: ["accrual", "cash"] },
    { key: "require_posting_date", type: "boolean" },
  ],
};

function specFor(code: string): FieldSpec[] {
  return SCHEMAS[code.toUpperCase()] ?? [];
}

type LintIssue = { level: "error" | "warning"; msg_en: string; msg_ar: string };

function lintRule(code: string, raw: string): { parsed?: Record<string, unknown>; issues: LintIssue[] } {
  const issues: LintIssue[] = [];
  let parsed: Record<string, unknown> | undefined;
  try {
    const v = JSON.parse(raw);
    if (v === null || typeof v !== "object" || Array.isArray(v)) {
      issues.push({ level: "error", msg_en: "Rule must be a JSON object.", msg_ar: "يجب أن تكون القاعدة كائن JSON." });
      return { issues };
    }
    parsed = v as Record<string, unknown>;
  } catch (e) {
    issues.push({ level: "error", msg_en: `Invalid JSON: ${(e as Error).message}`, msg_ar: `JSON غير صالح: ${(e as Error).message}` });
    return { issues };
  }
  const spec = specFor(code);
  for (const f of spec) {
    const val = parsed[f.key];
    if (val === undefined) {
      if (f.required) issues.push({ level: "error", msg_en: `Missing required key "${f.key}".`, msg_ar: `المفتاح المطلوب "${f.key}" مفقود.` });
      continue;
    }
    if (f.type === "boolean" && typeof val !== "boolean")
      issues.push({ level: "error", msg_en: `"${f.key}" must be boolean.`, msg_ar: `"${f.key}" يجب أن يكون قيمة منطقية.` });
    if (f.type === "number" && typeof val !== "number")
      issues.push({ level: "error", msg_en: `"${f.key}" must be a number.`, msg_ar: `"${f.key}" يجب أن يكون رقمًا.` });
    if (f.type === "string" && typeof val !== "string")
      issues.push({ level: "error", msg_en: `"${f.key}" must be a string.`, msg_ar: `"${f.key}" يجب أن يكون نصًا.` });
    if (f.type === "array" && !Array.isArray(val))
      issues.push({ level: "error", msg_en: `"${f.key}" must be an array.`, msg_ar: `"${f.key}" يجب أن يكون مصفوفة.` });
    if (f.type === "enum") {
      if (typeof val !== "string" || !(f.options ?? []).includes(val))
        issues.push({ level: "error", msg_en: `"${f.key}" must be one of: ${(f.options ?? []).join(", ")}.`, msg_ar: `"${f.key}" يجب أن يكون أحد: ${(f.options ?? []).join("، ")}.` });
    }
  }
  // Warn on unknown keys when a schema exists
  if (spec.length) {
    const known = new Set(spec.map((s) => s.key));
    for (const k of Object.keys(parsed)) {
      if (!known.has(k)) issues.push({ level: "warning", msg_en: `Unknown key "${k}" (not part of the recognised schema).`, msg_ar: `مفتاح غير معروف "${k}" (خارج المخطط المعتمد).` });
    }
  }
  return { parsed, issues };
}

const SAMPLE_JOURNAL: JournalEntry = {
  doc_date: "2026-01-15",
  posting_date: "2026-01-15",
  reference: "INV-1001",
  framework: "IFRS",
  lines: [
    { account_code: "1100", account_type: "asset", debit: 1000 },
    { account_code: "4000", account_type: "revenue", credit: 1000 },
  ],
};

function AdminStandardsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Std[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [sampleJson, setSampleJson] = useState<string>(JSON.stringify(SAMPLE_JOURNAL, null, 2));

  async function load() {
    const { data } = await supabase.from("standards_config").select("*").order("framework").order("standard_code");
    const arr = (data ?? []) as Std[];
    setRows(arr);
    setDrafts(Object.fromEntries(arr.map((r) => [r.id, JSON.stringify(r.rule_json ?? {}, null, 2)])));
  }
  useEffect(() => { load(); }, []);

  async function toggle(id: string, active: boolean) {
    const { error } = await supabase.from("standards_config").update({ is_active: active }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("✓"); load(); }
  }

  async function saveRule(r: Std) {
    const raw = drafts[r.id] ?? "{}";
    const { parsed, issues } = lintRule(r.standard_code, raw);
    if (!parsed || issues.some((i) => i.level === "error")) {
      toast.error(ar ? "لا يمكن الحفظ — صحّح الأخطاء أولاً." : "Cannot save — fix validation errors first.");
      return;
    }
    const { error } = await supabase.from("standards_config").update({ rule_json: parsed as never }).eq("id", r.id);
    if (error) toast.error(error.message);
    else { toast.success(ar ? "حُفظت القاعدة" : "Rule saved"); load(); }
  }

  function applyTemplate(r: Std) {
    const spec = specFor(r.standard_code);
    if (!spec.length) { toast.message(ar ? "لا يوجد قالب لهذا المعيار" : "No template for this code"); return; }
    const tpl: Record<string, unknown> = {};
    for (const f of spec) {
      if (f.type === "boolean") tpl[f.key] = true;
      else if (f.type === "number") tpl[f.key] = 0;
      else if (f.type === "array") tpl[f.key] = [];
      else if (f.type === "enum") tpl[f.key] = f.options?.[0] ?? "";
      else tpl[f.key] = "";
    }
    setDrafts((d) => ({ ...d, [r.id]: JSON.stringify(tpl, null, 2) }));
  }

  // Live findings against sample journal — re-runs whenever sample/drafts change
  const sampleFindings = useMemo(() => {
    try {
      const entry = JSON.parse(sampleJson) as JournalEntry;
      return validateEntry(entry);
    } catch {
      return [];
    }
  }, [sampleJson]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">
        {ar ? "إعدادات المعايير المحاسبية" : "Accounting Standards Configuration"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "إدارة قواعد IFRS وIPSAS مع تحقّق لحظي يمنع إدخال قواعد غير صحيحة."
          : "Manage IFRS / IPSAS rules with live validation that blocks malformed entries."}
      </p>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Rules list */}
        <div className="lg:col-span-2 space-y-3">
          {rows.map((r) => {
            const draft = drafts[r.id] ?? "{}";
            const { issues } = lintRule(r.standard_code, draft);
            const hasErr = issues.some((i) => i.level === "error");
            const hasWarn = issues.some((i) => i.level === "warning");
            const spec = specFor(r.standard_code);
            const open = openId === r.id;
            return (
              <div key={r.id} className="rounded-xl border border-gold/30 bg-card/40 p-4">
                <div className="flex justify-between items-center gap-3">
                  <button onClick={() => setOpenId(open ? null : r.id)} className="text-start flex-1">
                    <span className="text-gold font-mono text-sm">{r.standard_code}</span>{" "}
                    <span className="text-cream">{ar ? r.standard_name_ar : r.standard_name_en}</span>
                    <span className="ms-2 text-xs text-cream/50">{r.framework}</span>
                  </button>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${
                      hasErr
                        ? "bg-red-500/15 border-red-500/40 text-red-300"
                        : hasWarn
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                        : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                    }`}
                  >
                    {hasErr ? (ar ? "خطأ" : "Error") : hasWarn ? (ar ? "تحذير" : "Warn") : ar ? "صالح" : "Valid"}
                  </span>
                  <label className="flex items-center gap-2 text-sm text-cream/80">
                    <input type="checkbox" checked={r.is_active} onChange={(e) => toggle(r.id, e.target.checked)} />
                    {ar ? "مفعل" : "Active"}
                  </label>
                </div>

                {open && (
                  <div className="mt-4 space-y-3">
                    {spec.length > 0 && (
                      <div className="text-xs text-cream/70 bg-card/30 border border-border/40 rounded p-2">
                        <div className="text-cream/90 font-semibold mb-1">{ar ? "المخطط المتوقع" : "Expected schema"}</div>
                        <ul className="space-y-0.5">
                          {spec.map((f) => (
                            <li key={f.key} className="font-mono">
                              <span className="text-gold">{f.key}</span>
                              <span className="text-cream/60">: {f.type}{f.options ? ` (${f.options.join("|")})` : ""}</span>
                              {f.required && <span className="ms-1 text-red-300">*</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs text-cream/60 mb-1">{ar ? "قاعدة JSON" : "Rule JSON"}</label>
                      <textarea
                        value={draft}
                        rows={8}
                        spellCheck={false}
                        className={`w-full font-mono text-xs rounded bg-card/30 border p-2 text-cream ${
                          hasErr ? "border-red-500/50" : hasWarn ? "border-amber-500/40" : "border-emerald-500/40"
                        }`}
                        onChange={(e) => setDrafts((d) => ({ ...d, [r.id]: e.target.value }))}
                      />
                    </div>

                    {issues.length > 0 && (
                      <ul className="text-xs space-y-1">
                        {issues.map((i, idx) => (
                          <li key={idx} className={i.level === "error" ? "text-red-300" : "text-amber-300"}>
                            • {ar ? i.msg_ar : i.msg_en}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => saveRule(r)}
                        disabled={hasErr}
                        className="px-3 py-1.5 rounded bg-gold text-navy text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {ar ? "حفظ" : "Save"}
                      </button>
                      <button
                        onClick={() => setDrafts((d) => ({ ...d, [r.id]: JSON.stringify(r.rule_json ?? {}, null, 2) }))}
                        className="px-3 py-1.5 rounded border border-border/50 text-cream/80 text-sm"
                      >
                        {ar ? "إلغاء التغييرات" : "Reset"}
                      </button>
                      {spec.length > 0 && (
                        <button onClick={() => applyTemplate(r)} className="px-3 py-1.5 rounded border border-gold/40 text-gold text-sm">
                          {ar ? "قالب افتراضي" : "Apply template"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {rows.length === 0 && <div className="text-cream/50 text-sm">—</div>}
        </div>

        {/* Live test playground */}
        <aside className="rounded-xl border border-gold/30 bg-card/40 p-4 h-fit sticky top-4">
          <h2 className="font-display text-lg text-cream mb-2">{ar ? "اختبار لحظي للقيد" : "Live journal test"}</h2>
          <p className="text-xs text-cream/60 mb-2">
            {ar ? "ألصق قيدًا تجريبيًا لرؤية نتائج التحقق ضد المعايير المفعّلة." : "Paste a sample journal to see validator output against active standards."}
          </p>
          <textarea
            value={sampleJson}
            onChange={(e) => setSampleJson(e.target.value)}
            rows={14}
            spellCheck={false}
            className="w-full font-mono text-xs rounded bg-card/30 border border-border/40 p-2 text-cream"
          />
          <div className="mt-3">
            <div className="text-xs text-cream/70 mb-1">{ar ? "النتائج" : "Findings"}</div>
            {sampleFindings.length === 0 ? (
              <div className="text-emerald-300 text-xs">✓ {ar ? "لا توجد مخالفات" : "No findings"}</div>
            ) : (
              <ul className="text-xs space-y-1">
                {sampleFindings.map((f, i) => (
                  <li
                    key={i}
                    className={
                      f.severity === "error" ? "text-red-300" : f.severity === "warning" ? "text-amber-300" : "text-cream/70"
                    }
                  >
                    <span className="font-mono">[{f.standard}]</span> {ar ? f.message_ar : f.message_en}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
