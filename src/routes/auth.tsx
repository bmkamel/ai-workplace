import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Mail, Lock, User as UserIcon, Loader2, Briefcase, Trophy, Eye, EyeOff, MailCheck } from "lucide-react";
import { checkPassword, describeAuthError, PASSWORD_MIN } from "@/lib/signup-rules";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useLang } from "@/i18n/LanguageProvider";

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
  pwRules: "كلمة المرور:",
  pwLen: `${PASSWORD_MIN} أحرف على الأقل`,
  pwLetter: "حرف واحد على الأقل",
  pwDigit: "رقم واحد على الأقل",
  showPw: "إظهار كلمة المرور",
  hidePw: "إخفاء كلمة المرور",
  consentA: "أوافق على إنشاء حساب تدريبي مجاني وعلى ",
  consentLink: "شروط الملكية الفكرية",
  consentB: ". الشروط وسياسة الخصوصية النهائية قيد الاعتماد وستُنشر قبل أي اشتراك مدفوع.",
  needConsent: "يلزم تأكيد الموافقة لإنشاء الحساب.",
  needName: "اكتب اسمك الكامل (حرفان على الأقل).",
  needEmail: "اكتب بريدًا إلكترونيًا صحيحًا.",
  needPw: "كلمة المرور لا تستوفي الشروط الموضحة.",
  needPwSignIn: "اكتب كلمة المرور.",
  verifyTitle: "تحقق من بريدك لتفعيل حسابك",
  verifyBody: "أنشأنا حسابك. افتح الرسالة المرسلة إلى العنوان أدناه واضغط رابط التفعيل، ثم سجّل الدخول. إن لم تجدها فابحث في مجلد الرسائل غير المرغوبة.",
  verifyGoSignIn: "فعّلت حسابي — تسجيل الدخول",
  oauthNote: "بالمتابعة عبر Google أو Apple تُنشئ حسابًا تدريبيًا مجانيًا بالشروط نفسها.",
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
  pwRules: "Password:",
  pwLen: `At least ${PASSWORD_MIN} characters`,
  pwLetter: "At least one letter",
  pwDigit: "At least one number",
  showPw: "Show password",
  hidePw: "Hide password",
  consentA: "I agree to create a free training account and to the ",
  consentLink: "Intellectual Property terms",
  consentB: ". Final Terms and Privacy Policy are pending approval and will be published before any paid subscription.",
  needConsent: "Please confirm your agreement to create the account.",
  needName: "Enter your full name (at least 2 characters).",
  needEmail: "Enter a valid email address.",
  needPw: "The password does not meet the rules shown.",
  needPwSignIn: "Enter your password.",
  verifyTitle: "Check your email to verify your account",
  verifyBody: "Your account was created. Open the message sent to the address below and click the verification link, then sign in. If you can't find it, check your spam folder.",
  verifyGoSignIn: "I've verified — sign in",
  oauthNote: "Continuing with Google or Apple creates a free training account under the same terms.",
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
  const [showPw, setShowPw] = useState(false);
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formInfo, setFormInfo] = useState<string | null>(null);
  const [verifyEmail, setVerifyEmail] = useState<string | null>(null);
  const isAr = lang === "ar";
  const pw = checkPassword(password);

  const redirectTo = search.redirect;

  // Keep the form in step with the link that opened it (e.g. a "Start free" button).
  useEffect(() => {
    if (search.mode) setMode(search.mode);
  }, [search.mode]);

  // If already signed in, bounce to redirect target or dashboard.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: redirectTo ?? "/dashboard", replace: true });
    });
  }, [navigate, redirectTo]);

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormInfo(null);
    const emailP = emailSchema.safeParse(email);
    if (!emailP.success) return setFormError(t.needEmail);
    const emailV = emailP.data;
    if (mode === "signup") {
      const nameP = nameSchema.safeParse(fullName);
      if (!nameP.success) return setFormError(t.needName);
      if (!pw.ok) return setFormError(t.needPw);
      if (!consent) return setFormError(t.needConsent);
      setBusy(true);
      try {
        const { data: created, error } = await supabase.auth.signUp({
          email: emailV,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: nameP.data, track },
          },
        });
        if (error) throw error;
        try { localStorage.setItem("bmk_track", track); } catch {}
        if (created.session) {
          toast.success(t.signInOk);
          router.invalidate();
          if (redirectTo) {
            navigate({ to: redirectTo, replace: true });
          } else if (track === "teens") {
            navigate({ to: "/future-leaders", replace: true });
          } else {
            navigate({ to: "/cv-builder", search: { welcome: "1" }, replace: true });
          }
          return;
        }
        // An existing address comes back with no identities and no new email is sent.
        if (created.user && (created.user.identities?.length ?? 0) === 0) {
          const f = describeAuthError({ code: "user_already_exists" });
          setFormError(isAr ? f.ar : f.en);
          return;
        }
        // Email verification required: keep a persistent state in the form.
        setVerifyEmail(emailV);
        setPassword("");
      } catch (err) {
        const f = describeAuthError(err as { message?: string; status?: number; code?: string });
        setFormError(isAr ? f.ar : f.en);
      } finally {
        setBusy(false);
      }
      return;
    }
    if (password.length < 1) return setFormError(t.needPwSignIn);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: emailV, password });
      if (error) throw error;
      toast.success(t.signInOk);
      router.invalidate();
      navigate({ to: redirectTo ?? "/dashboard", replace: true });
    } catch (err) {
      const f = describeAuthError(err as { message?: string; status?: number; code?: string });
      setFormError(isAr ? f.ar : f.en);
    } finally {
      setBusy(false);
    }
  }

  async function handleOAuth(provider: "google" | "apple") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        const f = describeAuthError({ message: result.error.message ?? "OAuth failed" });
        setFormError(isAr ? f.ar : f.en);
        return;
      }
      if (result.redirected) return;
      router.invalidate();
      navigate({ to: "/dashboard", replace: true });
    } finally {
      setBusy(false);
    }
  }

  async function handleForgot() {
    setFormError(null);
    setFormInfo(null);
    const emailP = emailSchema.safeParse(email);
    if (!emailP.success) return setFormError(t.enterEmailFirst);
    const { error } = await supabase.auth.resetPasswordForEmail(emailP.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      const f = describeAuthError(error);
      setFormError(isAr ? f.ar : f.en);
      return;
    }
    setFormInfo(t.resetSent);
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

        {verifyEmail ? (
          <div role="status" aria-live="polite" data-testid="signup-verify-state" className="rounded-lg border border-gold/50 bg-gold/10 p-5 text-center">
            <MailCheck className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold text-cream">{t.verifyTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-cream/80">{t.verifyBody}</p>
            <p className="mt-3 break-all text-sm font-semibold text-gold" dir="ltr">{verifyEmail}</p>
            <button
              type="button"
              onClick={() => { setVerifyEmail(null); setMode("signin"); setFormError(null); }}
              className="mt-5 inline-flex items-center justify-center rounded-md bg-gold px-5 py-2.5 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
            >
              {t.verifyGoSignIn}
            </button>
          </div>
        ) : (<>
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
            className="w-full rounded-md border border-border/60 bg-white text-navy-deep py-2.5 text-sm font-semibold hover:bg-cream transition-colors disabled:opacity-60"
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

        {mode === "signup" && <p className="mt-2 text-[11px] leading-relaxed text-cream/60">{t.oauthNote}</p>}

        <div className="my-5 flex items-center gap-3 text-xs text-cream/50">
          <div className="h-px flex-1 bg-border/40" />
          {t.or}
          <div className="h-px flex-1 bg-border/40" />
        </div>

        <form onSubmit={handleEmail} noValidate className="grid gap-3">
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
                type={showPw ? "text" : "password"}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                maxLength={128}
                aria-describedby={mode === "signup" ? "pw-rules" : undefined}
                className="w-full rounded-md bg-background/60 border border-border/60 ps-9 pe-11 py-2 text-sm text-cream outline-none focus:border-gold"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? t.hidePw : t.showPw}
                aria-pressed={showPw}
                title={showPw ? t.hidePw : t.showPw}
                className="absolute end-1 top-1/2 -translate-y-1/2 grid h-8 w-9 place-items-center rounded text-cream/60 hover:text-gold"
              >
                {showPw ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </label>
          {mode === "signup" && (
            <div id="pw-rules" className="text-xs text-cream/70">
              <span>{t.pwRules}</span>
              <ul className="mt-1 grid gap-0.5">
                {([[pw.length, t.pwLen], [pw.letter, t.pwLetter], [pw.digit, t.pwDigit]] as const).map(([ok, label]) => (
                  <li key={label} className={ok ? "text-emerald-300" : "text-cream/70"}>
                    <span aria-hidden="true">{ok ? "✓" : "•"}</span> {label}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {mode === "signup" && (
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-cream/80">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--gold)]"
              />
              <span>
                {t.consentA}
                <Link to="/intellectual-property" target="_blank" className="text-gold underline">{t.consentLink}</Link>
                {t.consentB}
              </span>
            </label>
          )}
          {formError && (
            <p role="alert" data-testid="auth-form-error" className="rounded-md border border-red-400/50 bg-red-500/10 px-3 py-2 text-sm text-red-200">{formError}</p>
          )}
          {formInfo && (
            <p role="status" className="rounded-md border border-gold/40 bg-gold/10 px-3 py-2 text-sm text-cream">{formInfo}</p>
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
            onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setFormError(null); setFormInfo(null); }}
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

        </>)}

        <div className="mt-6 text-center">
          <Link to="/" className="text-xs text-cream/60 hover:text-gold">
            ← {t.back}
          </Link>
        </div>
      </div>
    </div>
  );
}
