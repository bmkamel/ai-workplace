import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { FolderArchive, Plus, Trash2, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_authenticated/document-registry")({
  head: () => ({ meta: [{ title: "أرشيف المستندات — BMK" }] }),
  component: RegistryPage,
});

type Row = { id: string; doc_no: string; doc_type: string; title: string; party: string | null; doc_date: string; expiry_date: string | null; status: string; tags: string | null };

function RegistryPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ doc_no: "", doc_type: "Invoice", title: "", party: "", doc_date: new Date().toISOString().slice(0, 10), expiry_date: "", tags: "" });

  async function load() {
    const { data } = await supabase.from("documents_registry").select("*").order("doc_date", { ascending: false });
    setRows((data ?? []) as Row[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("documents_registry").insert({
      user_id: u.user.id, doc_no: form.doc_no, doc_type: form.doc_type,
      title: form.title, party: form.party || null, doc_date: form.doc_date,
      expiry_date: form.expiry_date || null, tags: form.tags || null,
    });
    if (error) return toast.error(error.message);
    setForm({ doc_no: "", doc_type: "Invoice", title: "", party: "", doc_date: new Date().toISOString().slice(0, 10), expiry_date: "", tags: "" });
    load();
  }
  async function del(id: string) { await supabase.from("documents_registry").delete().eq("id", id); load(); }

  const filtered = rows.filter((r) => {
    if (!q) return true;
    const s = q.toLowerCase();
    return r.doc_no.toLowerCase().includes(s) || r.title.toLowerCase().includes(s) || (r.party?.toLowerCase().includes(s) ?? false) || (r.tags?.toLowerCase().includes(s) ?? false);
  });
  const today = new Date();
  const expiringSoon = rows.filter((r) => r.expiry_date && (new Date(r.expiry_date).getTime() - today.getTime()) / 86400000 <= 30 && new Date(r.expiry_date) >= today).length;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <FolderArchive className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "أرشيف المستندات الرسمي" : "Document Registry"}</h1>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-4 text-sm">
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "إجمالي" : "Total"}</div><div className="text-cream font-bold text-xl">{rows.length}</div></div>
        <div className="rounded-lg border border-border/40 p-3"><div className="text-cream/50">{ar ? "الأنواع" : "Types"}</div><div className="text-cream font-bold text-xl">{new Set(rows.map((r) => r.doc_type)).size}</div></div>
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3"><div className="text-amber-400 flex items-center gap-1"><AlertTriangle className="h-4 w-4" />{ar ? "ينتهي خلال 30 يوم" : "Expiring 30d"}</div><div className="text-amber-300 font-bold text-xl">{expiringSoon}</div></div>
      </div>

      <form onSubmit={add} className="grid sm:grid-cols-6 gap-2 mb-4 rounded-xl border border-border/40 bg-card/40 p-3">
        <input required placeholder={ar ? "رقم المستند" : "Doc No"} value={form.doc_no} onChange={(e) => setForm({ ...form, doc_no: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <select value={form.doc_type} onChange={(e) => setForm({ ...form, doc_type: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream">
          {["Invoice", "Contract", "License", "Certificate", "PO", "GRN", "Report", "Other"].map((t) => <option key={t}>{t}</option>)}
        </select>
        <input required placeholder={ar ? "العنوان" : "Title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="sm:col-span-2 rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "الطرف" : "Party"} value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input placeholder={ar ? "وسوم" : "Tags"} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" value={form.doc_date} onChange={(e) => setForm({ ...form, doc_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <input type="date" placeholder={ar ? "الانتهاء" : "Expiry"} value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="sm:col-span-6 inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Plus className="h-4 w-4" /> {ar ? "تسجيل" : "Register"}</button>
      </form>

      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "بحث..." : "Search..."} className="w-full mb-3 rounded bg-background border border-border/60 px-3 py-2 text-sm text-cream" />

      <div className="rounded-xl border border-border/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-card/60 text-cream/70">
            <tr>
              <th className="p-2 text-start">{ar ? "الرقم" : "No"}</th>
              <th className="p-2 text-start">{ar ? "النوع" : "Type"}</th>
              <th className="p-2 text-start">{ar ? "العنوان" : "Title"}</th>
              <th className="p-2 text-start">{ar ? "الطرف" : "Party"}</th>
              <th className="p-2 text-start">{ar ? "التاريخ" : "Date"}</th>
              <th className="p-2 text-start">{ar ? "الانتهاء" : "Expiry"}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const exp = r.expiry_date ? new Date(r.expiry_date) : null;
              const days = exp ? Math.ceil((exp.getTime() - today.getTime()) / 86400000) : null;
              const expClass = days === null ? "" : days < 0 ? "text-red-400" : days <= 30 ? "text-amber-400" : "text-cream/80";
              return (
                <tr key={r.id} className="border-t border-border/30 text-cream">
                  <td className="p-2 font-mono text-xs">{r.doc_no}</td>
                  <td className="p-2">{r.doc_type}</td>
                  <td className="p-2">{r.title} {r.tags && <span className="text-xs text-cream/50">• {r.tags}</span>}</td>
                  <td className="p-2">{r.party ?? "—"}</td>
                  <td className="p-2">{r.doc_date}</td>
                  <td className={`p-2 ${expClass}`}>{r.expiry_date ?? "—"} {days !== null && <span className="text-xs">({days}d)</span>}</td>
                  <td className="p-2 text-end"><button onClick={() => del(r.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-cream/50">{ar ? "لا مستندات" : "No documents"}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
