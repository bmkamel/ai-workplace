import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { createCustomer } from "@/lib/erp-sap.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { Plus, Save } from "lucide-react";
import { SapObjectHeader, SapPanel, SapField, sapInput, SapBtn } from "@/components/sap/SapUi";

export const Route = createFileRoute("/_authenticated/erp-sap/customers")({
  component: CustomersPage,
});

type C = { id: string; code: string; name: string; tax_id: string | null; country: string | null; credit_limit: number | null };

function CustomersPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const [rows, setRows] = useState<C[]>([]);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ code: "", name: "", tax_id: "", country: "", credit_limit: 0 });
  const create = useServerFn(createCustomer);
  async function load() {
    const { data } = await supabase.from("erp_customers").select("*").order("created_at", { ascending: false });
    setRows((data ?? []) as C[]);
  }
  useEffect(() => { load(); }, []);
  async function submit() {
    try {
      await create({ data: { ...f, code: f.code.trim(), name: f.name.trim(), credit_limit: Number(f.credit_limit) } });
      toast.success(ar ? "تم إنشاء العميل" : "Customer created"); setOpen(false);
      setF({ code: "", name: "", tax_id: "", country: "", credit_limit: 0 }); load();
    } catch (e) { toast.error((e as Error).message); }
  }
  return (
    <>
      <SapObjectHeader
        tcode="XD01"
        title={ar ? "بيانات العملاء الرئيسية" : "Customer Master"}
        subtitle={ar ? "إنشاء وصيانة بيانات العملاء" : "Create and maintain customer master records"}
        backTo="/erp-sap"
        ar={ar}
        actions={<SapBtn variant="emphasized" onClick={() => setOpen(!open)}><Plus className="h-4 w-4" />{ar ? "عميل جديد" : "Create"}</SapBtn>}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
        {open && (
          <SapPanel title={ar ? "بيانات العميل" : "General Data"}>
            <div className="grid md:grid-cols-2 gap-x-8">
              <SapField label={ar ? "كود العميل" : "Customer"} required><input className={sapInput} value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></SapField>
              <SapField label={ar ? "الاسم" : "Name 1"} required><input className={sapInput} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></SapField>
              <SapField label={ar ? "الرقم الضريبي" : "Tax Number"}><input className={sapInput} value={f.tax_id} onChange={(e) => setF({ ...f, tax_id: e.target.value })} /></SapField>
              <SapField label={ar ? "الدولة" : "Country"}><input className={sapInput} value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></SapField>
              <SapField label={ar ? "حد الائتمان" : "Credit Limit"}><input type="number" className={sapInput} value={f.credit_limit} onChange={(e) => setF({ ...f, credit_limit: Number(e.target.value) })} /></SapField>
            </div>
            <div className="flex justify-end pt-4 mt-2 border-t border-[#e5e5e5] gap-2">
              <SapBtn onClick={() => setOpen(false)}>{ar ? "إلغاء" : "Cancel"}</SapBtn>
              <SapBtn variant="emphasized" onClick={submit}><Save className="h-4 w-4" />{ar ? "حفظ" : "Save"}</SapBtn>
            </div>
          </SapPanel>
        )}
        <SapPanel title={ar ? "قائمة العملاء" : "Customers"}>
          <div className="overflow-x-auto -mx-4 -my-4">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-[#f5f6f7] text-[#6a6d70]">
                  <Th>{ar ? "كود" : "Customer"}</Th><Th>{ar ? "الاسم" : "Name"}</Th>
                  <Th>{ar ? "الرقم الضريبي" : "Tax ID"}</Th><Th>{ar ? "الدولة" : "Country"}</Th>
                  <th className="px-3 py-2 text-end font-semibold">{ar ? "حد الائتمان" : "Credit Limit"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={5} className="px-3 py-8 text-center text-[#6a6d70]">{ar ? "لا توجد بيانات" : "No data"}</td></tr>
                ) : rows.map((r) => (
                  <tr key={r.id} className="border-t border-[#e5e5e5] hover:bg-[#f5faff]">
                    <Td mono>{r.code}</Td><Td>{r.name}</Td><Td>{r.tax_id ?? "—"}</Td><Td>{r.country ?? "—"}</Td>
                    <td className="px-3 py-2 text-end tabular-nums">{Number(r.credit_limit ?? 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SapPanel>
      </div>
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) { return <th className="px-3 py-2 text-start font-semibold">{children}</th>; }
function Td({ children, mono }: { children: React.ReactNode; mono?: boolean }) {
  return <td className={`px-3 py-2 ${mono ? "font-mono text-[#0a6ed1]" : "text-[#32363a]"}`}>{children}</td>;
}
