import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Building2, Plus, ChevronRight, ChevronDown, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/gov-entities")({
  head: () => ({ meta: [{ title: "الجهات الحكومية — BMK" }] }),
  component: GovEntitiesPage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

type Entity = {
  id: string;
  parent_entity_id: string | null;
  name_ar: string;
  name_en: string;
  entity_type: "ministry" | "department" | "agency" | "fund";
  country: string | null;
  is_controlling: boolean;
  user_id: string;
};

const COPY = {
  ar: {
    title: "الجهات الحكومية",
    desc: "بناء الهيكل الهرمي للجهات (وزارة → دائرة → قسم) لدعم التوحيد وفق IPSAS 35.",
    name_ar: "الاسم بالعربي",
    name_en: "الاسم بالإنجليزي",
    type: "النوع",
    country: "الدولة",
    parent: "الجهة الأم",
    controlling: "جهة مسيطرة (توحيد)",
    add: "إضافة جهة",
    none: "لا يوجد",
    empty: "لم تُنشأ أي جهة بعد",
    delete: "حذف",
    types: { ministry: "وزارة", department: "دائرة", agency: "وكالة", fund: "صندوق" },
  },
  en: {
    title: "Government Entities",
    desc: "Build the hierarchical structure (ministry → department → unit) to enable IPSAS 35 consolidation.",
    name_ar: "Arabic name",
    name_en: "English name",
    type: "Type",
    country: "Country",
    parent: "Parent entity",
    controlling: "Controlling entity (consolidates)",
    add: "Add entity",
    none: "None",
    empty: "No entities yet",
    delete: "Delete",
    types: { ministry: "Ministry", department: "Department", agency: "Agency", fund: "Fund" },
  },
} as const;

function GovEntitiesPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [rows, setRows] = useState<Entity[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [form, setForm] = useState({
    name_ar: "",
    name_en: "",
    entity_type: "ministry" as Entity["entity_type"],
    country: "",
    parent_entity_id: "",
    is_controlling: false,
  });

  async function load() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).from("gov_entities").select("*").order("created_at");
    if (error) return toast.error(error.message);
    setRows((data ?? []) as Entity[]);
  }
  useEffect(() => { void load(); }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("gov_entities").insert({
      user_id: u.user.id,
      name_ar: form.name_ar,
      name_en: form.name_en,
      entity_type: form.entity_type,
      country: form.country || null,
      parent_entity_id: form.parent_entity_id || null,
      is_controlling: form.is_controlling,
    });
    if (error) return toast.error(error.message);
    toast.success("✓");
    setForm({ name_ar: "", name_en: "", entity_type: "ministry", country: "", parent_entity_id: "", is_controlling: false });
    void load();
  }

  async function del(id: string) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).from("gov_entities").delete().eq("id", id);
    if (error) return toast.error(error.message);
    void load();
  }

  const tree = useMemo(() => {
    const byParent = new Map<string | null, Entity[]>();
    rows.forEach((r) => {
      const k = r.parent_entity_id;
      if (!byParent.has(k)) byParent.set(k, []);
      byParent.get(k)!.push(r);
    });
    return byParent;
  }, [rows]);

  function Node({ node, depth }: { node: Entity; depth: number }) {
    const children = tree.get(node.id) ?? [];
    const isOpen = open[node.id] ?? true;
    return (
      <div>
        <div className="flex items-center gap-2 py-1.5" style={{ paddingInlineStart: depth * 20 }}>
          {children.length > 0 ? (
            <button onClick={() => setOpen({ ...open, [node.id]: !isOpen })} className="text-muted-foreground">
              {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : <span className="w-4" />}
          <Building2 className="h-4 w-4 text-gold" />
          <span className="font-medium">{lang === "ar" ? node.name_ar : node.name_en}</span>
          <Badge variant="outline">{c.types[node.entity_type]}</Badge>
          {node.is_controlling && <Badge>Controlling</Badge>}
          {node.country && <span className="text-xs text-muted-foreground">· {node.country}</span>}
          <Button variant="ghost" size="sm" onClick={() => del(node.id)} className="ms-auto text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        {isOpen && children.map((ch) => <Node key={ch.id} node={ch} depth={depth + 1} />)}
      </div>
    );
  }

  const roots = tree.get(null) ?? [];

  return (
    <div className="container mx-auto p-6 space-y-6" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><Building2 className="h-7 w-7 text-gold" /> {c.title}</h1>
        <p className="text-muted-foreground mt-1">{c.desc}</p>
      </div>

      <Card className="p-4">
        <form onSubmit={add} className="grid md:grid-cols-3 gap-3">
          <Input required placeholder={c.name_ar} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} />
          <Input required placeholder={c.name_en} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} />
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.entity_type} onChange={(e) => setForm({ ...form, entity_type: e.target.value as Entity["entity_type"] })}>
            {(Object.keys(c.types) as Array<keyof typeof c.types>).map((k) => <option key={k} value={k}>{c.types[k]}</option>)}
          </select>
          <Input placeholder={c.country} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.parent_entity_id} onChange={(e) => setForm({ ...form, parent_entity_id: e.target.value })}>
            <option value="">{c.parent}: {c.none}</option>
            {rows.map((r) => <option key={r.id} value={r.id}>{lang === "ar" ? r.name_ar : r.name_en}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_controlling} onChange={(e) => setForm({ ...form, is_controlling: e.target.checked })} />
            {c.controlling}
          </label>
          <Button type="submit" className="md:col-span-3"><Plus className="h-4 w-4 me-2" /> {c.add}</Button>
        </form>
      </Card>

      <Card className="p-4">
        {roots.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">{c.empty}</div>
        ) : (
          roots.map((r) => <Node key={r.id} node={r} depth={0} />)
        )}
      </Card>
    </div>
  );
}
