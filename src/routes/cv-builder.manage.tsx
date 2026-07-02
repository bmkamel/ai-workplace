import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { FileText, Copy, Trash2, Pencil, Plus, ExternalLink, ArrowRight } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/cv-builder/manage")({
  head: () => ({
    meta: [
      { title: "Manage CV drafts — BMK" },
      { name: "description", content: "Manage all your saved CV drafts: save, rename, duplicate, delete." },
    ],
  }),
  component: ManagePage,
});

type Draft = { id: string; name: string; template: string; updated_at: string; data: unknown };

const COPY = {
  ar: {
    title: "إدارة نسخ السيرة الذاتية",
    subtitle: "أنشئ، سمِّ، كرِّر أو احذف نسخك المحفوظة. كل التغييرات تُحفظ تلقائياً في حسابك.",
    back: "العودة للمحرر", newOne: "نسخة جديدة",
    needLogin: "يجب تسجيل الدخول لإدارة نسخك المحفوظة.",
    login: "تسجيل الدخول",
    loading: "جاري التحميل...",
    emptyMsg: "لا توجد نسخ محفوظة بعد.",
    firstOne: "أنشئ أول نسخة",
    lastUpdated: "آخر تحديث:",
    open: "فتح", rename: "إعادة تسمية", duplicate: "تكرار", del: "حذف",
    save: "حفظ", cancel: "إلغاء",
    nameReq: "الاسم مطلوب",
    loadFail: "تعذّر تحميل النسخ",
    renameFail: "تعذّر إعادة التسمية",
    renameOk: "تم تحديث الاسم",
    dupSuffix: "— نسخة", dupFail: "تعذّر التكرار", dupOk: "تم إنشاء نسخة مكررة",
    confirmDel: "هل تريد حذف هذه النسخة نهائياً؟",
    delFail: "تعذّر الحذف", delOk: "تم الحذف",
    createFail: "تعذّر الإنشاء",
    defaultName: (n: number) => `سيرتي الذاتية ${n}`,
    locale: "ar",
  },
  en: {
    title: "Manage CV drafts",
    subtitle: "Create, rename, duplicate or delete your saved drafts. Every change is auto-saved to your account.",
    back: "Back to editor", newOne: "New draft",
    needLogin: "You must sign in to manage your saved drafts.",
    login: "Sign in",
    loading: "Loading...",
    emptyMsg: "No saved drafts yet.",
    firstOne: "Create your first draft",
    lastUpdated: "Last updated:",
    open: "Open", rename: "Rename", duplicate: "Duplicate", del: "Delete",
    save: "Save", cancel: "Cancel",
    nameReq: "Name is required",
    loadFail: "Failed to load drafts",
    renameFail: "Rename failed",
    renameOk: "Name updated",
    dupSuffix: "— copy", dupFail: "Duplicate failed", dupOk: "Copy created",
    confirmDel: "Delete this draft permanently?",
    delFail: "Delete failed", delOk: "Deleted",
    createFail: "Create failed",
    defaultName: (n: number) => `My CV ${n}`,
    locale: "en",
  },
};

