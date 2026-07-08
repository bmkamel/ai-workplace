import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ShieldAlert, Trash2 } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/security")({
  component: SecurityPage,
});

type Factor = { id: string; friendly_name?: string | null; factor_type: string; status: string };

const COPY = {
  ar: {
    title: "الأمان", subtitle: "إدارة المصادقة الثنائية (TOTP) لحسابك.",
    mfaStatus: "حالة المصادقة الثنائية",
    someActive: (n: number) => `${n} عامل مفعّل`,
    none: "لا توجد عوامل مفعّلة",
    activated: "تم تفعيل المصادقة الثنائية",
    removed: "تم إلغاء العامل",
    enroll: "تفعيل تطبيق المصادقة",
    enrollHint: "استخدم Google Authenticator أو Authy أو 1Password.",
    start: "بدء التفعيل", manualKey: "المفتاح اليدوي:", verify: "تحقق",
  },
  en: {
    title: "Security", subtitle: "Manage two-factor authentication (TOTP) for your account.",
    mfaStatus: "MFA Status",
    someActive: (n: number) => `${n} factor(s) active`,
    none: "No active factors",
    activated: "Two-factor authentication enabled",
    removed: "Factor removed",
    enroll: "Enroll Authenticator App",
    enrollHint: "Use Google Authenticator, Authy, or 1Password.",
    start: "Start enrollment", manualKey: "Manual key:", verify: "Verify",
  },
};

function SecurityPage() {
  const { lang, dir } = useLang();
  const c = COPY[lang];
  const [factors, setFactors] = useState<Factor[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);

  const refresh = async () => {
    setLoading(true);
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) toast.error(error.message);
    else setFactors([...(data?.totp ?? []), ...(data?.phone ?? [])] as Factor[]);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const startEnroll = async () => {
    setEnrolling(true);
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `BMK-${Date.now()}` });
    setEnrolling(false);
    if (error) return toast.error(error.message);
    setQr(data.totp.qr_code);
    setSecret(data.totp.secret);
    setFactorId(data.id);
  };

  const verifyEnroll = async () => {
    if (!factorId || !code) return;
    setVerifying(true);
    const ch = await supabase.auth.mfa.challenge({ factorId });
    if (ch.error) { setVerifying(false); return toast.error(ch.error.message); }
    const v = await supabase.auth.mfa.verify({ factorId, challengeId: ch.data.id, code });
    setVerifying(false);
    if (v.error) return toast.error(v.error.message);
    toast.success(c.activated);
    setQr(null); setSecret(null); setFactorId(null); setCode("");
    refresh();
  };

  const unenroll = async (id: string) => {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    if (error) return toast.error(error.message);
    toast.success(c.removed);
    refresh();
  };

  const verified = factors.filter((f) => f.status === "verified");

  return (
    <div className="container mx-auto max-w-3xl space-y-6 p-6" dir={dir}>
      <header>
        <h1 className="text-3xl font-bold text-cream">{c.title}</h1>
        <p className="mt-1 text-sm text-cream/70">{c.subtitle}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {verified.length ? <ShieldCheck className="h-5 w-5 text-emerald-500" /> : <ShieldAlert className="h-5 w-5 text-amber-500" />}
            {c.mfaStatus}
          </CardTitle>
          <CardDescription>
            {verified.length ? c.someActive(verified.length) : c.none}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && <Loader2 className="h-5 w-5 animate-spin" />}
          {factors.map((f) => (
            <div key={f.id} className="flex items-center justify-between rounded border border-border p-3">
              <div>
                <div className="font-medium text-cream">{f.friendly_name || f.factor_type}</div>
                <div className="text-xs text-cream/60">{f.factor_type} · {f.status}</div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => unenroll(f.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{c.enroll}</CardTitle>
          <CardDescription>{c.enrollHint}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!qr ? (
            <Button onClick={startEnroll} disabled={enrolling}>
              {enrolling && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} {c.start}
            </Button>
          ) : (
            <>
              <div className="rounded bg-white p-4 inline-block">
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(qr)}`}
                  alt="TOTP QR code"
                  className="h-48 w-48"
                />
              </div>
              {secret && (
                <div className="text-xs text-cream/70">
                  {c.manualKey} <code className="rounded bg-muted px-1 py-0.5">{secret}</code>
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  placeholder="123456"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                />
                <Button onClick={verifyEnroll} disabled={verifying || code.length !== 6}>
                  {verifying && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} {c.verify}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
