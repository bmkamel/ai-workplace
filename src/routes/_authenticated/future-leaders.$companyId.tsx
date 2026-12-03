import { createFileRoute, Link } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  flGetCompany, flAddProduct, flRecordSale, flRecordPurchase, flRunMarketing,
  flSendMessage, flMentorAsk, flCreateInvite, flRemoveMember,
} from "@/lib/fl.functions";
import { useLang } from "@/i18n/LanguageProvider";
import {
  ArrowLeft, ArrowRight, DollarSign, Package, Users, MessageCircle, Trophy,
  Bot, TrendingUp, Plus, Megaphone, ShoppingCart, ShoppingBag, Loader2, Copy, X, Sparkles,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/future-leaders/$companyId")({
  head: () => ({ meta: [{ title: "Company HQ — BMK Future Leaders" }] }),
  component: CompanyPage,
});

type Company = { id: string; name: string; industry: string; brand_color: string | null; logo_url: string | null; mission: string | null; cash: number; reputation: number; level: number; xp: number; owner_id: string };
type Product = { id: string; name: string; cost: number; price: number; stock: number };
type Mission = { id: string; mission_key: string; title_en: string; title_ar: string; description_en: string | null; description_ar: string | null; xp_reward: number; cash_reward: number; status: string };
type Txn = { id: string; txn_type: string; cash_delta: number; reputation_delta: number; note: string | null; occurred_at: string };
type Msg = { id: string; user_id: string; body: string; created_at: string };
type Member = { user_id: string; role: string; joined_at: string; profile: { full_name: string | null; avatar_url: string | null } | null };

type Tab = "ops" | "team" | "missions" | "chat" | "mentor";

