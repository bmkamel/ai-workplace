import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { generateAvatar, saveUploadedAvatar } from "@/lib/avatar.functions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Sparkles, Upload, User } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{error.message}</div>,
  notFoundComponent: () => <div className="p-6">غير موجود</div>,
});

function ProfilePage() {
  const router = useRouter();
  const genFn = useServerFn(generateAvatar);
  const saveFn = useServerFn(saveUploadedAvatar);
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"gen" | "upload" | null>(null);
  const [profile, setProfile] = useState<{ id: string; full_name: string | null; email: string | null; avatar_url: string | null } | null>(null);
  const [style, setStyle] = useState<"professional" | "creative" | "friendly" | "executive">("professional");
  const [prompt, setPrompt] = useState("");

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("profiles").select("id,full_name,email,avatar_url").eq("id", u.user.id).maybeSingle();
      setProfile(data ?? { id: u.user.id, full_name: null, email: u.user.email ?? null, avatar_url: null });
      setLoading(false);
    })();
  }, []);

  async function handleGenerate() {
    setBusy("gen");
    try {
      const r = await genFn({ data: { style, prompt: prompt.trim() || undefined } });
      setProfile((p) => (p ? { ...p, avatar_url: r.avatar_url } : p));
      toast.success("تم توليد الصورة الشخصية بنجاح");
      router.invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "فشل التوليد");
    } finally {
      setBusy(null);
    }
  }

  async function handleUpload(file: File) {
    if (!profile) return;
    if (!file.type.startsWith("image/")) { toast.error("يجب أن يكون الملف صورة"); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("الحد الأقصى 5 ميغابايت"); return; }
    setBusy("upload");
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${profile.id}/upload-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw new Error(upErr.message);
      const r = await saveFn({ data: { path } });
      setProfile((p) => (p ? { ...p, avatar_url: r.avatar_url } : p));
      toast.success("تم تحديث الصورة الشخصية");
      router.invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "فشل الرفع");
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (loading) return <div className="p-6 flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ التحميل...</div>;

  const styles = [
    { id: "professional", label: "احترافي" },
    { id: "creative", label: "إبداعي" },
    { id: "friendly", label: "ودود" },
    { id: "executive", label: "تنفيذي" },
  ] as const;

  return (
    <div className="container max-w-4xl py-8 space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold">الملف الشخصي</h1>
        <p className="text-muted-foreground">إدارة صورتك الشخصية وبياناتك</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الصورة الشخصية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-32 w-32 ring-4 ring-primary/20">
              <AvatarImage src={profile?.avatar_url ?? undefined} alt={profile?.full_name ?? "avatar"} />
              <AvatarFallback className="text-3xl"><User className="h-12 w-12" /></AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-lg">{profile?.full_name || "—"}</div>
              <div className="text-sm text-muted-foreground">{profile?.email}</div>
            </div>
          </div>

          <div className="space-y-3 border-t pt-6">
            <div className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-primary" /> توليد بالذكاء الاصطناعي</div>
            <div>
              <Label>النمط</Label>
              <div className="flex gap-2 flex-wrap mt-2">
                {styles.map((s) => (
                  <Button key={s.id} type="button" size="sm" variant={style === s.id ? "default" : "outline"} onClick={() => setStyle(s.id)}>
                    {s.label}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="prompt">وصف إضافي (اختياري)</Label>
              <Textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="مثال: شاب عربي بنظارة، خلفية زرقاء..." className="mt-2" rows={2} />
            </div>
            <Button onClick={handleGenerate} disabled={busy !== null}>
              {busy === "gen" ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <Sparkles className="h-4 w-4 ml-2" />}
              توليد صورة جديدة
            </Button>
          </div>

          <div className="space-y-3 border-t pt-6">
            <div className="flex items-center gap-2 font-semibold"><Upload className="h-4 w-4 text-primary" /> رفع صورة يدوياً</div>
            <Input
              ref={fileRef}
              type="file"
              accept="image/*"
              disabled={busy !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
            />
            <p className="text-xs text-muted-foreground">JPG / PNG / WebP — حتى 5 ميغابايت</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
