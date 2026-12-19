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
import { useLang } from "@/i18n/LanguageProvider";
import { ThemeSwitcher } from "@/components/site/ThemeSwitcher";
import { loadPreferredAddress, savePreferredAddress, formalAddress, syncPreferredAddressFromMetadata, type AddressTitle } from "@/lib/preferred-name";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
  errorComponent: ({ error }) => <div className="p-6 text-destructive">{(error as Error).message}</div>,
  notFoundComponent: () => <div className="p-6">Not found</div>,
});

const COPY = {
  ar: {
    title: "الملف الشخصي", subtitle: "إدارة صورتك الشخصية وبياناتك",
    avatar: "الصورة الشخصية",
    ai: "توليد بالذكاء الاصطناعي", style: "النمط",
    extra: "وصف إضافي (اختياري)",
    extraPh: "مثال: شاب عربي بنظارة، خلفية زرقاء...",
    generate: "توليد صورة جديدة",
    manual: "رفع صورة يدوياً",
    sizeHint: "JPG / PNG / WebP — حتى 5 ميغابايت",
    loading: "جارٍ التحميل...",
    genOk: "تم توليد الصورة الشخصية بنجاح",
    genFail: "فشل التوليد",
    upOk: "تم تحديث الصورة الشخصية",
    upFail: "فشل الرفع",
    notImg: "يجب أن يكون الملف صورة",
    tooBig: "الحد الأقصى 5 ميغابايت",
    styles: { professional: "احترافي", creative: "إبداعي", friendly: "ودود", executive: "تنفيذي" },
  },
  en: {
    title: "Profile", subtitle: "Manage your avatar and personal details",
    avatar: "Avatar",
    ai: "AI-generated portrait", style: "Style",
    extra: "Extra description (optional)",
    extraPh: "e.g. Young man with glasses, blue background...",
    generate: "Generate new portrait",
    manual: "Upload manually",
    sizeHint: "JPG / PNG / WebP — up to 5 MB",
    loading: "Loading...",
    genOk: "Portrait generated successfully",
    genFail: "Generation failed",
    upOk: "Avatar updated",
    upFail: "Upload failed",
    notImg: "File must be an image",
    tooBig: "Maximum size 5 MB",
    styles: { professional: "Professional", creative: "Creative", friendly: "Friendly", executive: "Executive" },
  },
};

