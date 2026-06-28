import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { createVendor } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/erp-sap/vendors")({
  component: VendorsPage,
});

type V = { id: string; code: string; name: string; tax_id: string | null; country: string | null; payment_terms: string | null };

function VendorsPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<V[]>([]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ code: "", name: "", tax_id: "", country: "", payment_terms: "NET30" });
  const create = useServerFn(createVendor);
  async function load() {
    const { data } = await supabase.from("erp_vendors").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as V[]);
  }
  useEffect(() => { load(); }, []);
  async function submit() {
    try { await create({ data: { ...f, code: f.code.trim(), name: f.name.trim() } });
      toast.success(ar ? "تم إنشاء المورد" : "Vendor created"); setOpen(false);
      setF({ code: "", name: "", tax_id: "", country: "", payment_terms: "NET30" }); load();
    } catch (e) { toast.error((e as Error).message); }
  }
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-display text-2xl text-cream">XK01 — {ar ? "بيانات الموردين" : "Vendor Master"}</h1>
          <p className="text-cream/60 text-sm">{ar ? "إنشاء وعرض بيانات الموردين الرئيسية" : "Create and maintain vendor master records"}</p></div>
        <button onClick={() => setOpen(!open)} className="rounded bg-gold px-4 py-2 text-navy-deep font-semibold text-sm flex items-center gap-1"><Plus className="h-4 w-4" />{ar ? "مورد جديد" : "New Vendor"}</button>
      </div>
      {open && (
        <div className="mb-6 rounded-xl border border-gold/40 bg-card/60 p-5 grid sm:grid-cols-2 gap-3">
          <Field label={ar ? "كود المورد" : "Vendor Code"} v={f.code} onChange={(x) => setF({ ...f, code: x })} />
          <Field label={ar ? "الاسم" : "Name"} v={f.name} onChange={(x) => setF({ ...f, name: x })} />
          <Field label={ar ? "الرقم الضريبي" : "Tax ID"} v={f.tax_id} onChange={(x) => setF({ ...f, tax_id: x })} />
          <Field label={ar ? "الدولة" : "Country"} v={f.country} onChange={(x) => setF({ ...f, country: x })} />
          <Field label={ar ? "شروط الدفع" : "Payment Terms"} v={f.payment_terms} onChange={(x) => setF({ ...f, payment_terms: x })} />
          <div className="sm:col-span-2 flex justify-end"><button onClick={submit} className="rounded bg-gold px-5 py-2 text-navy-deep font-semibold">{ar ? "حفظ" : "Save"}</button></div>
        </div>
      )}
      <div className="rounded-xl border border-border/40 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-card/40 text-cream/70"><tr><th className="px-3 py-2 text-start">{ar ? "كود" : "Code"}</th><th className="px-3 py-2 text-start">{ar ? "اسم المورد" : "Name"}</th><th className="px-3 py-2 text-start">{ar ? "رقم ضريبي" : "Tax ID"}</th><th className="px-3 py-2 text-start">{ar ? "الدولة" : "Country"}</th><th className="px-3 py-2 text-start">{ar ? "الشروط" : "Terms"}</th></tr></thead>
          <tbody>{rows.length === 0 ? <tr><td colSpan={5} className="px-3 py-6 text-center text-cream/50">{ar ? "لا يوجد موردين" : "No vendors yet"}</td></tr> : rows.map((r) => (
            <tr key={r.id} className="border-t border-border/30"><td className="px-3 py-2 font-mono text-gold">{r.code}</td><td className="px-3 py-2 text-cream">{r.name}</td><td className="px-3 py-2 text-cream/70">{r.tax_id ?? "—"}</td><td className="px-3 py-2 text-cream/70">{r.country ?? "—"}</td><td className="px-3 py-2 text-cream/70">{r.payment_terms ?? "—"}</td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, v, onChange }: { label: string; v: string; onChange: (s: string) => void }) {
  return <label className="text-sm"><span className="text-cream/70 block mb-1">{label}</span>
    <input value={v} onChange={(e) => onChange(e.target.value)} className="w-full rounded bg-card/40 border border-border/40 px-3 py-2 text-cream" /></label>;
}
