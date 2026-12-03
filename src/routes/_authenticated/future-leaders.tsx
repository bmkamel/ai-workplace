import { createFileRoute, Outlet } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { flListMyCompanies, flLeaderboard, flAcceptInvite } from "@/lib/fl.functions";
import { useLang } from "@/i18n/LanguageProvider";
import { Crown, Plus, Trophy, Users, DollarSign, Sparkles, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/future-leaders")({
  head: () => ({ meta: [{ title: "BMK Future Leaders" }, { name: "description", content: "Build your own startup, invite friends, and learn business by doing." }] }),
  component: FutureLeadersLayout,
});

function FutureLeadersLayout() {
  return <Outlet />;
}

export function FutureLeadersHubPage() {
  return <HubPage />;
}

type Company = { id: string; name: string; industry: string; logo_url: string | null; brand_color: string | null; cash: number; reputation: number; level: number; xp: number; owner_id: string };

function HubPage() {
  const { lang } = useLang(); const ar = lang === "ar";
  const navigate = useNavigate();
  const list = useServerFn(flListMyCompanies);
  const board = useServerFn(flLeaderboard);
  const accept = useServerFn(flAcceptInvite);
  const [mine, setMine] = useState<{ role: string; company: Company }[]>([]);
  const [top, setTop] = useState<Company[]>([]);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    try {
      const [m, t] = await Promise.all([list({ data: undefined as never }), board({ data: undefined as never })]);
      setMine(m as { role: string; company: Company }[]);
      setTop(t as Company[]);
    } finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);

  async function handleAccept() {
    if (!code.trim()) return;
    try {
      const r = await accept({ data: { code: code.trim().toUpperCase() } });
      toast.success(ar ? "تم الانضمام للشركة!" : "Joined the company!");
      navigate({ to: "/future-leaders/$companyId", params: { companyId: r.companyId } });
    } catch (e) {
      toastAiError(e, lang, () => handleAccept());
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-gold text-xs font-mono mb-3">
            <Sparkles className="h-3.5 w-3.5" /> BMK FUTURE LEADERS
          </div>
          <h1 className="font-display text-3xl md:text-4xl text-cream">
            {ar ? "ابنِ شركتك. اقلب اللعبة." : "Build your company. Change the game."}
          </h1>
          <p className="text-cream/70 mt-2 max-w-2xl">
            {ar
              ? "ليست دورة. ليست لعبة. هذه تجربة بناء شركة حقيقية مع أصدقائك. تتعلم المال، التسويق، القيادة، والعمل الجماعي من خلال التشغيل الفعلي لشركتك الخاصة."
              : "Not a course. Not a game. A real startup simulation you build with your friends. Learn money, marketing, leadership and teamwork by actually running the business."}
          </p>
        </div>
        <Link
          to="/future-leaders/new"
          className="inline-flex items-center gap-2 rounded-lg bg-gold text-bmk-blue font-semibold px-5 py-2.5 hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> {ar ? "أنشئ شركة جديدة" : "Create a new company"}
        </Link>
      </div>

      {/* Join by invite */}
      <div className="rounded-xl border border-gold/30 bg-card/40 p-5 mb-10">
        <div className="flex items-center gap-2 mb-3 text-cream"><Users className="h-4 w-4 text-gold" /> {ar ? "انضم لشركة صديق" : "Join a friend's company"}</div>
        <div className="flex gap-2 max-w-md">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={ar ? "أدخل رمز الدعوة" : "Invite code"} className="flex-1 px-3 py-2 rounded-md bg-bmk-blue/40 border border-gold/30 text-cream text-sm font-mono" />
          <button onClick={handleAccept} className="px-4 py-2 rounded-md bg-gold/20 text-gold border border-gold/30 hover:bg-gold/30 text-sm">{ar ? "انضم" : "Join"}</button>
        </div>
      </div>

      {/* My companies */}
      <h2 className="font-display text-xl text-cream mb-3">{ar ? "شركاتي" : "My companies"}</h2>
      {loading ? <p className="text-cream/50 text-sm">{ar ? "جارٍ التحميل..." : "Loading..."}</p>
        : mine.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gold/30 bg-card/20 p-8 text-center mb-10">
            <Building2 className="h-10 w-10 text-gold/60 mx-auto mb-3" />
            <p className="text-cream/70 text-sm mb-4">{ar ? "لم تُنشئ شركة بعد. ابدأ مغامرتك الأولى." : "You have no companies yet. Start your first adventure."}</p>
            <Link to="/future-leaders/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-gold text-bmk-blue font-semibold text-sm"><Plus className="h-4 w-4" /> {ar ? "أنشئ شركة" : "Create company"}</Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
            {mine.map(({ role, company: c }) => (
              <Link key={c.id} to="/future-leaders/$companyId" params={{ companyId: c.id }} className="rounded-xl border border-gold/30 bg-card/50 hover:bg-card/70 p-5 transition">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-12 w-12 rounded-lg flex items-center justify-center font-display text-lg text-bmk-blue" style={{ background: c.brand_color ?? "#D4AF37" }}>{c.name[0]?.toUpperCase()}</div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/30">{role}</span>
                </div>
                <h3 className="font-display text-cream">{c.name}</h3>
                <p className="text-cream/60 text-xs mb-3">{c.industry}</p>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded bg-gold/10 px-2 py-1.5"><div className="text-gold">${Math.round(c.cash).toLocaleString()}</div><div className="text-cream/50">{ar ? "نقد" : "Cash"}</div></div>
                  <div className="rounded bg-gold/10 px-2 py-1.5"><div className="text-gold">{c.reputation}</div><div className="text-cream/50">{ar ? "السمعة" : "Rep"}</div></div>
                  <div className="rounded bg-gold/10 px-2 py-1.5"><div className="text-gold">Lv {c.level}</div><div className="text-cream/50">XP {c.xp}</div></div>
                </div>
              </Link>
            ))}
          </div>
        )}

      {/* Leaderboard */}
      <h2 className="font-display text-xl text-cream mb-3 flex items-center gap-2"><Trophy className="h-5 w-5 text-gold" /> {ar ? "لوحة المتصدّرين" : "Global leaderboard"}</h2>
      <div className="rounded-xl border border-gold/30 bg-card/40 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-bmk-blue/40 text-cream/70 text-xs">
            <tr>
              <th className="text-start px-4 py-2 w-12">#</th>
              <th className="text-start px-4 py-2">{ar ? "الشركة" : "Company"}</th>
              <th className="text-start px-4 py-2">{ar ? "الصناعة" : "Industry"}</th>
              <th className="text-end px-4 py-2">XP</th>
              <th className="text-end px-4 py-2 hidden sm:table-cell">{ar ? "النقد" : "Cash"}</th>
              <th className="text-end px-4 py-2 hidden sm:table-cell">{ar ? "السمعة" : "Rep"}</th>
            </tr>
          </thead>
          <tbody>
            {top.map((c, i) => (
              <tr key={c.id} className="border-t border-gold/10">
                <td className="px-4 py-2 text-cream/60">{i + 1}</td>
                <td className="px-4 py-2 text-cream flex items-center gap-2">
                  <span className="inline-block h-6 w-6 rounded" style={{ background: c.brand_color ?? "#D4AF37" }} />
                  {c.name}
                </td>
                <td className="px-4 py-2 text-cream/70">{c.industry}</td>
                <td className="px-4 py-2 text-end text-gold">{c.xp}</td>
                <td className="px-4 py-2 text-end text-cream/70 hidden sm:table-cell"><DollarSign className="inline h-3 w-3" />{Math.round(c.cash).toLocaleString()}</td>
                <td className="px-4 py-2 text-end text-cream/70 hidden sm:table-cell">{c.reputation}</td>
              </tr>
            ))}
            {top.length === 0 && <tr><td colSpan={6} className="px-4 py-6 text-center text-cream/50">{ar ? "لا توجد شركات بعد." : "No companies yet."}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
