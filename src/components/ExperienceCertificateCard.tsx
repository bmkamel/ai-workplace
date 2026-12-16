import { Link } from "@tanstack/react-router";
import { Award, ShieldCheck } from "lucide-react";
import type { ExperienceCertificate } from "@/lib/experience-certificate";

/** Experience certificate with competency transcript, built only from recorded activity. */
export function ExperienceCertificateCard({ cert, ar }: { cert: ExperienceCertificate; ar: boolean }) {
  return (
    <section data-testid="experience-certificate" className="rounded-2xl border border-gold/50 bg-gradient-to-br from-navy-deep via-card/40 to-background p-6 print:border-amber-700" dir={ar ? "rtl" : "ltr"}>
      <div className="flex items-center gap-2 text-gold">
        <Award className="h-5 w-5" aria-hidden="true" />
        <h2 className="font-display text-xl text-cream">{ar ? "شهادة الخبرة وسجل الكفاءات" : "Experience certificate and competency transcript"}</h2>
      </div>
      <p className="mt-3 font-display text-2xl font-bold text-gold break-words">{cert.holder}</p>
      <p className="mt-2 text-sm leading-relaxed text-cream/80">{ar ? cert.statement.ar : cert.statement.en}</p>

      {cert.competencies.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-cream">{ar ? "الكفاءات المختبَرة (مرتبة)" : "Tested competencies (ranked)"}</h3>
          <ol className="mt-2 grid gap-2 sm:grid-cols-2">
            {cert.competencies.slice(0, 10).map((c) => (
              <li key={`${c.rank}-${c.name.en}`} className="flex items-center justify-between gap-3 rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm">
                <span className="min-w-0 break-words text-cream"><span className="text-gold me-2">{c.rank}.</span>{ar ? c.name.ar : c.name.en}</span>
                <span className="shrink-0 text-xs text-gold">{c.level}/5 · {ar ? c.levelLabel.ar : c.levelLabel.en}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {cert.evidence.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-cream">{ar ? "أدلة العمل" : "Work evidence"}</h3>
          <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {cert.evidence.map((e) => (
              <div key={e.key} className="rounded-lg border border-border/40 bg-card/40 px-3 py-2">
                <dt className="text-xs text-cream/60">{ar ? e.label.ar : e.label.en}</dt>
                <dd className="font-display text-lg text-gold">{e.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {cert.verification.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-semibold text-cream">{ar ? "روابط التحقق" : "Verification links"}</h3>
          <ul className="mt-2 grid gap-1 text-sm">
            {cert.verification.map((v) => (
              <li key={v.reference}>
                <Link to="/verify/$ref" params={{ ref: v.reference }} className="text-gold underline break-all">
                  {ar ? v.title.ar : v.title.en} — <span className="font-mono">{v.reference}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 border-t border-gold/30 pt-4 text-xs leading-relaxed text-cream/70">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
        <span>{ar ? cert.disclaimer.ar : cert.disclaimer.en}</span>
      </p>
    </section>
  );
}
