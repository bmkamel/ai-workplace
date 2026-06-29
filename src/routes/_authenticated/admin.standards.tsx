import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/standards")({
  component: AdminStandardsPage,
});

type Std = {
  id: string;
  standard_code: string;
  standard_name_en: string;
  standard_name_ar: string;
  framework: string;
  rule_json: Record<string, unknown>;
  is_active: boolean;
};

function AdminStandardsPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<Std[]>([]);

  async function load() {
    const { data } = await supabase.from("standards_config").select("*").order("framework").order("standard_code");
    setRows((data ?? []) as Std[]);
  }
  useEffect(() => { load(); }, []);

  async function toggle(id: string, active: boolean) {
    const { error } = await supabase.from("standards_config").update({ is_active: active }).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("✓"); load(); }
  }
  async function saveRule(id: string, raw: string) {
    try {
      const parsed = JSON.parse(raw);
      const { error } = await supabase.from("standards_config").update({ rule_json: parsed }).eq("id", id);
      if (error) throw error;
      toast.success(ar ? "حُفظت القاعدة" : "Rule saved");
    } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream mb-1">{ar ? "إعدادات المعايير المحاسبية" : "Accounting Standards Configuration"}</h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "إدارة قواعد IFRS وIPSAS التي يفرضها المحرّك على القيود والتقارير." : "Manage IFRS / IPSAS rules enforced by the validation engine."}</p>

      <div className="space-y-3">
        {rows.map((r) => (
          <details key={r.id} className="rounded-xl border border-gold/30 bg-card/40 p-4">
            <summary className="flex justify-between items-center cursor-pointer">
              <div>
                <span className="text-gold font-mono text-sm">{r.standard_code}</span>{" "}
                <span className="text-cream">{ar ? r.standard_name_ar : r.standard_name_en}</span>
                <span className="ms-2 text-xs text-cream/50">{r.framework}</span>
              </div>
              <label className="flex items-center gap-2 text-sm text-cream/80">
                <input type="checkbox" checked={r.is_active} onChange={(e) => toggle(r.id, e.target.checked)} />
                {ar ? "مفعل" : "Active"}
              </label>
            </summary>
            <div className="mt-3">
              <label className="block text-xs text-cream/60 mb-1">{ar ? "قاعدة JSON" : "Rule JSON"}</label>
              <textarea
                defaultValue={JSON.stringify(r.rule_json, null, 2)}
                rows={6}
                className="w-full font-mono text-xs rounded bg-card/30 border border-border/40 p-2 text-cream"
                onBlur={(e) => saveRule(r.id, e.target.value)}
              />
            </div>
          </details>
        ))}
        {rows.length === 0 && <div className="text-cream/50 text-sm">—</div>}
      </div>
    </div>
  );
}
