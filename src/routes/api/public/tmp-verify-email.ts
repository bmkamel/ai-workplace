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
        const res = await fetch("https://connector-gateway.lovable.dev/api/v1/verify_credentials", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "X-Connection-Api-Key": resendKey,
          },
        });
        const body = await res.text();
        return Response.json({ status: res.status, body: body.slice(0, 500) });
      },
    },
  },
});
