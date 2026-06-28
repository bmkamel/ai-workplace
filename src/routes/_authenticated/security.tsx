import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ShieldAlert, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/security")({
  component: SecurityPage,
});

type Factor = { id: string; friendly_name?: string | null; factor_type: string; status: string };

function SecurityPage() {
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
    toast.success("تم تفعيل المصادقة الثنائية");
    setQr(null); setSecret(null); setFactorId(null); setCode("");
    refresh();
  };

  const unenroll = async (id: string) => {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    if (error) return toast.error(error.message);
    toast.success("تم إلغاء العامل");
    refresh();
  };

  const verified = factors.filter((f) => f.status === "verified");

  return (
    <div className="container mx-auto max-w-3xl space-y-6 p-6">
      <header>
        <h1 className="text-3xl font-bold text-cream">Security / الأمان</h1>
        <p className="mt-1 text-sm text-cream/70">إدارة المصادقة الثنائية (TOTP) لحسابك.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {verified.length ? <ShieldCheck className="h-5 w-5 text-emerald-500" /> : <ShieldAlert className="h-5 w-5 text-amber-500" />}
            MFA Status
          </CardTitle>
          <CardDescription>
            {verified.length ? `${verified.length} عامل مفعّل` : "لا توجد عوامل مفعّلة"}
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
          <CardTitle>Enroll TOTP / تفعيل تطبيق المصادقة</CardTitle>
          <CardDescription>استخدم Google Authenticator أو Authy أو 1Password.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!qr ? (
            <Button onClick={startEnroll} disabled={enrolling}>
              {enrolling && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} بدء التفعيل
            </Button>
          ) : (
            <>
              <div className="rounded bg-white p-4" dangerouslySetInnerHTML={{ __html: qr }} />
              {secret && (
                <div className="text-xs text-cream/70">
                  Manual key: <code className="rounded bg-muted px-1 py-0.5">{secret}</code>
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
                  {verifying && <Loader2 className="ml-2 h-4 w-4 animate-spin" />} تحقق
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
