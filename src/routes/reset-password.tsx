import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Loader2, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "إعادة تعيين كلمة المرور — BMK" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { lang } = useLang();
  const t =
    lang === "ar"
      ? { title: "تعيين كلمة مرور جديدة", pw: "كلمة المرور الجديدة", save: "حفظ", ok: "تم التحديث", expired: "الرابط منتهي الصلاحية أو غير صالح. اطلب رابطاً جديداً.", back: "العودة لتسجيل الدخول" }
      : { title: "Set a new password", pw: "New password", save: "Save", ok: "Updated", expired: "This link is invalid or has expired. Request a new one.", back: "Back to sign in" };
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionState, setSessionState] = useState<"checking" | "ok" | "expired">("checking");
  const navigate = useNavigate();

  useEffect(() => {
    // Supabase parses the recovery token from the URL hash and emits PASSWORD_RECOVERY.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setSessionState("ok");
    });
    // Fallback: if a session already exists (link freshly clicked), allow update.
    supabase.auth.getSession().then(({ data }) => {
      setSessionState((s) => (s === "checking" ? (data.session ? "ok" : "expired") : s));
    });
    return () => sub.subscription.unsubscribe();
  }, []);


  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const v = z.string().min(6).max(128).parse(pw);
      const { error } = await supabase.auth.updateUser({ password: v });
      if (error) throw error;
      toast.success(t.ok);
      navigate({ to: "/dashboard", replace: true });
    } catch (err) {
      toast.error(err instanceof z.ZodError ? err.issues[0].message : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4 py-12 bg-gradient-to-b from-navy-deep to-background">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-xl border border-border/40 bg-card/60 backdrop-blur p-6 sm:p-8 shadow-2xl grid gap-4"
      >
        <h1 className="text-xl font-semibold text-cream font-display">{t.title}</h1>

        {sessionState === "checking" && (
          <div className="flex items-center gap-2 text-sm text-cream/70"><Loader2 className="h-4 w-4 animate-spin" /> …</div>
        )}

        {sessionState === "expired" && (
          <div className="grid gap-3">
            <p className="text-sm text-amber-300">{t.expired}</p>
            <Link to="/auth" className="text-sm text-gold underline">{t.back}</Link>
          </div>
        )}

        {sessionState === "ok" && (
          <>
            <label className="grid gap-1.5">
              <span className="text-xs text-cream/80">{t.pw}</span>
              <div className="relative">
                <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/50" />
                <input
                  type="password"
                  required
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  minLength={6}
                  maxLength={128}
                  className="w-full rounded-md bg-background/60 border border-border/60 ps-9 pe-3 py-2 text-sm text-cream outline-none focus:border-gold"
                />
              </div>
            </label>
            <button
              disabled={busy}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-gold py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} {t.save}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
