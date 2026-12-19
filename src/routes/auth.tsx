import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, Lock, User as UserIcon, Loader2, Briefcase, Trophy, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useLang } from "@/i18n/LanguageProvider";
import { LEGAL_VERSION } from "@/data/legal";
import { authConfirmationUrl, resolvePostAuthDestination, safeInternalPath } from "@/lib/graduate-journey";

const searchSchema = z.object({
  track: z.enum(["pro", "teens"]).optional(),
  mode: z.enum(["signin", "signup"]).optional(),
  redirect: z.string().max(200).regex(/^\/(?!\/)[^\\\x00-\x1f\x7f]*$/).optional().catch(undefined),
});

export const Route = createFileRoute("/auth")({
  // Auth page depends on browser-only state (Supabase session, localStorage,
  // window.location). Rendering it on the server produced a Suspense fallback
  // that didn't match the client tree → hydration mismatch. Disable SSR.
  ssr: false,
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — BMK" },
      { name: "description", content: "سجّل الدخول أو أنشئ حسابك في منصة BMK." },
      { property: "og:title", content: "تسجيل الدخول — BMK" },
      { property: "og:description", content: "Sign in or create your BMK training account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});


const ar = {
  signIn: "تسجيل الدخول",
  signUp: "إنشاء حساب",
  email: "البريد الإلكتروني",
  password: "كلمة المرور",
  fullName: "الاسم الكامل",
  forgot: "نسيت كلمة المرور؟",
  or: "أو",
  google: "المتابعة عبر Google",
  apple: "المتابعة عبر Apple",
  switchToSignUp: "ليس لديك حساب؟ أنشئ حساباً",
  switchToSignIn: "لديك حساب؟ سجّل الدخول",
  signInOk: "تم تسجيل الدخول بنجاح",
  signUpOk: "تم إنشاء الحساب — تحقّق من بريدك",
  resetSent: "تم إرسال رابط إعادة التعيين",
  enterEmailFirst: "أدخل البريد الإلكتروني أولاً",
  back: "العودة للرئيسية",
  chooseTrack: "اختر مسارك",
  trackPro: "محترفون · محاسبة ومالية",
  trackProDesc: "للموظفين والخريجين والمهنيين — شركات افتراضية ومحاكاة ERP عالمية وشهادات خبرة موثقة.",
  trackTeens: "Future Leaders · 15–18 سنة",
  trackTeensDesc: "للمراهقين — أنشئ شركتك مع أصدقائك، أديروا النقد والمبيعات، وارفعوا سمعتكم في تحديات أسبوعية.",
  passRule: "6 أحرف على الأقل",
  showPass: "إظهار كلمة المرور",
  hidePass: "إخفاء كلمة المرور",
  consent: "أوافق صراحة على", consentTerms: "الشروط والأحكام", consentPrivacy: "سياسة الخصوصية", consentRefund: "سياسة عدم الاسترداد", consentAnd: "و", consentTail: "، وأدرك أن الشهادات سجل خبرة محاكاة موثقة وليست اعتماداً خارجياً، وأن الاشتراكات والتبرعات نهائية وغير قابلة للاسترداد.",
  ipLink: "الملكية الفكرية",
  consentRequired: "يرجى تأكيد الموافقة لإنشاء الحساب",
  checkInbox: "تم إنشاء حسابك. إذا لم تدخل مباشرة، تحقق من بريدك لتأكيد الحساب ثم سجّل الدخول.",
};

const en = {
  signIn: "Sign in",
  signUp: "Create account",
  email: "Email",
  password: "Password",
  fullName: "Full name",
  forgot: "Forgot password?",
  or: "or",
  google: "Continue with Google",
  apple: "Continue with Apple",
  switchToSignUp: "No account? Create one",
  switchToSignIn: "Have an account? Sign in",
  signInOk: "Signed in successfully",
  signUpOk: "Account created — check your inbox",
  resetSent: "Reset link sent",
  enterEmailFirst: "Enter your email first",
  back: "Back to home",
  chooseTrack: "Choose your track",
  trackPro: "Professionals · Accounting & Finance",
  trackProDesc: "For employees, graduates and professionals — virtual companies, world-class ERP simulators, verifiable experience certificates.",
  trackTeens: "Future Leaders · Ages 15–18",
  trackTeensDesc: "For teens — build a startup with friends, manage cash and sales, climb the leaderboard through weekly challenges.",
  passRule: "At least 6 characters",
  showPass: "Show password",
  hidePass: "Hide password",
  consent: "I expressly agree to the", consentTerms: "Terms and Conditions", consentPrivacy: "Privacy Policy", consentRefund: "No-Refund Policy", consentAnd: "and", consentTail: ", and understand certificates are verified simulated-experience records, not external accreditation, and that subscriptions and donations are final and non-refundable.",
  ipLink: "Intellectual property",
  consentRequired: "Please confirm consent to create your account",
  checkInbox: "Your account was created. If you are not signed in automatically, check your inbox to confirm, then sign in.",
};


const emailSchema = z.string().trim().email().max(255);
const passSchema = z.string().min(6).max(128);
const nameSchema = z.string().trim().min(2).max(80);

function AuthPage() {
  const { lang } = useLang();
  const t = lang === "ar" ? ar : en;
  const navigate = useNavigate();
  const router = useRouter();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">(search.mode ?? "signin");
  const [track, setTrack] = useState<"pro" | "teens">(search.track ?? "pro");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const redirectTo = search.redirect;

  // If already signed in, bounce to redirect target or dashboard.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) return;
      let pending: string | null = null;
      try { pending = safeInternalPath(localStorage.getItem("bmk_post_auth_redirect")); } catch { /* ignore */ }
      try { localStorage.removeItem("bmk_post_auth_redirect"); } catch { /* ignore */ }
      navigate({ to: safeInternalPath(redirectTo) ?? pending ?? "/dashboard", replace: true });
    });
  }, [navigate, redirectTo]);

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      if (mode === "signup" && !consent) throw new Error(t.consentRequired);
      const emailV = emailSchema.parse(email);
      const passV = passSchema.parse(password);
      if (mode === "signup") {
        const nameV = nameSchema.parse(fullName);
        const { error } = await supabase.auth.signUp({
          email: emailV,
          password: passV,
          options: {
            emailRedirectTo: authConfirmationUrl(window.location.origin, resolvePostAuthDestination({ mode: "signup", track, redirect: redirectTo })),
            data: { full_name: nameV, track, terms_version: LEGAL_VERSION, privacy_version: LEGAL_VERSION, refund_policy_version: LEGAL_VERSION, terms_accepted_at: new Date().toISOString() },
          },
        });
        if (error) throw error;
        toast.success(t.signUpOk);
        setStatus({ kind: "ok", text: t.checkInbox });
        try { localStorage.setItem("bmk_track", track); localStorage.setItem("bmk_terms_consent", JSON.stringify({ version: LEGAL_VERSION, accepted_at: new Date().toISOString() })); } catch {}
        const { data } = await supabase.auth.getSession();
        if (data.session) {
          router.invalidate();
          navigate({
            to: resolvePostAuthDestination({ mode: "signup", track, redirect: redirectTo }),
            replace: true,
          });
        }
      } else {

        const { error } = await supabase.auth.signInWithPassword({
          email: emailV,
          password: passV,
        });
        if (error) throw error;
        toast.success(t.signInOk);
        router.invalidate();
        navigate({ to: resolvePostAuthDestination({ mode: "signin", track, redirect: redirectTo }), replace: true });
      }
    } catch (err) {
      const msg = err instanceof z.ZodError ? err.issues[0].message : (err as Error).message;
      setStatus({ kind: "err", text: msg });
      toast.error(msg);
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: "google" | "apple") {
    if (mode === "signup" && !consent) { toast.error(t.consentRequired); return; }
    const destination = resolvePostAuthDestination({ mode, track, redirect: redirectTo });
    try {
      localStorage.setItem("bmk_post_auth_redirect", destination);
      if (mode === "signup") localStorage.setItem("bmk_terms_consent", JSON.stringify({ version: LEGAL_VERSION, accepted_at: new Date().toISOString() }));
    } catch { /* ignore */ }
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message ?? "OAuth failed");
        return;
      }
      if (result.redirected) return;
      try { localStorage.removeItem("bmk_post_auth_redirect"); } catch { /* ignore */ }
      router.invalidate();
      navigate({ to: destination, replace: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot() {
    try {
      const emailV = emailSchema.parse(email);
      const { error } = await supabase.auth.resetPasswordForEmail(emailV, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success(t.resetSent);
    } catch (err) {
      const msg = err instanceof z.ZodError ? t.enterEmailFirst : (err as Error).message;
      toast.error(msg);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center bg-gradient-to-b from-navy-deep to-background px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-border/40 bg-card/60 backdrop-blur p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-gold text-navy-deep font-bold">A</span>
            <span className="font-display text-xl font-bold text-cream">BMK</span>
          </Link>
          <h1 className="mt-4 text-2xl font-semibold text-cream font-display">
            {mode === "signin" ? t.signIn : t.signUp}
          </h1>
        </div>

        {mode === "signup" && (
          <div className="mb-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-cream/70 mb-2">
              {t.chooseTrack}
            </div>
            <div className="grid gap-2">
              {([
                { id: "pro", icon: Briefcase, title: t.trackPro, desc: t.trackProDesc },
                { id: "teens", icon: Trophy, title: t.trackTeens, desc: t.trackTeensDesc },
              ] as const).map((opt) => {
                const Icon = opt.icon;
                const active = track === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrack(opt.id)}
                    className={`text-start rounded-md border p-3 transition-colors ${
                      active
                        ? "border-gold bg-gold/10"
                        : "border-border/60 bg-background/40 hover:border-gold/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`h-4 w-4 ${active ? "text-gold" : "text-cream/70"}`} />
                      <div className={`text-sm font-semibold ${active ? "text-gold" : "text-cream"}`}>
                        {opt.title}
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-cream/70">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid gap-2">

          <button
            type="button"
            disabled={busy}
            onClick={() => handleOAuth("google")}
            className="w-full rounded-md border border-slate-300 bg-white text-[#0A234E] py-2.5 text-sm font-semibold hover:bg-[#EAF0F7] transition-colors disabled:opacity-60"
          >
            {t.google}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleOAuth("apple")}
            className="w-full rounded-md border border-border/60 bg-black text-white py-2.5 text-sm font-semibold hover:bg-neutral-900 transition-colors disabled:opacity-60"
          >
            {t.apple}
          </button>
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-cream/50">
          <div className="h-px flex-1 bg-border/40" />
          {t.or}
          <div className="h-px flex-1 bg-border/40" />
        </div>

        <form onSubmit={handleEmail} className="grid gap-3">
          {mode === "signup" && (
            <label className="grid gap-1.5">
              <span className="text-xs text-cream/80">{t.fullName}</span>
              <div className="relative">
                <UserIcon className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/50" />
                <input
                  type="text"
                  autoComplete="name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={80}
                  className="w-full rounded-md bg-background/60 border border-border/60 ps-9 pe-3 py-2 text-sm text-cream outline-none focus:border-gold"
                />
              </div>
            </label>
          )}
          <label className="grid gap-1.5">
            <span className="text-xs text-cream/80">{t.email}</span>
            <div className="relative">
              <Mail className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/50" />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={255}
                className="w-full rounded-md bg-background/60 border border-border/60 ps-9 pe-3 py-2 text-sm text-cream outline-none focus:border-gold"
              />
            </div>
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs text-cream/80">{t.password}</span>
            <div className="relative">
              <Lock className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cream/50" />
              <input
                type={showPass ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                maxLength={128}
                className="w-full rounded-md bg-background/60 border border-border/60 ps-9 pe-10 py-2 text-sm text-cream outline-none focus:border-gold"
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? t.hidePass : t.showPass} className="absolute end-3 top-1/2 -translate-y-1/2 text-cream/50 hover:text-gold">
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mode === "signup" && <span className="text-[11px] text-cream/50">{t.passRule}</span>}
          </label>

          {mode === "signup" && (
            <label className="flex items-start gap-2 text-xs leading-relaxed text-cream/70">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#c9a227]" />
              <span>{t.consent}{" "}
                <Link to="/terms" target="_blank" rel="noreferrer" className="text-gold hover:underline">{t.consentTerms}</Link>{" "}{t.consentAnd}{" "}
                <Link to="/privacy" target="_blank" rel="noreferrer" className="text-gold hover:underline">{t.consentPrivacy}</Link>{" "}{t.consentAnd}{" "}
                <Link to="/refund-policy" target="_blank" rel="noreferrer" className="text-gold hover:underline">{t.consentRefund}</Link>{" "}{t.consentAnd}{" "}
                <Link to="/intellectual-property" target="_blank" rel="noreferrer" className="text-gold hover:underline">{t.ipLink}</Link>
                {t.consentTail}</span>
            </label>
          )}

          {status && (
            <p role={status.kind === "err" ? "alert" : "status"} className={`rounded-md border px-3 py-2 text-xs leading-relaxed ${status.kind === "err" ? "border-red-500/40 bg-red-500/10 text-red-200" : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"}`}>
              {status.text}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-gold py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft transition-colors disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? t.signIn : t.signUp}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="text-gold hover:underline"
          >
            {mode === "signin" ? t.switchToSignUp : t.switchToSignIn}
          </button>
          {mode === "signin" && (
            <button type="button" onClick={handleForgot} className="text-cream/70 hover:text-gold">
              {t.forgot}
            </button>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-cream/60 hover:text-gold">
            ← {t.back}
          </Link>
        </div>
      </div>
    </div>
  );
}