function CompanyPage() {
  const { companyId } = Route.useParams();
  const { lang } = useLang(); const ar = lang === "ar"; const Arrow = ar ? ArrowLeft : ArrowRight;

  const get = useServerFn(flGetCompany);
  const [tab, setTab] = useState<Tab>("ops");
  const [data, setData] = useState<{ company: Company; isOwner: boolean; members: Member[]; products: Product[]; missions: Mission[]; transactions: Txn[]; messages: Msg[] } | null>(null);

  async function refresh() {
    try {
      const r = await get({ data: { companyId } });
      setData(r as never);
    } catch (e) { toastAiError(e, lang, () => refresh()); }
  }
  useEffect(() => { void refresh(); }, [companyId]);

  // realtime new messages
  useEffect(() => {
    const ch = supabase
      .channel(`fl-msgs-${companyId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "fl_messages", filter: `company_id=eq.${companyId}` }, (payload) => {
        const m = payload.new as Msg;
        setData((d) => d ? { ...d, messages: [...d.messages, m] } : d);
      })
      .subscribe();
    return () => { void supabase.removeChannel(ch); };
  }, [companyId]);

  if (!data) {
    return <div className="max-w-6xl mx-auto px-4 py-10 text-cream/60 text-sm">{ar ? "جارٍ التحميل..." : "Loading..."}</div>;
  }
  const c = data.company;
  const openMissions = data.missions.filter((m) => m.status === "open").length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <Link to="/future-leaders" className="text-cream/60 hover:text-gold text-sm inline-flex items-center gap-1 mb-3"><Arrow className="h-3.5 w-3.5" /> {ar ? "كل الشركات" : "All companies"}</Link>

      {/* Header */}
      <div className="rounded-2xl border border-gold/30 bg-gradient-to-br from-card/60 to-card/30 p-6 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-xl flex items-center justify-center font-display text-2xl text-bmk-blue shadow-lg" style={{ background: c.brand_color ?? "#D4AF37" }}>{c.name[0]?.toUpperCase()}</div>
            <div>
              <h1 className="font-display text-2xl md:text-3xl text-cream">{c.name}</h1>
              <p className="text-cream/60 text-sm">{c.industry} {c.mission && <span className="text-cream/40">• {c.mission}</span>}</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <Stat icon={<DollarSign className="h-3.5 w-3.5" />} label={ar ? "النقد" : "Cash"} value={`$${Math.round(c.cash).toLocaleString()}`} />
            <Stat icon={<TrendingUp className="h-3.5 w-3.5" />} label={ar ? "السمعة" : "Rep"} value={`${c.reputation}/100`} />
            <Stat icon={<Trophy className="h-3.5 w-3.5" />} label="XP" value={String(c.xp)} />
            <Stat icon={<Sparkles className="h-3.5 w-3.5" />} label={ar ? "المستوى" : "Level"} value={String(c.level)} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-gold/20 pb-2">
        <TabBtn current={tab} v="ops" setTab={setTab} icon={<Package className="h-4 w-4" />} label={ar ? "العمليات" : "Operations"} />
        <TabBtn current={tab} v="missions" setTab={setTab} icon={<Trophy className="h-4 w-4" />} label={ar ? `المهام (${openMissions})` : `Missions (${openMissions})`} />
        <TabBtn current={tab} v="team" setTab={setTab} icon={<Users className="h-4 w-4" />} label={ar ? "الفريق" : "Team"} />
        <TabBtn current={tab} v="chat" setTab={setTab} icon={<MessageCircle className="h-4 w-4" />} label={ar ? "الدردشة" : "Chat"} />
        <TabBtn current={tab} v="mentor" setTab={setTab} icon={<Bot className="h-4 w-4" />} label={ar ? "المرشد الذكي" : "AI Mentor"} />
      </div>

      {tab === "ops" && <OpsTab data={data} refresh={refresh} />}
      {tab === "missions" && <MissionsTab data={data} />}
      {tab === "team" && <TeamTab data={data} refresh={refresh} />}
      {tab === "chat" && <ChatTab data={data} />}
      {tab === "mentor" && <MentorTab companyId={companyId} />}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg bg-bmk-blue/40 border border-gold/20 px-3 py-2 min-w-[90px]">
      <div className="text-gold text-xs inline-flex items-center gap-1">{icon}{label}</div>
      <div className="font-display text-cream text-sm">{value}</div>
    </div>
  );
}

function TabBtn({ current, v, setTab, icon, label }: { current: Tab; v: Tab; setTab: (t: Tab) => void; icon: React.ReactNode; label: string }) {
  const active = current === v;
  return (
    <button onClick={() => setTab(v)} className={`inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm transition ${active ? "bg-gold/20 text-gold border border-gold/40" : "text-cream/70 hover:text-gold border border-transparent"}`}>{icon}{label}</button>
  );
}

/* ─────────── Operations Tab ─────────── */
function OpsTab({ data, refresh }: { data: NonNullable<ReturnType<typeof useCompanyData>>; refresh: () => void | Promise<void> }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const add = useServerFn(flAddProduct);
  const sell = useServerFn(flRecordSale);
  const buy = useServerFn(flRecordPurchase);
  const market = useServerFn(flRunMarketing);

  const [pname, setPname] = useState("");
  const [pcost, setPcost] = useState(10);
  const [pprice, setPprice] = useState(25);
  const [pstock, setPstock] = useState(10);
  const [budget, setBudget] = useState(500);
  const [busy, setBusy] = useState<string | null>(null);

  async function handleAdd() {
    if (!pname.trim()) return;
    setBusy("add");
    try {
      await add({ data: { companyId: data.company.id, name: pname.trim(), cost: pcost, price: pprice, stock: pstock } });
      setPname(""); toast.success(ar ? "تمت إضافة المنتج" : "Product added");
      await refresh();
    } catch (e) { toastAiError(e, lang, () => handleAdd()); }
    finally { setBusy(null); }
  }
  async function handleSell(id: string) {
    setBusy(id);
    try { const r = await sell({ data: { companyId: data.company.id, productId: id, quantity: 1 } }); toast.success(`+$${r.revenue}`); await refresh(); }
    catch (e) { toastAiError(e, lang); } finally { setBusy(null); }
  }
  async function handleBuy(id: string) {
    setBusy(id);
    try { const r = await buy({ data: { companyId: data.company.id, productId: id, quantity: 5 } }); toast.success(`-$${r.spend} ${ar ? "للمخزون" : "for stock"}`); await refresh(); }
    catch (e) { toastAiError(e, lang); } finally { setBusy(null); }
  }
  async function handleMarketing() {
    setBusy("mk");
    try { const r = await market({ data: { companyId: data.company.id, budget } }); toast.success(`+${r.repGain} ${ar ? "نقاط سمعة" : "reputation"}`); await refresh(); }
    catch (e) { toastAiError(e, lang, () => handleMarketing()); } finally { setBusy(null); }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      {/* Products list */}
      <div className="lg:col-span-2 rounded-xl border border-gold/30 bg-card/40 p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-cream">{ar ? "المنتجات" : "Products"}</h3>
        </div>
        {data.products.length === 0 && <p className="text-cream/50 text-sm">{ar ? "لا توجد منتجات بعد. أضف منتجك الأول من البطاقة المجاورة." : "No products yet. Add one on the right."}</p>}
        <div className="space-y-2">
          {data.products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg bg-bmk-blue/30 border border-gold/20 p-3">
              <div>
                <div className="text-cream text-sm font-medium">{p.name}</div>
                <div className="text-cream/60 text-xs">{ar ? "تكلفة" : "Cost"} ${p.cost} • {ar ? "سعر" : "Price"} ${p.price} • {ar ? "مخزون" : "Stock"} {p.stock}</div>
              </div>
              <div className="flex gap-1">
                <button disabled={busy === p.id || p.stock < 1} onClick={() => handleSell(p.id)} className="text-xs px-2 py-1.5 rounded bg-green-500/20 text-green-300 border border-green-500/30 hover:bg-green-500/30 disabled:opacity-50 inline-flex items-center gap-1"><ShoppingCart className="h-3 w-3" />{ar ? "بيع" : "Sell 1"}</button>
                <button disabled={busy === p.id} onClick={() => handleBuy(p.id)} className="text-xs px-2 py-1.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 hover:bg-blue-500/30 disabled:opacity-50 inline-flex items-center gap-1"><ShoppingBag className="h-3 w-3" />{ar ? "شراء ٥" : "Buy 5"}</button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent activity */}
        <h3 className="font-display text-cream text-sm mt-6 mb-2">{ar ? "أحدث المعاملات" : "Recent activity"}</h3>
        <div className="space-y-1 text-xs">
          {data.transactions.slice(0, 8).map((t) => (
            <div key={t.id} className="flex items-center justify-between border-b border-gold/10 py-1.5">
              <span className="text-cream/70">{t.note}</span>
              <span className={t.cash_delta >= 0 ? "text-green-300" : "text-red-300"}>{t.cash_delta >= 0 ? "+" : ""}{Math.round(t.cash_delta)}</span>
            </div>
          ))}
          {data.transactions.length === 0 && <p className="text-cream/40">{ar ? "لا توجد معاملات بعد." : "No transactions yet."}</p>}
        </div>
      </div>

      {/* Right column */}
      <div className="space-y-4">
        <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
          <h3 className="font-display text-cream mb-3 inline-flex items-center gap-2"><Plus className="h-4 w-4 text-gold" /> {ar ? "أضف منتجاً" : "Add a product"}</h3>
          <input value={pname} onChange={(e) => setPname(e.target.value)} placeholder={ar ? "اسم المنتج" : "Product name"} className="w-full mb-2 px-3 py-2 rounded bg-bmk-blue/40 border border-gold/30 text-cream text-sm" />
          <div className="grid grid-cols-3 gap-2 mb-2 text-xs">
            <label className="text-cream/60">{ar ? "التكلفة" : "Cost"}<input type="number" min={0} value={pcost} onChange={(e) => setPcost(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-bmk-blue/40 border border-gold/30 text-cream" /></label>
            <label className="text-cream/60">{ar ? "السعر" : "Price"}<input type="number" min={0} value={pprice} onChange={(e) => setPprice(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-bmk-blue/40 border border-gold/30 text-cream" /></label>
            <label className="text-cream/60">{ar ? "المخزون" : "Stock"}<input type="number" min={0} value={pstock} onChange={(e) => setPstock(Number(e.target.value))} className="w-full mt-1 px-2 py-1.5 rounded bg-bmk-blue/40 border border-gold/30 text-cream" /></label>
          </div>
          <button onClick={handleAdd} disabled={busy === "add"} className="w-full text-sm px-3 py-2 rounded bg-gold text-bmk-blue font-semibold hover:opacity-90 disabled:opacity-50 inline-flex items-center justify-center gap-1">{busy === "add" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{ar ? "أضف" : "Add"}</button>
        </div>

        <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
          <h3 className="font-display text-cream mb-2 inline-flex items-center gap-2"><Megaphone className="h-4 w-4 text-gold" /> {ar ? "حملة تسويقية" : "Marketing campaign"}</h3>
          <p className="text-cream/60 text-xs mb-3">{ar ? "أنفق نقداً لرفع سمعة الشركة. التسويق الذكي يحرّك المبيعات." : "Spend cash to boost reputation. Smart marketing drives sales."}</p>
          <input type="number" min={50} max={50000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full mb-2 px-2 py-1.5 rounded bg-bmk-blue/40 border border-gold/30 text-cream text-sm" />
          <button onClick={handleMarketing} disabled={busy === "mk"} className="w-full text-sm px-3 py-2 rounded bg-gold/20 text-gold border border-gold/30 hover:bg-gold/30 disabled:opacity-50 inline-flex items-center justify-center gap-1">{busy === "mk" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}{ar ? `أطلق الحملة ($${budget})` : `Launch ($${budget})`}</button>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Missions Tab ─────────── */
function MissionsTab({ data }: { data: NonNullable<ReturnType<typeof useCompanyData>> }) {
  const { lang } = useLang(); const ar = lang === "ar";
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {data.missions.map((m) => {
        const done = m.status === "completed";
        return (
          <div key={m.id} className={`rounded-xl border p-5 ${done ? "border-green-500/30 bg-green-500/5" : "border-gold/30 bg-card/40"}`}>
            <div className="flex items-start justify-between mb-2">
              <h4 className={`font-display ${done ? "text-green-300 line-through" : "text-cream"}`}>{ar ? m.title_ar : m.title_en}</h4>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/30">+{m.xp_reward} XP · +${m.cash_reward}</span>
            </div>
            <p className="text-cream/60 text-xs">{ar ? m.description_ar : m.description_en}</p>
            {done && <p className="mt-2 text-green-300 text-xs">✓ {ar ? "مكتملة" : "Completed"}</p>}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────── Team Tab ─────────── */
function TeamTab({ data, refresh }: { data: NonNullable<ReturnType<typeof useCompanyData>>; refresh: () => void | Promise<void> }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const invite = useServerFn(flCreateInvite);
  const remove = useServerFn(flRemoveMember);
  const [role, setRole] = useState("Finance Manager");
  const [code, setCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function makeInvite() {
    setBusy(true);
    try { const r = await invite({ data: { companyId: data.company.id, role } }); setCode(r.code); }
    catch (e) { toastAiError(e, lang, () => makeInvite()); }
    finally { setBusy(false); }
  }
  async function kick(uid: string) {
    if (!confirm(ar ? "إزالة هذا العضو؟" : "Remove this member?")) return;
    await remove({ data: { companyId: data.company.id, userId: uid } });
    toast.success(ar ? "تمت الإزالة" : "Removed");
    await refresh();
  }

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 rounded-xl border border-gold/30 bg-card/40 p-5">
        <h3 className="font-display text-cream mb-3">{ar ? "أعضاء الفريق" : "Team members"}</h3>
        <div className="space-y-2">
          {data.members.map((m) => (
            <div key={m.user_id} className="flex items-center justify-between rounded-lg bg-bmk-blue/30 border border-gold/20 p-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-gold/20 flex items-center justify-center text-gold text-sm font-display">{(m.profile?.full_name ?? "?")[0]?.toUpperCase()}</div>
                <div>
                  <div className="text-cream text-sm">{m.profile?.full_name ?? "—"}</div>
                  <div className="text-cream/50 text-xs">{m.role}</div>
                </div>
              </div>
              {data.isOwner && m.user_id !== data.company.owner_id && (
                <button onClick={() => kick(m.user_id)} className="text-red-300/70 hover:text-red-300 text-xs inline-flex items-center gap-1"><X className="h-3.5 w-3.5" />{ar ? "إزالة" : "Remove"}</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {data.isOwner && (
        <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
          <h3 className="font-display text-cream mb-3 inline-flex items-center gap-2"><Users className="h-4 w-4 text-gold" /> {ar ? "ادعُ صديقاً" : "Invite a friend"}</h3>
          <label className="text-cream text-sm mb-1.5 block">{ar ? "الدور" : "Role"}</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full mb-3 px-2 py-2 rounded bg-bmk-blue/40 border border-gold/30 text-cream text-sm">
            {["Finance Manager", "Marketing Manager", "Sales Manager", "HR Manager", "Operations Manager", "Procurement Manager", "Warehouse Manager", "Customer Support"].map((r) => <option key={r}>{r}</option>)}
          </select>
          <button onClick={makeInvite} disabled={busy} className="w-full text-sm px-3 py-2 rounded bg-gold text-bmk-blue font-semibold hover:opacity-90 disabled:opacity-50">{ar ? "أنشئ رمز دعوة" : "Generate invite code"}</button>
          {code && (
            <div className="mt-3 p-3 rounded bg-bmk-blue/40 border border-gold/30">
              <div className="text-cream/60 text-xs mb-1">{ar ? "شارك هذا الرمز مع صديقك:" : "Share this code:"}</div>
              <div className="flex items-center gap-2"><code className="font-mono text-gold text-sm flex-1">{code}</code><button onClick={() => { navigator.clipboard.writeText(code); toast.success(ar ? "تم النسخ" : "Copied"); }} className="text-gold/70 hover:text-gold"><Copy className="h-3.5 w-3.5" /></button></div>
              <p className="text-cream/50 text-[10px] mt-2">{ar ? "صالح لمدة ١٤ يوماً — مرة واحدة." : "Valid 14 days · single use."}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─────────── Chat Tab ─────────── */
function ChatTab({ data }: { data: NonNullable<ReturnType<typeof useCompanyData>> }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const send = useServerFn(flSendMessage);
  const [text, setText] = useState("");
  const [me, setMe] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => { void supabase.auth.getUser().then(({ data }) => setMe(data.user?.id ?? null)); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data.messages.length]);

  async function handleSend() {
    if (!text.trim()) return;
    const body = text.trim(); setText("");
    try { await send({ data: { companyId: data.company.id, body } }); }
    catch (e) { toastAiError(e, lang, () => handleSend()); setText(body); }
  }

  const memberMap = Object.fromEntries(data.members.map((m) => [m.user_id, m.profile?.full_name ?? "Member"]));

  return (
    <div className="rounded-xl border border-gold/30 bg-card/40 flex flex-col h-[60vh]">
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {data.messages.length === 0 && <p className="text-cream/50 text-sm text-center mt-10">{ar ? "ابدأ المحادثة مع فريقك" : "Start the conversation with your team"}</p>}
        {data.messages.map((m) => {
          const mine = m.user_id === me;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm ${mine ? "bg-gold text-bmk-blue" : "bg-bmk-blue/40 border border-gold/20 text-cream"}`}>
                {!mine && <div className="text-[10px] text-gold mb-0.5">{memberMap[m.user_id] ?? "Member"}</div>}
                {m.body}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div className="border-t border-gold/20 p-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} placeholder={ar ? "اكتب رسالة..." : "Type a message..."} className="flex-1 px-3 py-2 rounded bg-bmk-blue/40 border border-gold/30 text-cream text-sm" />
        <button onClick={handleSend} className="px-4 rounded bg-gold text-bmk-blue font-semibold text-sm">{ar ? "إرسال" : "Send"}</button>
      </div>
    </div>
  );
}

/* ─────────── AI Mentor Tab ─────────── */
function MentorTab({ companyId }: { companyId: string }) {
  const { lang } = useLang(); const ar = lang === "ar";
  const ask = useServerFn(flMentorAsk);
  const [mentor, setMentor] = useState<"business" | "finance" | "marketing" | "sales" | "leadership">("business");
  const [chat, setChat] = useState<{ role: "user" | "assistant"; content: string }[]>([]);
  const [text, setText] = useState(""); const [busy, setBusy] = useState(false);

  const MENTORS = [
    { v: "business" as const, ar: "مدرّب الأعمال", en: "Business" },
    { v: "finance" as const, ar: "المرشد المالي", en: "Finance" },
    { v: "marketing" as const, ar: "مرشد التسويق", en: "Marketing" },
    { v: "sales" as const, ar: "مدرّب المبيعات", en: "Sales" },
    { v: "leadership" as const, ar: "مدرّب القيادة", en: "Leadership" },
  ];

  async function handleAsk() {
    if (!text.trim() || busy) return;
    const q = text.trim(); setText(""); setBusy(true);
    setChat((c) => [...c, { role: "user", content: q }]);
    try {
      const r = await ask({ data: { companyId, mentor, message: q, lang } });
      setChat((c) => [...c, { role: "assistant", content: r.reply }]);
    } catch (e) {
      toastAiError(e, lang, () => handleAsk());
    } finally { setBusy(false); }
  }

  return (
    <div className="rounded-xl border border-gold/30 bg-card/40 p-5">
      <div className="flex flex-wrap gap-2 mb-4">
        {MENTORS.map((m) => (
          <button key={m.v} onClick={() => setMentor(m.v)} className={`text-xs px-3 py-1.5 rounded-full border ${mentor === m.v ? "bg-gold/20 text-gold border-gold/50" : "text-cream/70 border-gold/20 hover:border-gold/40"}`}>{ar ? m.ar : m.en}</button>
        ))}
      </div>
      <p className="text-cream/60 text-xs mb-3">{ar ? "المرشد لا يعطيك الجواب. يطرح سؤالاً يجعلك تفكّر مثل صاحب الشركة." : "Your mentor won't give answers — they ask the question that makes you think like a founder."}</p>
      <div className="space-y-2 mb-3 max-h-[40vh] overflow-y-auto">
        {chat.map((m, i) => (
          <div key={i} className={`rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-gold/15 text-cream" : "bg-bmk-blue/40 border border-gold/20 text-cream/90"}`}>{m.content}</div>
        ))}
        {busy && <div className="text-cream/50 text-xs inline-flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" />{ar ? "يفكّر..." : "Thinking..."}</div>}
      </div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleAsk()} placeholder={ar ? "اسأل المرشد..." : "Ask your mentor..."} className="flex-1 px-3 py-2 rounded bg-bmk-blue/40 border border-gold/30 text-cream text-sm" />
        <button onClick={handleAsk} disabled={busy} className="px-4 rounded bg-gold text-bmk-blue font-semibold text-sm disabled:opacity-50">{ar ? "اسأل" : "Ask"}</button>
      </div>
    </div>
  );
}

// Stub so MissionsTab/TeamTab/OpsTab can share the data shape type.
function useCompanyData() {
  return null as unknown as {
    company: Company; isOwner: boolean; members: Member[]; products: Product[]; missions: Mission[]; transactions: Txn[]; messages: Msg[];
  } | null;
}
