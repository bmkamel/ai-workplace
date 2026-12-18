import { createFileRoute, Link } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { getMonthlyLeaderboard } from "@/lib/growth-public.functions";

const T = "Monthly Accounting Challenge — Leaderboard | BMK";
const D = "Monthly leaderboard. The points system is being redesigned and is currently paused, so points are not being awarded yet; the leaderboard will populate once it launches.";

export const Route = createFileRoute("/challenge")({
  loader: () => getMonthlyLeaderboard().catch(() => []),
  head: () => ({
    meta: [
      { title: T },
      { name: "description", content: D },
      { property: "og:title", content: T },
      { property: "og:description", content: D },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => <div className="p-12 text-center text-cream/70">تعذر تحميل لوحة الصدارة. / Could not load leaderboard.</div>,
  notFoundComponent: () => <div className="p-12 text-center text-cream/70">Not found.</div>,
  component: ChallengePage,
});

function ChallengePage() {
  const rows = Route.useLoaderData();
  const { lang } = useLang();
  const ar = lang === "ar";
  const month = new Date().toLocaleDateString(ar ? "ar" : "en", { month: "long", year: "numeric" });
  return (
    <div className="mx-auto max-w-3xl px-4 py-12" dir={ar ? "rtl" : "ltr"}>
      <p className="text-xs uppercase tracking-widest text-gold">{ar ? "التحدي الشهري" : "Monthly challenge"} · {month}</p>
      <h1 className="font-display text-3xl text-cream mt-2">{ar ? "لوحة المتصدرين" : "Leaderboard"}</h1>
      <p className="mt-3 text-cream/70">
        {ar
          ? "نظام النقاط قيد إعادة التصميم ومتوقف حالياً، فلا تُمنح نقاط بعد. عند إطلاقه ستُجمع النقاط من المحاكيات ويوم العمل الافتراضي والتدريبات ويُبرز أفضل 3 متدربين شهرياً."
          : "The points system is being redesigned and is currently paused, so no points are awarded yet. Once it launches, points will be earned in simulators, virtual workdays and drills, with the top 3 learners featured monthly."}
      </p>
      <ol className="mt-8 space-y-2">
        {rows.length === 0 && <p className="text-cream/60 text-sm">{ar ? "لا نقاط بعد — نظام النقاط متوقف حالياً قيد إعادة التصميم، وستظهر اللوحة عند إطلاقه." : "No points yet — the points system is paused while being redesigned; the leaderboard will populate at launch."}</p>}
        {rows.map((r) => (
          <li key={r.rank} className={`flex items-center justify-between rounded-lg border p-3 ${r.rank <= 3 ? "border-gold/50 bg-gold/5" : "border-gold/15"}`}>
            <span className="text-cream">
              <span className="text-gold me-3">#{r.rank}</span>
              {r.profileId ? (
                <Link to="/u/$id" params={{ id: r.profileId }} className="hover:text-gold">{r.name}</Link>
              ) : (ar ? "متدرب" : "Learner")}
            </span>
            <span className="text-gold">{r.points.toLocaleString()}</span>
          </li>
        ))}
      </ol>
      <div className="mt-8 text-center">
        <Link to="/assessment" className="rounded-md bg-gold px-5 py-2 text-sm text-background">{ar ? "انضم للتحدي" : "Join the challenge"}</Link>
      </div>
    </div>
  );
}