function ProfilePage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const router = useRouter();
  const genFn = useServerFn(generateAvatar);
  const saveFn = useServerFn(saveUploadedAvatar);
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<"gen" | "upload" | null>(null);
  const [profile, setProfile] = useState<{ id: string; full_name: string | null; email: string | null; avatar_url: string | null } | null>(null);
  const [style, setStyle] = useState<"professional" | "creative" | "friendly" | "executive">("professional");
  const [prompt, setPrompt] = useState("");
  const [preferredName, setPreferredName] = useState(() => loadPreferredAddress().preferredName);
  const [addressTitle, setAddressTitle] = useState<AddressTitle>(() => loadPreferredAddress().title);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data } = await supabase.from("profiles").select("id,full_name,email,avatar_url").eq("id", u.user.id).maybeSingle();
      const loaded = data ?? { id: u.user.id, full_name: null, email: u.user.email ?? null, avatar_url: null };
      setProfile(loaded);
      const synced = syncPreferredAddressFromMetadata(
        u.user.user_metadata as Record<string, unknown>,
        loaded.full_name,
      );
      if (synced.preferredName) {
        setPreferredName(synced.preferredName);
        setAddressTitle(synced.title);
      }
      setLoading(false);
    })();
  }, []);

  async function handleGenerate() {
    setBusy("gen");
    try {
      const r = await genFn({ data: { style, prompt: prompt.trim() || undefined } });
      setProfile((p) => (p ? { ...p, avatar_url: r.avatar_url } : p));
      toast.success(c.genOk);
      router.invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : c.genFail);
    } finally {
      setBusy(null);
    }
  }

  async function handleUpload(file: File) {
    if (!profile) return;
    if (!file.type.startsWith("image/")) { toast.error(c.notImg); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error(c.tooBig); return; }
    setBusy("upload");
    try {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${profile.id}/upload-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw new Error(upErr.message);
      const r = await saveFn({ data: { path } });
      setProfile((p) => (p ? { ...p, avatar_url: r.avatar_url } : p));
      toast.success(c.upOk);
      router.invalidate();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : c.upFail);
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  if (loading) return <div className="p-6 flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> {c.loading}</div>;

  const styles = [
    { id: "professional" as const, label: c.styles.professional },
    { id: "creative" as const, label: c.styles.creative },
    { id: "friendly" as const, label: c.styles.friendly },
    { id: "executive" as const, label: c.styles.executive },
  ];

  const mx = lang === "ar" ? "ml-2" : "mr-2";

  return (
    <div className="container max-w-4xl py-8 space-y-6" dir={dir}>
      <div>
        <h1 className="text-3xl font-bold">{c.title}</h1>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      <Card>
        <CardHeader><CardTitle>{lang === "ar" ? "إعدادات المخاطبة" : "Address settings"}</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3" id="preferred-name">
            <div className="font-semibold">{lang === "ar" ? "الاسم المفضل للمخاطبة" : "Preferred form of address"}</div>
            <p className="text-sm text-muted-foreground">{lang === "ar" ? "تخاطبك المنصة بالاسم الأول أو باللقب الرسمي فقط." : "The platform addresses you by first name or formal title only."}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>{lang === "ar" ? "الاسم الأول" : "First name"}</Label><Input value={preferredName} onChange={(e) => setPreferredName(e.target.value)} className="mt-1" /></div>
              <div><Label>{lang === "ar" ? "اللقب" : "Title"}</Label>
                <select value={addressTitle} onChange={(e) => setAddressTitle(e.target.value as AddressTitle)} className="mt-1 w-full rounded-md border bg-background p-2">
                  <option value="ustadh">{lang === "ar" ? "أستاذ" : "Mr. (أستاذ)"}</option>
                  <option value="ustadha">{lang === "ar" ? "أستاذة" : "Ms. (أستاذة)"}</option>
                  <option value="none">{lang === "ar" ? "الاسم الأول فقط" : "First name only"}</option>
                </select></div>
            </div>
            <Button onClick={async () => {
              const clean = savePreferredAddress({ preferredName, title: addressTitle });
              const { error } = await supabase.auth.updateUser({
                data: { preferred_name: clean.preferredName, address_title: clean.title },
              });
              if (error) {
                toast.error(lang === "ar" ? "حُفظ على هذا الجهاز فقط؛ تعذّر الحفظ في الحساب." : "Saved on this device only; account save failed.");
                return;
              }
              toast.success(lang === "ar" ? `تم الحفظ في حسابك: ${formalAddress(clean, true)}` : "Saved to your account");
            }}>{lang === "ar" ? "حفظ" : "Save"}</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>{lang === "ar" ? "إعدادات المظهر والثيم" : "Appearance and theme settings"}</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-xl text-sm text-muted-foreground">{lang === "ar" ? "اختر الثيم من أي جهاز: كمبيوتر أو هاتف أو جهاز لوحي. يُحفظ اختيارك تلقائياً في إعداداتك الشخصية ويظهر على أجهزتك الأخرى عند تسجيل الدخول بالحساب نفسه." : "Choose your theme on any device: computer, phone or tablet. Your choice is saved automatically to your personal settings and appears on your other devices when signed in with the same account."}</p>
            <ThemeSwitcher />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{c.avatar}</CardTitle>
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
            <div className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-primary" /> {c.ai}</div>
            <div>
              <Label>{c.style}</Label>
              <div className="flex gap-2 flex-wrap mt-2">
                {styles.map((s) => (
                  <Button key={s.id} type="button" size="sm" variant={style === s.id ? "default" : "outline"} onClick={() => setStyle(s.id)}>
                    {s.label}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="prompt">{c.extra}</Label>
              <Textarea id="prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={c.extraPh} className="mt-2" rows={2} />
            </div>
            <Button onClick={handleGenerate} disabled={busy !== null}>
              {busy === "gen" ? <Loader2 className={`h-4 w-4 animate-spin ${mx}`} /> : <Sparkles className={`h-4 w-4 ${mx}`} />}
              {c.generate}
            </Button>
          </div>

          <div className="space-y-3 border-t pt-6">
            <div className="flex items-center gap-2 font-semibold"><Upload className="h-4 w-4 text-primary" /> {c.manual}</div>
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
            <p className="text-xs text-muted-foreground">{c.sizeHint}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
