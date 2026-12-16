import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { TemplateCard } from "@/components/coa/TemplateCard";
import type { IndustryAccount, IndustryTemplate } from "@/lib/coa-templates";

export const Route = createFileRoute("/coa-templates")({
  head: () => ({
    meta: [
      { title: "Industry CoA & Journal Templates — BMK" },
      { name: "description", content: "Industry-specific chart of accounts with ready-to-post journal entry templates, IFRS/IPSAS validated in real time." },
      { property: "og:title", content: "Industry CoA & Journal Templates — BMK" },
      { property: "og:description", content: "Industry-specific chart of accounts with ready journal templates." },
    ],
  }),
  component: CoATemplatesPage,
});

type IndustryMeta = { code: string; en: string; ar: string };

function CoATemplatesPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [industries, setIndustries] = useState<IndustryMeta[]>([]);
  const [active, setActive] = useState<string>("");
  const [accounts, setAccounts] = useState<IndustryAccount[]>([]);
  const [templates, setTemplates] = useState<IndustryTemplate[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("industry_coa_templates")
        .select("industry_code,industry_name_en,industry_name_ar");
      const map = new Map<string, IndustryMeta>();
      (data ?? []).forEach((r) =>
        map.set(r.industry_code as string, {
          code: r.industry_code as string,
          en: r.industry_name_en as string,
          ar: r.industry_name_ar as string,
        }),
      );
      const list = Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
      setIndustries(list);
      if (list[0]) setActive(list[0].code);
    })();
  }, []);

  useEffect(() => {
    if (!active) return;
    setLoading(true);
    (async () => {
      const [a, t] = await Promise.all([
        supabase
          .from("industry_coa_templates")
          .select("account_code,account_name_en,account_name_ar,account_type")
          .eq("industry_code", active),
        supabase
          .from("industry_je_templates")
          .select("*")
          .eq("industry_code", active)
          .order("template_code"),
      ]);
      setAccounts((a.data ?? []) as IndustryAccount[]);
      setTemplates((t.data ?? []) as unknown as IndustryTemplate[]);
      setLoading(false);
    })();
  }, [active]);

  const heading = useMemo(
    () => industries.find((i) => i.code === active),
    [industries, active],
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl text-cream mb-1">
        {ar ? "قوالب CoA والقيود حسب القطاع" : "Industry CoA & Journal Templates"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "اختر القطاع لمشاهدة شجرة الحسابات وقوالب القيود الجاهزة، مع تحقق لحظي بمعايير IFRS/IPSAS."
          : "Pick an industry to view its chart of accounts and ready journal templates, validated live against IFRS/IPSAS."}
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {industries.map((i) => (
          <button
            key={i.code}
            onClick={() => setActive(i.code)}
            className={`rounded px-3 py-1.5 text-sm transition ${
              active === i.code
                ? "bg-gold text-navy-deep"
                : "border border-border/40 text-cream/70 hover:border-gold/50"
            }`}
          >
            {ar ? i.ar : i.en}
          </button>
        ))}
      </div>

      {heading && (
        <div className="grid lg:grid-cols-3 gap-6">
          <aside className="lg:col-span-1 rounded-xl border border-gold/30 bg-card/40 p-4 h-fit">
            <h2 className="font-display text-lg text-cream mb-3">
              {ar ? "شجرة حسابات " : "CoA — "}
              {ar ? heading.ar : heading.en}
            </h2>
            {accounts.length === 0 ? (
              <div className="text-cream/50 text-sm">—</div>
            ) : (
              <ul className="text-xs space-y-1">
                {accounts.map((a) => (
                  <li key={a.account_code} className="flex justify-between gap-2 border-b border-border/20 py-1">
                    <span>
                      <span className="font-mono text-gold">{a.account_code}</span>{" "}
                      <span className="text-cream">{ar ? a.account_name_ar : a.account_name_en}</span>
                    </span>
                    <span className="text-cream/50">{a.account_type}</span>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-display text-lg text-cream">
              {ar ? "قوالب القيود" : "Journal Templates"}
            </h2>
            {loading ? (
              <div className="text-cream/50 text-sm">{ar ? "جارٍ التحميل…" : "Loading…"}</div>
            ) : templates.length === 0 ? (
              <div className="text-cream/50 text-sm">{ar ? "لا توجد قوالب لهذا القطاع بعد." : "No templates for this industry yet."}</div>
            ) : (
              templates.map((t) => <TemplateCard key={t.id} tpl={t} accounts={accounts} />)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
