import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { getPublicProfile } from "@/lib/growth-public.functions";

export const Route = createFileRoute("/u/$id")({
  loader: async ({ params }) => {
    const p = await getPublicProfile({ data: { id: params.id } }).catch(() => null);
    if (!p) throw notFound();
    return p;
  },
  head: ({ loaderData }) => {
    const name = loaderData?.full_name ?? "BMK Learner";
    const t = `${name} — Verified accounting experience | BMK`;
    const d = `${name} has ${loaderData?.certificates.length ?? 0} verified certificates from hands-on ERP and accounting simulations on careersimulation.org.`;
    return {
      meta: [
        { title: t },
        { name: "description", content: d },
        { property: "og:title", content: t },
        { property: "og:description", content: d },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl p-12 text-center text-cream/70">هذا الملف خاص أو غير موجود. / This profile is private or does not exist.</div>
  ),
  errorComponent: () => <div className="mx-auto max-w-xl p-12 text-center text-cream/70">Could not load profile.</div>,
  component: PublicProfilePage,
});

function PublicProfilePage() {
  const p = Route.useLoaderData();
  const { lang } = useLang();
  const ar = lang === "ar";
  const url = `https://careersimulation.org/u/${p.id}`;
  return (
    <div className="mx-auto max-w-3xl px-4 py-12" dir={ar ? "rtl" : "ltr"}>
      <div className="rounded-2xl border border-gold/25 bg-card/40 p-6">
        <p className="text-xs uppercase tracking-widest text-gold">{ar ? "ملف مهني موثّق" : "Verified professional profile"}</p>
        <h1 className="font-display text-3xl text-cream mt-2">{p.full_name}</h1>
        {p.professional_title && <p className="text-cream/80 mt-1">{p.professional_title}</p>}
        {p.country && <p className="text-cream/50 text-sm">{p.country}</p>}
        {p.bio && <p className="mt-4 text-cream/70 leading-relaxed">{p.bio}</p>}
        <div className="mt-4 inline-flex rounded-lg border border-gold/30 px-3 py-1.5 text-gold text-sm">
          {ar ? "نقاط الخبرة" : "Experience points"}: {p.points.toLocaleString()}
        </div>
        <div className="mt-4">
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
            target="_blank" rel="noopener noreferrer"
            className="rounded-md bg-gold px-4 py-2 text-sm text-background"
          >
            {ar ? "مشاركة على LinkedIn" : "Share on LinkedIn"}
          </a>
        </div>
      </div>

      <h2 className="font-display text-xl text-cream mt-8 mb-3">{ar ? "الشهادات" : "Certificates"}</h2>
      {p.certificates.length === 0 ? (
        <p className="text-cream/60 text-sm">{ar ? "لا توجد شهادات بعد." : "No certificates yet."}</p>
      ) : (
        <ul className="space-y-2">
          {p.certificates.map((c) => (
            <li key={c.reference_no} className="flex items-center justify-between rounded-lg border border-gold/15 p-3">
              <span className="text-cream">{ar ? c.title_ar : c.title_en}</span>
              <Link to="/verify/$ref" params={{ ref: c.reference_no }} className="text-xs text-gold">
                {ar ? "تحقق" : "Verify"} · {c.reference_no}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10 text-center">
        <Link to="/assessment" className="text-gold text-sm">{ar ? "ابنِ ملفك المهني مجانًا ←" : "Build your own verified profile →"}</Link>
      </div>
    </div>
  );
}
