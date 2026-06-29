import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/admin/industry-coa")({
  component: IndustryCoAPage,
});

type Row = {
  id: string; industry_code: string; industry_name_en: string; industry_name_ar: string;
  account_code: string; account_name_en: string; account_name_ar: string; account_type: string;
  ifrs_reference: string | null; ipsas_reference: string | null;
};

function IndustryCoAPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [industry, setIndustry] = useState<string>("");

  useEffect(() => { (async () => {
    const { data } = await supabase.from("industry_coa_templates").select("*").order("industry_code").order("account_code");
    setRows((data ?? []) as Row[]);
  })(); }, []);

  const industries = useMemo(() => {
    const map = new Map<string, { code: string; en: string; ar: string }>();
    rows.forEach((r) => map.set(r.industry_code, { code: r.industry_code, en: r.industry_name_en, ar: r.industry_name_ar }));
    return Array.from(map.values());
  }, [rows]);

  const filtered = useMemo(() => industry ? rows.filter((r) => r.industry_code === industry) : rows, [rows, industry]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "قوالب شجرة الحسابات حسب القطاع" : "Industry-Specific CoA Templates"}</h1>
      <p className="text-cream/60 text-sm mb-4">{ar ? "حسابات نموذجية معدّة لكل قطاع مع مرجع للمعيار المحاسبي." : "Curated accounts per industry with standards references."}</p>

      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setIndustry("")} className={`rounded px-3 py-1 text-sm ${industry === "" ? "bg-gold text-navy-deep" : "border border-border/40 text-cream/70"}`}>{ar ? "الكل" : "All"}</button>
        {industries.map((i) => (
          <button key={i.code} onClick={() => setIndustry(i.code)} className={`rounded px-3 py-1 text-sm ${industry === i.code ? "bg-gold text-navy-deep" : "border border-border/40 text-cream/70"}`}>
            {ar ? i.ar : i.en}
          </button>
        ))}
      </div>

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
            {filtered.length === 0 && <tr><td colSpan={5} className="px-3 py-6 text-center text-cream/50">—</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
