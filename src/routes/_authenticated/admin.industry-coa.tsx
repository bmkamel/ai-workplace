import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { TemplateCard } from "@/components/coa/TemplateCard";
import type { IndustryAccount, IndustryTemplate, TemplateLine } from "@/lib/coa-templates";

export const Route = createFileRoute("/_authenticated/admin/industry-coa")({
  component: IndustryCoAPage,
});

type Row = {
  id: string;
  industry_code: string;
  industry_name_en: string;
  industry_name_ar: string;
  account_code: string;
  account_name_en: string;
  account_name_ar: string;
  account_type: string;
  ifrs_reference: string | null;
  ipsas_reference: string | null;
};

type Industry = { code: string; en: string; ar: string };
type Link = { id: string; academy_slug: string; industry_code: string; priority: number };
type Tab = "accounts" | "templates" | "links";

function IndustryCoAPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [industry, setIndustry] = useState<string>("");
  const [tab, setTab] = useState<Tab>("accounts");
  const [templates, setTemplates] = useState<IndustryTemplate[]>([]);
  const [links, setLinks] = useState<Link[]>([]);

  // initial load
  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("industry_coa_templates")
        .select("*")
        .order("industry_code")
        .order("account_code");
      setRows((data ?? []) as Row[]);
    })();
    refreshLinks();
  }, []);

  // templates per active industry
  useEffect(() => {
    if (!industry) { setTemplates([]); return; }
    (async () => {
      const { data } = await supabase
        .from("industry_je_templates")
        .select("*")
        .eq("industry_code", industry)
        .order("template_code");
      setTemplates((data ?? []) as unknown as IndustryTemplate[]);
    })();
  }, [industry]);

  async function refreshLinks() {
    const { data } = await supabase
      .from("training_industry_links")
      .select("*")
      .order("academy_slug")
      .order("priority");
    setLinks((data ?? []) as Link[]);
  }

  const industries: Industry[] = useMemo(() => {
    const map = new Map<string, Industry>();
    rows.forEach((r) =>
      map.set(r.industry_code, { code: r.industry_code, en: r.industry_name_en, ar: r.industry_name_ar }),
    );
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [rows]);

  useEffect(() => {
    if (!industry && industries[0]) setIndustry(industries[0].code);
  }, [industries, industry]);

  const accounts: IndustryAccount[] = useMemo(
    () =>
      rows
        .filter((r) => r.industry_code === industry)
        .map((r) => ({
          account_code: r.account_code,
          account_name_en: r.account_name_en,
          account_name_ar: r.account_name_ar,
          account_type: r.account_type,
        })),
    [rows, industry],
  );

  const filtered = useMemo(
    () => (industry ? rows.filter((r) => r.industry_code === industry) : rows),
    [rows, industry],
  );

  // --- Template editor state ---
  const [tplDraft, setTplDraft] = useState({
    template_code: "",
    name_en: "",
    name_ar: "",
    framework: "IFRS" as "IFRS" | "IPSAS",
    standard_ref: "",
    scenario_en: "",
    scenario_ar: "",
    lines_json: '[\n  {"account_code":"","side":"debit","amount":0},\n  {"account_code":"","side":"credit","amount":0}\n]',
  });

  async function addTemplate() {
    if (!industry || !tplDraft.template_code || !tplDraft.name_en) {
      toast.error(ar ? "أدخل رمزًا واسمًا للقالب" : "Provide code and name");
      return;
    }
    let lines: TemplateLine[];
    try {
      lines = JSON.parse(tplDraft.lines_json);
      if (!Array.isArray(lines)) throw new Error("not array");
    } catch {
      toast.error(ar ? "بنود JSON غير صالحة" : "Invalid lines JSON");
      return;
    }
    const dr = lines.filter((l) => l.side === "debit").reduce((s, l) => s + Number(l.amount || 0), 0);
    const cr = lines.filter((l) => l.side === "credit").reduce((s, l) => s + Number(l.amount || 0), 0);
    if (Math.abs(dr - cr) > 0.01) {
      toast.error(ar ? `غير متوازن: ${dr} ≠ ${cr}` : `Not balanced: ${dr} ≠ ${cr}`);
      return;
    }
    const { error } = await supabase.from("industry_je_templates").insert({
      industry_code: industry,
      template_code: tplDraft.template_code,
      name_en: tplDraft.name_en,
      name_ar: tplDraft.name_ar || tplDraft.name_en,
      scenario_en: tplDraft.scenario_en || null,
      scenario_ar: tplDraft.scenario_ar || null,
      framework: tplDraft.framework,
      standard_ref: tplDraft.standard_ref || null,
      lines: lines as never,
    });
    if (error) toast.error(error.message);
    else {
      toast.success("✓");
      setTplDraft({ ...tplDraft, template_code: "", name_en: "", name_ar: "", scenario_en: "", scenario_ar: "", standard_ref: "" });
      const { data } = await supabase
        .from("industry_je_templates")
        .select("*")
        .eq("industry_code", industry)
        .order("template_code");
      setTemplates((data ?? []) as unknown as IndustryTemplate[]);
    }
  }

  async function deleteTemplate(id: string) {
    const { error } = await supabase.from("industry_je_templates").delete().eq("id", id);
    if (error) toast.error(error.message);
    else setTemplates((t) => t.filter((x) => x.id !== id));
  }

  // --- Links ---
  const [linkDraft, setLinkDraft] = useState({ academy_slug: "ifrs", priority: 0 });
  async function addLink() {
    if (!industry || !linkDraft.academy_slug) return;
    const { error } = await supabase
      .from("training_industry_links")
      .insert({ academy_slug: linkDraft.academy_slug, industry_code: industry, priority: linkDraft.priority });
    if (error) toast.error(error.message); else { toast.success("✓"); refreshLinks(); }
  }
  async function removeLink(id: string) {
    const { error } = await supabase.from("training_industry_links").delete().eq("id", id);
    if (error) toast.error(error.message); else refreshLinks();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">
        {ar ? "قوالب شجرة الحسابات حسب القطاع" : "Industry-Specific CoA Templates"}
      </h1>
      <p className="text-cream/60 text-sm mb-4">
        {ar
          ? "حسابات نموذجية وقوالب قيود ومسارات تدريبية مرتبطة لكل قطاع."
          : "Curated accounts, journal templates and linked training paths per industry."}
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {industries.map((i) => (
          <button
            key={i.code}
            onClick={() => setIndustry(i.code)}
            className={`rounded px-3 py-1 text-sm ${
              industry === i.code ? "bg-gold text-navy-deep" : "border border-border/40 text-cream/70"
            }`}
          >
            {ar ? i.ar : i.en}
          </button>
        ))}
      </div>

      <div className="mb-5 flex gap-2 border-b border-border/30">
        {([
          ["accounts", ar ? "الحسابات" : "Accounts"],
          ["templates", ar ? "قوالب القيود" : "JE Templates"],
          ["links", ar ? "مسارات التدريب" : "Training Links"],
        ] as [Tab, string][]).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3 py-2 text-sm border-b-2 -mb-px ${
              tab === id ? "border-gold text-gold" : "border-transparent text-cream/60 hover:text-cream"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "accounts" && (
        <div className="rounded-xl border border-border/40 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-card/40 text-cream/70">
              <tr>
                <th className="px-3 py-2 text-start">{ar ? "القطاع" : "Industry"}</th>
                <th className="px-3 py-2 text-start">{ar ? "الرمز" : "Code"}</th>
                <th className="px-3 py-2 text-start">{ar ? "الاسم" : "Name"}</th>
                <th className="px-3 py-2 text-start">{ar ? "النوع" : "Type"}</th>
                <th className="px-3 py-2 text-start">IFRS / IPSAS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t border-border/30">
                  <td className="px-3 py-2 text-cream/70">{ar ? r.industry_name_ar : r.industry_name_en}</td>
                  <td className="px-3 py-2 font-mono text-gold">{r.account_code}</td>
                  <td className="px-3 py-2 text-cream">{ar ? r.account_name_ar : r.account_name_en}</td>
                  <td className="px-3 py-2 text-cream/70">{r.account_type}</td>
                  <td className="px-3 py-2 text-cream/60">{r.ifrs_reference || r.ipsas_reference || "—"}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-6 text-center text-cream/50">—</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "templates" && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="space-y-3">
            {templates.length === 0 && (
              <div className="text-cream/50 text-sm">{ar ? "لا توجد قوالب — أضف الأول." : "No templates — add the first."}</div>
            )}
            {templates.map((t) => (
              <div key={t.id} className="space-y-2">
                <TemplateCard tpl={t} accounts={accounts} />
                <button
                  onClick={() => deleteTemplate(t.id)}
                  className="text-xs text-red-300 hover:text-red-200"
                >
                  {ar ? "حذف" : "Delete"}
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-gold/30 bg-card/40 p-4 h-fit sticky top-4 space-y-2">
            <h3 className="font-display text-cream">{ar ? "قالب جديد" : "New template"}</h3>
            <input
              placeholder={ar ? "رمز القالب (مثال: RM_PURCHASE)" : "Template code"}
              value={tplDraft.template_code}
              onChange={(e) => setTplDraft({ ...tplDraft, template_code: e.target.value })}
              className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder={ar ? "الاسم (بالإنجليزية)" : "Name (EN)"}
                value={tplDraft.name_en}
                onChange={(e) => setTplDraft({ ...tplDraft, name_en: e.target.value })}
                className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
              />
              <input
                placeholder="الاسم (AR)"
                value={tplDraft.name_ar}
                onChange={(e) => setTplDraft({ ...tplDraft, name_ar: e.target.value })}
                className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={tplDraft.framework}
                onChange={(e) => setTplDraft({ ...tplDraft, framework: e.target.value as "IFRS" | "IPSAS" })}
                className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
              >
                <option value="IFRS">IFRS</option>
                <option value="IPSAS">IPSAS</option>
              </select>
              <input
                placeholder={ar ? "المعيار المرجعي" : "Standard ref"}
                value={tplDraft.standard_ref}
                onChange={(e) => setTplDraft({ ...tplDraft, standard_ref: e.target.value })}
                className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
              />
            </div>
            <textarea
              placeholder={ar ? "السيناريو (AR)" : "Scenario (AR)"}
              rows={2}
              value={tplDraft.scenario_ar}
              onChange={(e) => setTplDraft({ ...tplDraft, scenario_ar: e.target.value })}
              className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            />
            <textarea
              placeholder={ar ? "السيناريو (بالإنجليزية)" : "Scenario (EN)"}
              rows={2}
              value={tplDraft.scenario_en}
              onChange={(e) => setTplDraft({ ...tplDraft, scenario_en: e.target.value })}
              className="w-full bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
            />
            <label className="block text-xs text-cream/60">
              {ar ? "البنود (JSON)" : "Lines (JSON)"} —{" "}
              {ar ? "account_code / side / amount" : "account_code / side / amount"}
            </label>
            <textarea
              rows={8}
              spellCheck={false}
              value={tplDraft.lines_json}
              onChange={(e) => setTplDraft({ ...tplDraft, lines_json: e.target.value })}
              className="w-full font-mono text-xs bg-card/30 border border-border/40 rounded p-2 text-cream"
            />
            <button
              onClick={addTemplate}
              className="w-full px-3 py-1.5 rounded bg-gold text-navy font-semibold text-sm"
            >
              {ar ? "إضافة قالب (يجب أن يكون متوازنًا)" : "Add template (must balance)"}
            </button>
          </div>
        </div>
      )}

      {tab === "links" && industry && (
        <div className="rounded-xl border border-gold/30 bg-card/40 p-4 space-y-3">
          <p className="text-cream/70 text-sm">
            {ar
              ? "اربط هذا القطاع بمسارات التدريب (الأكاديميات). تظهر القوالب تلقائيًا في صفحة الأكاديمية."
              : "Link this industry to training paths (academies). Templates appear automatically on the academy page."}
          </p>
          <div className="flex flex-wrap gap-2 items-end">
            <div>
              <label className="block text-xs text-cream/60">{ar ? "الأكاديمية" : "Academy slug"}</label>
              <input
                value={linkDraft.academy_slug}
                onChange={(e) => setLinkDraft({ ...linkDraft, academy_slug: e.target.value })}
                className="bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
                placeholder="ifrs / ipsas"
              />
            </div>
            <div>
              <label className="block text-xs text-cream/60">{ar ? "الأولوية" : "Priority"}</label>
              <input
                type="number"
                value={linkDraft.priority}
                onChange={(e) => setLinkDraft({ ...linkDraft, priority: Number(e.target.value) })}
                className="w-24 bg-card/30 border border-border/40 rounded px-2 py-1 text-sm text-cream"
              />
            </div>
            <button onClick={addLink} className="px-3 py-1.5 rounded bg-gold text-navy text-sm font-semibold">
              {ar ? "ربط" : "Link"}
            </button>
          </div>
          <table className="w-full text-sm">
            <thead className="text-cream/60">
              <tr>
                <th className="px-2 py-1 text-start">{ar ? "الأكاديمية" : "Academy"}</th>
                <th className="px-2 py-1 text-start">{ar ? "القطاع" : "Industry"}</th>
                <th className="px-2 py-1 text-start">{ar ? "الأولوية" : "Priority"}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {links
                .filter((l) => l.industry_code === industry)
                .map((l) => (
                  <tr key={l.id} className="border-t border-border/30">
                    <td className="px-2 py-1 text-cream">{l.academy_slug}</td>
                    <td className="px-2 py-1 text-cream/70 font-mono">{l.industry_code}</td>
                    <td className="px-2 py-1 text-cream/70">{l.priority}</td>
                    <td className="px-2 py-1 text-end">
                      <button onClick={() => removeLink(l.id)} className="text-red-300 text-xs hover:text-red-200">
                        {ar ? "حذف" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
