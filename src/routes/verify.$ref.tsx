import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert, Printer } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { verifyCertificateByRef } from "@/lib/certificates.functions";
import { useLang } from "@/i18n/LanguageProvider";
import bmkLogo from "@/assets/bmk-logo.png";
import { certificateHolderName, publicCertificateSummary } from "@/lib/certificate-name";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/verify/$ref")({
  head: () => ({
    meta: [
      { title: "Verify Certificate — BMK | التحقق من الشهادة" },
      { name: "description", content: "Verify the authenticity of a BMK career simulation certificate by its reference number. / تحقق من صحة شهادة BMK برقمها المرجعي." },
      { property: "og:title", content: "Verify a BMK Certificate" },
      { property: "og:description", content: "Check that a BMK certificate is genuine using its reference number." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VerifyPage,
});

type Cert = { reference_no: string; kind: string; title_en: string; title_ar: string; recipient_name: string; issued_at: string };

function VerifyPage() {
  const { ref } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const verify = useServerFn(verifyCertificateByRef);
  const [cert, setCert] = useState<Cert | null | undefined>(undefined);

  useEffect(() => {
    (async () => {
      try {
        const data = await verify({ data: { ref } });
        setCert((data as Cert | null) ?? null);
      } catch {
        setCert(null);
      }
      if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("print") === "1") {
        setTimeout(() => window.print(), 600);
      }
    })();
  }, [ref]);

  if (cert === undefined) return (
    <div className="min-h-screen p-4 lg:p-10" aria-busy="true">
      <span role="status" className="sr-only">{ar ? "جارٍ التحقق من الشهادة" : "Verifying certificate"}</span>
      <div className="mx-auto max-w-3xl rounded-2xl border-4 border-gold/30 p-10 lg:p-14">
        <Skeleton className="mx-auto h-20 w-20 rounded-full" />
        <Skeleton className="mx-auto mt-6 h-8 w-64 max-w-full" />
        <Skeleton className="mx-auto mt-6 h-7 w-48 max-w-full" />
        <Skeleton className="mx-auto mt-6 h-6 w-80 max-w-full" />
        <Skeleton className="mx-auto mt-8 h-12 w-72 max-w-full" />
      </div>
    </div>
  );

  if (cert === null) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="text-center max-w-md">
          <ShieldAlert className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-cream mb-2">{ar ? "شهادة غير صالحة" : "Invalid certificate"}</h1>
          <p className="text-cream/70 text-sm">{ar ? "رقم التحقق غير موجود في سجلاتنا" : "Reference number not found in our records"}</p>
          <p className="font-mono text-gold mt-3">{ref}</p>
        </div>
      </div>
    );
  }

  const issued = new Date(cert.issued_at).toLocaleDateString(ar ? "ar" : "en", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="min-h-screen p-4 lg:p-10 print:p-0 print:bg-white">
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex items-center justify-between gap-3 print:hidden">
          <a href="/" className="text-sm text-cream/60 hover:text-gold">← BMK</a>
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"><Printer className="h-4 w-4" /> {ar ? "طباعة / حفظ PDF" : "Print / Save PDF"}</button>
        </div>

        <article className="relative rounded-2xl border-4 border-gold/50 bg-gradient-to-br from-navy-deep via-navy to-navy-deep p-10 lg:p-14 text-center overflow-hidden print:bg-white print:text-black print:border-amber-700">
          <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, var(--gold) 1px, transparent 1px), radial-gradient(circle at 80% 80%, var(--gold) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

          <img src={bmkLogo} alt="BMK" className="h-20 w-20 mx-auto rounded-full mb-4 relative" />
          <p className="text-gold uppercase tracking-[0.3em] text-xs mb-2 relative print:text-amber-700">BMK Career Simulation</p>
          <h1 className="font-display text-3xl lg:text-4xl font-bold text-cream mb-6 relative print:text-black">
            {ar ? "شهادة خبرة" : "Certificate of Experience"}
          </h1>

          <p className="text-cream/80 text-sm mb-1 relative print:text-gray-700">{ar ? "تُمنح هذه الشهادة إلى" : "This is awarded to"}</p>
          <p className="font-display text-2xl lg:text-3xl font-bold text-gold mb-6 relative print:text-amber-800">{certificateHolderName(cert.recipient_name)}</p>

          <p className="text-cream/80 text-sm mb-1 relative print:text-gray-700">{ar ? "تقديراً لإتمام" : "in recognition of completing"}</p>
          <p className="font-display text-xl lg:text-2xl font-semibold text-cream mb-8 relative print:text-black">{ar ? cert.title_ar : cert.title_en}</p>

          <div className="grid grid-cols-2 gap-6 max-w-md mx-auto text-start text-sm relative">
            <div>
              <p className="text-cream/60 uppercase text-[10px] tracking-wider print:text-gray-500">{ar ? "تاريخ الإصدار" : "Issued"}</p>
              <p className="text-cream font-semibold print:text-black">{issued}</p>
            </div>
            <div>
              <p className="text-cream/60 uppercase text-[10px] tracking-wider print:text-gray-500">{ar ? "رقم التحقق" : "Reference"}</p>
              <p className="text-gold font-mono font-semibold print:text-amber-800">{cert.reference_no}</p>
            </div>
          </div>

          <p data-testid="certificate-safe-summary" className="mx-auto mt-8 max-w-xl text-xs leading-relaxed text-cream/75 relative print:text-gray-700">
            {ar ? publicCertificateSummary(cert.kind).ar : publicCertificateSummary(cert.kind).en}
          </p>

          <div className="mt-10 pt-6 border-t border-gold/30 relative print:border-amber-700">
            <p className="inline-flex items-center gap-2 text-cream/70 text-xs print:text-gray-600"><ShieldCheck className="h-4 w-4 text-gold print:text-amber-700" /> {ar ? "هذه الشهادة قابلة للتحقق علناً على" : "Publicly verifiable at"} <span className="font-mono text-gold print:text-amber-800">/verify/{cert.reference_no}</span></p>
          </div>
        </article>
      </div>
    </div>
  );
}
