import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";
import { BookOpen, Plus, Trash2, Search } from "lucide-react";

export const Route = createFileRoute("/_authenticated/knowledge-base")({
  head: () => ({ meta: [{ title: "قاعدة المعرفة — BMK" }] }),
  component: KnowledgeBasePage,
});

type Doc = { id: string; title: string; content: string; category: string; tags: string[]; created_at: string };

function KnowledgeBasePage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [docs, setDocs] = useState<Doc[]>([]);
  const [q, setQ] = useState("");
  const [form, setForm] = useState({ title: "", content: "", category: "general", tags: "" });

  async function load() {
    const { data } = await supabase.from("knowledge_documents").select("*").order("created_at", { ascending: false });
    setDocs((data ?? []) as Doc[]);
  }
  useEffect(() => { load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase.from("knowledge_documents").insert({
      user_id: u.user.id, title: form.title, content: form.content,
      category: form.category, tags: form.tags ? form.tags.split(",").map((t) => t.trim()) : [],
    });
    if (error) return toast.error(error.message);
    setForm({ title: "", content: "", category: "general", tags: "" });
    load();
  }
  async function del(id: string) { await supabase.from("knowledge_documents").delete().eq("id", id); load(); }

  const filtered = q ? docs.filter((d) => (d.title + " " + d.content + " " + d.tags.join(" ")).toLowerCase().includes(q.toLowerCase())) : docs;

  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-6">
        <BookOpen className="h-6 w-6 text-gold" />
        <h1 className="font-display text-2xl font-bold text-cream">{ar ? "قاعدة المعرفة" : "Knowledge Base"}</h1>
      </div>

      <form onSubmit={add} className="grid gap-2 mb-4 rounded-xl border border-border/40 p-3 bg-card/40">
        <div className="grid sm:grid-cols-3 gap-2">
          <input required placeholder={ar ? "العنوان" : "Title"} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <input placeholder={ar ? "الفئة" : "Category"} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
          <input placeholder={ar ? "وسوم (مفصولة بفاصلة)" : "Tags (comma-separated)"} value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        </div>
        <textarea required rows={4} placeholder={ar ? "المحتوى..." : "Content..."} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="rounded bg-background border border-border/60 px-2 py-1.5 text-sm text-cream" />
        <button className="inline-flex items-center justify-center gap-1.5 rounded bg-gold px-3 py-1.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft self-start"><Plus className="h-4 w-4" /> {ar ? "إضافة مستند" : "Add Document"}</button>
      </form>

      <div className="mb-4 relative">
        <Search className="h-4 w-4 absolute start-2 top-1/2 -translate-y-1/2 text-cream/50" />
        <input placeholder={ar ? "بحث..." : "Search..."} value={q} onChange={(e) => setQ(e.target.value)} className="w-full rounded bg-background border border-border/60 ps-8 px-2 py-1.5 text-sm text-cream" />
      </div>

      <div className="space-y-3">
        {filtered.map((d) => (
          <div key={d.id} className="rounded-xl border border-border/40 p-4 bg-card/40">
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-cream font-semibold">{d.title}</h3>
              <button onClick={() => del(d.id)} className="text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
            <div className="flex gap-2 mb-2 text-xs">
              <span className="text-gold">{d.category}</span>
              {d.tags.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-background text-cream/60">{t}</span>)}
            </div>
            <p className="text-cream/80 text-sm whitespace-pre-wrap">{d.content.slice(0, 300)}{d.content.length > 300 ? "…" : ""}</p>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-center text-cream/50 py-8">{ar ? "لا مستندات" : "No documents"}</div>}
      </div>
    </div>
  );
}
