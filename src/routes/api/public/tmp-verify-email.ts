import { createFileRoute } from "@tanstack/react-router";

// TEMPORARY diagnostic route — deleted after credential verification.
export const Route = createFileRoute("/api/public/tmp-verify-email")({
  server: {
    handlers: {
      GET: async () => {
        const resendKey = process.env["RESEND_API_KEY"];
        const lovableKey = process.env["LOVABLE_API_KEY"];
        if (!resendKey || !lovableKey) {
          return Response.json({ ok: false, error: "missing_secrets", resend: !!resendKey, lovable: !!lovableKey });
        }
        const headers = {
          "Content-Type": "application/json",
          Authorization: `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": resendKey,
        };
        const verify = await fetch("https://connector-gateway.lovable.dev/api/v1/verify_credentials", {
          method: "POST",
          headers,
        });
        const verifyBody = await verify.text();
        const send = await fetch("https://connector-gateway.lovable.dev/resend/emails", {
          method: "POST",
          headers,
          body: JSON.stringify({
            from: "CareerSimulation <onboarding@resend.dev>",
            to: ["beshabasha@gmail.com"],
            subject: "اختبار إرسال — CareerSimulation",
            html: "<p>رسالة اختبار للتأكد من نجاح إرسال البريد عبر Resend من منصة CareerSimulation.</p>",
          }),
        });
        const sendBody = await send.text();
        return Response.json({
          verify: { status: verify.status, body: verifyBody.slice(0, 300) },
          send: { status: send.status, body: sendBody.slice(0, 500) },
        });
      },
    },
  },
});
