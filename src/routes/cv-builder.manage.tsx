import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { FileText, Copy, Trash2, Pencil, Plus, ExternalLink, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/cv-builder/manage")({
  head: () => ({
    meta: [
      { title: "إدارة نسخ السيرة الذاتية — BMK" },
      { name: "description", content: "أدر جميع نسخ سيرتك الذاتية: حفظ، تسمية، تكرار، حذف." },
    ],
  }),
  component: ManagePage,
});

type Draft = {
  id: string;
  name: string;
  template: string;
  updated_at: string;
  data: unknown;
};

function ManagePage() {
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
    if (!auth.user) {
      setAuthed(false);
      setLoading(false);
      return;
    }
    setAuthed(true);
    const { data: rows, error } = await supabase
      .from("cv_drafts")
      .select("id,name,template,data,updated_at")
      .order("updated_at", { ascending: false });
    if (error) {
      toast.error("تعذّر تحميل النسخ");
    } else {
      setDrafts((rows ?? []) as Draft[]);
    }
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function rename(id: string) {
    const name = editingName.trim();
    if (!name) {
      toast.error("الاسم مطلوب");
      return;
    }
    setBusyId(id);
    const { error } = await supabase.from("cv_drafts").update({ name }).eq("id", id);
    setBusyId(null);
    if (error) {
      toast.error("تعذّر إعادة التسمية");
      return;
    }
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, name } : x)));
    setEditingId(null);
    toast.success("تم تحديث الاسم");
  }

  async function duplicate(d: Draft) {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    setBusyId(d.id);
    const { data: ins, error } = await supabase
      .from("cv_drafts")
      .insert({
        user_id: auth.user.id,
        name: `${d.name} — نسخة`,
        template: d.template,
        data: d.data as never,
      })
      .select("id,name,template,data,updated_at")
      .single();
    setBusyId(null);
    if (error || !ins) {
      toast.error("تعذّر التكرار");
      return;
    }
    setDrafts((list) => [ins as Draft, ...list]);
    toast.success("تم إنشاء نسخة مكررة");
  }

  async function remove(id: string) {
    if (!confirm("هل تريد حذف هذه النسخة نهائياً؟")) return;
    setBusyId(id);
    const { error } = await supabase.from("cv_drafts").delete().eq("id", id);
    setBusyId(null);
    if (error) {
      toast.error("تعذّر الحذف");
      return;
    }
    setDrafts((d) => d.filter((x) => x.id !== id));
    toast.success("تم الحذف");
  }

  async function createNew() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { data: ins, error } = await supabase
      .from("cv_drafts")
      .insert({
        user_id: auth.user.id,
        name: `سيرتي الذاتية ${drafts.length + 1}`,
        template: "classic",
        data: {} as never,
      })
      .select("id")
      .single();
    if (error || !ins) {
      toast.error("تعذّر الإنشاء");
      return;
    }
    navigate({ to: "/cv-builder", search: { draft: ins.id } });
  }

  return (
    <div className="container mx-auto max-w-5xl py-8 px-4" dir="rtl">
      <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileText className="h-6 w-6" /> إدارة نسخ السيرة الذاتية
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            أنشئ، سمِّ، كرِّر أو احذف نسخك المحفوظة. كل التغييرات تُحفظ تلقائياً في حسابك.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link to="/cv-builder">
              <ArrowRight className="h-4 w-4 ms-1" />
              العودة للمحرر
            </Link>
          </Button>
          <Button onClick={createNew} disabled={!authed}>
            <Plus className="h-4 w-4 ms-1" />
            نسخة جديدة
          </Button>
        </div>
      </div>

      {authed === false && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p className="mb-4">يجب تسجيل الدخول لإدارة نسخك المحفوظة.</p>
            <Button asChild>
              <Link to="/auth">تسجيل الدخول</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {loading && authed !== false && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            جاري التحميل...
          </CardContent>
        </Card>
      )}

      {!loading && authed && drafts.length === 0 && (
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            <p className="mb-4">لا توجد نسخ محفوظة بعد.</p>
            <Button onClick={createNew}>
              <Plus className="h-4 w-4 ms-1" />
              أنشئ أول نسخة
            </Button>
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
                        <Button size="sm" onClick={() => rename(d.id)} disabled={busyId === d.id}>
                          حفظ
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          إلغاء
                        </Button>
                      </div>
                    ) : (
                      <CardTitle className="text-base flex items-center gap-2">
                        {d.name}
                        <Badge variant="secondary" className="text-xs">
                          {d.template}
                        </Badge>
                      </CardTitle>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      آخر تحديث: {new Date(d.updated_at).toLocaleString("ar")}
                    </p>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => navigate({ to: "/cv-builder", search: { draft: d.id } })}
                    >
                      <ExternalLink className="h-3.5 w-3.5 ms-1" />
                      فتح
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(d.id);
                        setEditingName(d.name);
                      }}
                      disabled={busyId === d.id}
                    >
                      <Pencil className="h-3.5 w-3.5 ms-1" />
                      إعادة تسمية
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => duplicate(d)}
                      disabled={busyId === d.id}
                    >
                      <Copy className="h-3.5 w-3.5 ms-1" />
                      تكرار
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => remove(d.id)}
                      disabled={busyId === d.id}
                    >
                      <Trash2 className="h-3.5 w-3.5 ms-1" />
                      حذف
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