function ManagePage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function refresh() {
    setLoading(true);
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) { setAuthed(false); setLoading(false); return; }
    setAuthed(true);
    const { data: rows, error } = await supabase
      .from("cv_drafts")
      .select("id,name,template,data,updated_at")
      .order("updated_at", { ascending: false });
    if (error) toast.error(c.loadFail);
    else setDrafts((rows ?? []) as Draft[]);
    setLoading(false);
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line */ }, []);

  async function rename(id: string) {
    const name = editingName.trim();
    if (!name) { toast.error(c.nameReq); return; }
    setBusyId(id);
    const { error } = await supabase.from("cv_drafts").update({ name }).eq("id", id);
    setBusyId(null);
    if (error) { toast.error(c.renameFail); return; }
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, name } : x)));
    setEditingId(null);
    toast.success(c.renameOk);
  }

  async function duplicate(d: Draft) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    setBusyId(d.id);
    const { data: ins, error } = await supabase
      .from("cv_drafts")
      .insert({ user_id: auth.user.id, name: `${d.name} ${c.dupSuffix}`, template: d.template, data: d.data as never })
      .select("id,name,template,data,updated_at")
      .single();
    setBusyId(null);
    if (error || !ins) { toast.error(c.dupFail); return; }
    setDrafts((list) => [ins as Draft, ...list]);
    toast.success(c.dupOk);
  }

  async function remove(id: string) {
    if (!confirm(c.confirmDel)) return;
    setBusyId(id);
    const { error } = await supabase.from("cv_drafts").delete().eq("id", id);
    setBusyId(null);
    if (error) { toast.error(c.delFail); return; }
    setDrafts((d) => d.filter((x) => x.id !== id));
    toast.success(c.delOk);
  }

  async function createNew() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data: ins, error } = await supabase
      .from("cv_drafts")
      .insert({ user_id: auth.user.id, name: c.defaultName(drafts.length + 1), template: "classic", data: {} as never })
      .select("id")
      .single();
    if (error || !ins) { toast.error(c.createFail); return; }
    navigate({ to: "/cv-builder", search: { draft: ins.id } });
  }

  const mx = lang === "ar" ? "ms-1" : "me-1";

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4" dir={dir}>
      <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6" /> {c.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{c.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/cv-builder">
              <ArrowRight className={`h-4 w-4 ${mx}`} />
              {c.back}
            </Link>
          </Button>
          <Button onClick={createNew} disabled={!authed}>
            <Plus className={`h-4 w-4 ${mx}`} />
            {c.newOne}
          </Button>
        </div>
      </div>

      {authed === false && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p className="mb-4">{c.needLogin}</p>
            <Button asChild><Link to="/auth">{c.login}</Link></Button>
          </CardContent>
        </Card>
      )}

      {loading && authed !== false && (
        <Card><CardContent className="py-10 text-center text-muted-foreground">{c.loading}</CardContent></Card>
      )}

      {!loading && authed && drafts.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p className="mb-4">{c.emptyMsg}</p>
            <Button onClick={createNew}><Plus className={`h-4 w-4 ${mx}`} />{c.firstOne}</Button>
          </CardContent>
        </Card>
      )}

      {!loading && authed && drafts.length > 0 && (
        <div className="grid gap-3">
          {drafts.map((d) => (
            <Card key={d.id} className="hover:border-primary/40 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-[200px]">
                    {editingId === d.id ? (
                      <div className="flex gap-2">
                        <Input
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && rename(d.id)}
                          autoFocus
                          className="h-9"
                        />
                        <Button size="sm" onClick={() => rename(d.id)} disabled={busyId === d.id}>{c.save}</Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>{c.cancel}</Button>
                      </div>
                    ) : (
                      <CardTitle className="text-base flex items-center gap-2">
                        {d.name}
                        <Badge variant="secondary" className="text-xs">{d.template}</Badge>
                      </CardTitle>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {c.lastUpdated} {new Date(d.updated_at).toLocaleString(c.locale)}
                    </p>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    <Button size="sm" variant="default"
                      onClick={() => navigate({ to: "/cv-builder", search: { draft: d.id } })}>
                      <ExternalLink className={`h-3.5 w-3.5 ${mx}`} />{c.open}
                    </Button>
                    <Button size="sm" variant="outline"
                      onClick={() => { setEditingId(d.id); setEditingName(d.name); }}
                      disabled={busyId === d.id}>
                      <Pencil className={`h-3.5 w-3.5 ${mx}`} />{c.rename}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => duplicate(d)} disabled={busyId === d.id}>
                      <Copy className={`h-3.5 w-3.5 ${mx}`} />{c.duplicate}
                    </Button>
                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
                      onClick={() => remove(d.id)} disabled={busyId === d.id}>
                      <Trash2 className={`h-3.5 w-3.5 ${mx}`} />{c.del}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
