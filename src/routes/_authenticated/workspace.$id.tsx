import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import windowsBg from "@/assets/windows-bg.jpg.asset.json";
import folderInbox from "@/assets/folder-inbox.png.asset.json";
import folderTasks from "@/assets/folder-tasks.png.asset.json";
import folderManager from "@/assets/folder-manager.png.asset.json";
import folderApps from "@/assets/folder-apps.png.asset.json";
import folderProfile from "@/assets/folder-profile.png.asset.json";
import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Loader2, Send, Plus, Mail, CheckCircle2, Clock,
  Database, Receipt, Wallet, Briefcase, Package, Boxes, Building2, ShoppingCart, Users2, BarChart3,
  FileSpreadsheet, ShieldAlert, FileSignature, Workflow, BookOpen, Calculator, Landmark, GraduationCap, Bot,
  Banknote, FileCheck2, PieChart, Sparkles, X, Minus, Square, LogOut, ArrowLeftRight, Wifi, Volume2, BatteryFull,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { generateNextTask, submitTask, sendManagerMessage, ensureDailyTasks } from "@/lib/workspace.functions";
import { resignFromJob } from "@/lib/employment-contracts.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/workspace/$id")({
  head: () => ({ meta: [{ title: "المكتب الافتراضي — BMK" }] }),
  component: WorkspacePage,
});

type Session = {
  id: string; job_title: string; status: string; tasks_completed: number;
  performance_score: number | null;
  virtual_companies: { name_ar: string; name_en: string } | null;
};
type Email = { id: string; direction: string; from_name: string; from_role: string | null; subject: string; body: string; is_read: boolean; created_at: string };
type Task = { id: string; title: string; title_ar: string | null; title_en: string | null; description: string; category: string | null; difficulty: string; status: string; score: number | null; ai_feedback: string | null; points_awarded: number | null; created_at: string };
type MgrMsg = { id: string; role: string; content: string; created_at: string };

type WinId = "inbox" | "tasks" | "manager" | "apps" | "profile";
type WinState = {
  id: WinId;
  x: number; y: number; w: number; h: number;
  z: number; minimized: boolean; maximized: boolean;
  prev?: { x: number; y: number; w: number; h: number };
};

const WIN_DEFAULTS: Record<WinId, { w: number; h: number; x: number; y: number }> = {
  inbox:   { w: 780, h: 560, x: 60,  y: 40 },
  tasks:   { w: 820, h: 600, x: 110, y: 70 },
  manager: { w: 680, h: 580, x: 160, y: 90 },
  apps:    { w: 900, h: 620, x: 80,  y: 50 },
  profile: { w: 520, h: 440, x: 220, y: 120 },
};

const WIN_STORAGE_KEY = "bmk-workspace-wins";
const WIN_IDS: WinId[] = ["inbox", "tasks", "manager", "apps", "profile"];

function loadSavedWins(): Partial<Record<WinId, WinState>> {
  try {
    const raw = localStorage.getItem(WIN_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch { return {}; }
}
function saveWins(wins: Partial<Record<WinId, WinState>>) {
  try { localStorage.setItem(WIN_STORAGE_KEY, JSON.stringify(wins)); } catch { /* noop */ }
}

function WorkspacePage() {
  const { id } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const navigate = useNavigate();

  const [session, setSession] = useState<Session | null>(null);
  const [emails, setEmails] = useState<Email[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [mgrMsgs, setMgrMsgs] = useState<MgrMsg[]>([]);
  const [loading, setLoading] = useState(true);
  const [wins, setWins] = useState<Partial<Record<WinId, WinState>>>(loadSavedWins);
  const [zTop, setZTop] = useState(10);
  const [now, setNow] = useState(new Date());
  const [startOpen, setStartOpen] = useState(false);

  const t = ar
    ? { back: "خروج", apps: "البرامج", inbox: "البريد", tasks: "المهام", manager: "المدير", newTask: "مهمة جديدة", submit: "إرسال للمراجعة", placeholder: "اكتب إجابتك التفصيلية...", review: "مراجعة المدير", score: "النتيجة", points: "نقاط", pending: "بانتظار التنفيذ", reviewed: "تمت المراجعة", noEmails: "لا توجد رسائل", noTasks: "لا توجد مهام بعد", mgrPlaceholder: "اسأل مديرك...", from: "من", you: "أنت", company: "الشركة", appsTitle: "محاكيات البرامج", appsDesc: "افتح أي وحدة من نظام BMK.", start: "ابدأ", switch: "تبديل المكتب", profile: "الوظيفة" }
    : { back: "Exit", apps: "Apps", inbox: "Inbox", tasks: "Tasks", manager: "Manager", newTask: "New task", submit: "Submit for review", placeholder: "Type your detailed answer...", review: "Manager review", score: "Score", points: "pts", pending: "Pending", reviewed: "Reviewed", noEmails: "No messages", noTasks: "No tasks yet", mgrPlaceholder: "Ask your manager...", from: "From", you: "You", company: "Company", appsTitle: "Software simulators", appsDesc: "Open any BMK module.", start: "Start", switch: "Switch office", profile: "Position" };

  async function refresh() {
    const [se, em, tk, mm] = await Promise.all([
      supabase.from("workspace_sessions").select("id,job_title,status,tasks_completed,performance_score,virtual_companies(name_ar,name_en)").eq("id", id).maybeSingle(),
      supabase.from("internal_emails").select("*").eq("session_id", id).order("created_at", { ascending: false }),
      supabase.from("work_tasks").select("*").eq("session_id", id).order("created_at", { ascending: false }),
      supabase.from("manager_messages").select("id,role,content,created_at").eq("session_id", id).order("created_at", { ascending: true }),
    ]);
    setSession(se.data as unknown as Session);
    setEmails((em.data ?? []) as Email[]);
    setTasks((tk.data ?? []) as Task[]);
    setMgrMsgs((mm.data ?? []) as MgrMsg[]);
    setLoading(false);
  }
  const callEnsureDaily = useServerFn(ensureDailyTasks);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await refresh();
      if (cancelled) return;
      try {
        const res = await callEnsureDaily({ data: { sessionId: id, language: ar ? "ar" : "en" } });
        if (!cancelled && res && (res as { generated?: number }).generated && (res as { generated: number }).generated > 0) {
          await refresh();
          toast.success(ar ? `تم توليد ${(res as { generated: number }).generated} مهام لليوم` : `${(res as { generated: number }).generated} new tasks for today`);
        }
      } catch { /* silent */ }
    })();
    return () => { cancelled = true; };
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [id]);

  useEffect(() => { saveWins(wins); }, [wins]);

  useEffect(() => {
    const iv = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(iv);
  }, []);

  const openWin = useCallback((wid: WinId) => {
    setStartOpen(false);
    setWins((prev) => {
      const existing = prev[wid];
      const nextZ = zTop + 1;
      if (existing) {
        return { ...prev, [wid]: { ...existing, minimized: false, z: nextZ } };
      }
      const d = WIN_DEFAULTS[wid];
      const isSmall = typeof window !== "undefined" && window.innerWidth < 900;
      const w = isSmall ? Math.min(window.innerWidth - 20, d.w) : d.w;
      const h = isSmall ? Math.min(window.innerHeight - 120, d.h) : d.h;
      const x = isSmall ? 10 : d.x;
      const y = isSmall ? 20 : d.y;
      return { ...prev, [wid]: { id: wid, x, y, w, h, z: nextZ, minimized: false, maximized: isSmall } };
    });
    setZTop((z) => z + 1);
  }, [zTop]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setStartOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key >= "1" && e.key <= "5") {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (idx < WIN_IDS.length) openWin(WIN_IDS[idx]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openWin]);

  const focusWin = useCallback((wid: WinId) => {
    setWins((prev) => {
      const w = prev[wid]; if (!w) return prev;
      const nextZ = zTop + 1;
      return { ...prev, [wid]: { ...w, minimized: false, z: nextZ } };
    });
    setZTop((z) => z + 1);
  }, [zTop]);

  const closeWin = useCallback((wid: WinId) => {
    setWins((prev) => { const c = { ...prev }; delete c[wid]; return c; });
  }, []);

  const minimizeWin = useCallback((wid: WinId) => {
    setWins((prev) => (prev[wid] ? { ...prev, [wid]: { ...prev[wid]!, minimized: true } } : prev));
  }, []);

  const toggleMaximize = useCallback((wid: WinId) => {
    setWins((prev) => {
      const w = prev[wid]; if (!w) return prev;
      if (w.maximized && w.prev) {
        return { ...prev, [wid]: { ...w, ...w.prev, maximized: false, prev: undefined } };
      }
      return { ...prev, [wid]: { ...w, prev: { x: w.x, y: w.y, w: w.w, h: w.h }, x: 0, y: 0, w: window.innerWidth, h: window.innerHeight - 56, maximized: true } };
    });
  }, []);

  const moveWin = useCallback((wid: WinId, dx: number, dy: number) => {
    setWins((prev) => {
      const w = prev[wid]; if (!w || w.maximized) return prev;
      const nx = Math.max(-w.w + 120, Math.min(window.innerWidth - 60, w.x + dx));
      const ny = Math.max(0, Math.min(window.innerHeight - 90, w.y + dy));
      return { ...prev, [wid]: { ...w, x: nx, y: ny } };
    });
  }, []);

  if (loading || !session) {
    return <div className="fixed inset-0 grid place-items-center bg-navy-deep text-cream/60"><Loader2 className="h-6 w-6 animate-spin" /></div>;
  }

  const companyName = session.virtual_companies ? (ar ? session.virtual_companies.name_ar : session.virtual_companies.name_en) : "—";
  const unread = emails.filter((e) => e.direction === "inbound" && !e.is_read).length;
  const pendingTasks = tasks.filter((x) => x.status !== "reviewed").length;

  const iconDefs: Array<{ id: WinId; label: string; icon: React.ReactNode; badge?: number; accent: string }> = [
    { id: "inbox",   label: t.inbox,   icon: <img src={folderInbox.url}   alt="" className="h-12 w-12 object-contain drop-shadow" />, badge: unread,        accent: "text-sky-300" },
    { id: "tasks",   label: t.tasks,   icon: <img src={folderTasks.url}   alt="" className="h-12 w-12 object-contain drop-shadow" />, badge: pendingTasks,  accent: "text-amber-300" },
    { id: "manager", label: t.manager, icon: <img src={folderManager.url} alt="" className="h-12 w-12 object-contain drop-shadow" />,                         accent: "text-emerald-300" },
    { id: "apps",    label: t.apps,    icon: <img src={folderApps.url}    alt="" className="h-12 w-12 object-contain drop-shadow" />,                         accent: "text-gold" },
    { id: "profile", label: t.profile, icon: <img src={folderProfile.url} alt="" className="h-12 w-12 object-contain drop-shadow" />,                         accent: "text-fuchsia-300" },
  ];

  const openList: WinState[] = Object.values(wins).filter(Boolean) as WinState[];

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none"
      style={{
        backgroundImage: `url(${windowsBg.url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      onClick={() => setStartOpen(false)}
    >
      {/* Desktop icons grid */}
      <div className="absolute inset-0 p-4 pb-16">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-2 max-w-[520px]">
          {iconDefs.map((ic) => (
            <button
              key={ic.id}
              onDoubleClick={() => openWin(ic.id)}
              onClick={(e) => { e.stopPropagation(); }}
              className="group flex flex-col items-center gap-1 rounded-lg p-2 hover:bg-cream/10 focus:bg-cream/15 focus:outline-none transition"
            >
              <div className="relative h-14 w-14">
                {ic.icon}
                {!!ic.badge && (
                  <span className="absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full text-[10px] font-bold flex items-center justify-center bg-gold text-navy-deep">{ic.badge}</span>
                )}
              </div>
              <span className="text-[11px] font-semibold text-cream text-center leading-tight drop-shadow px-1 py-0.5 rounded group-hover:bg-navy-deep/60">{ic.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Windows */}
      {openList.map((w) => (
        <DesktopWindow
          key={w.id}
          win={w}
          ar={ar}
          onFocus={() => focusWin(w.id)}
          onClose={() => closeWin(w.id)}
          onMinimize={() => minimizeWin(w.id)}
          onToggleMax={() => toggleMaximize(w.id)}
          onDrag={(dx, dy) => moveWin(w.id, dx, dy)}
          title={titleFor(w.id, t)}
          icon={iconFor(w.id)}
        >
          {w.id === "inbox"   && <InboxPanel emails={emails} onRead={refresh} t={t} ar={ar} />}
          {w.id === "tasks"   && <TasksPanel sessionId={id} tasks={tasks} onChange={refresh} t={t} ar={ar} />}
          {w.id === "manager" && <ManagerPanel sessionId={id} messages={mgrMsgs} onChange={refresh} t={t} ar={ar} />}
          {w.id === "apps"    && <AppsPanel t={t} ar={ar} />}
          {w.id === "profile" && (
            <ProfilePanel
              session={session}
              companyName={companyName}
              ar={ar}
              t={t}
              sessionId={id}
              onDone={refresh}
            />
          )}
        </DesktopWindow>
      ))}

      {/* Taskbar */}
      <div
        className="absolute bottom-0 inset-x-0 h-12 flex items-center gap-1 px-2 border-t border-gold/20 bg-navy-deep/85 backdrop-blur-xl z-[9999]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setStartOpen((v) => !v)}
          className={`h-9 px-3 rounded-md inline-flex items-center gap-2 text-sm font-semibold transition ${startOpen ? "bg-gold text-navy-deep" : "text-cream hover:bg-cream/10"}`}
        >
          <Sparkles className="h-4 w-4" /> BMK
        </button>

        <div className="w-px h-6 bg-cream/15 mx-1" />

        {/* Quick launch */}
        {iconDefs.map((ic) => {
          const open = !!wins[ic.id];
          const active = open && !wins[ic.id]!.minimized;
          return (
            <button
              key={ic.id}
              onClick={() => (open ? (active ? minimizeWin(ic.id) : focusWin(ic.id)) : openWin(ic.id))}
              className={`relative h-9 px-2 rounded-md inline-flex items-center gap-1.5 text-xs transition ${active ? "bg-cream/15 text-cream" : "text-cream/75 hover:bg-cream/10"}`}
              title={ic.label}
            >
              <span className={ic.accent}>{iconSmall(ic.id)}</span>
              <span className="hidden sm:inline">{ic.label}</span>
              {!!ic.badge && <span className="min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center bg-gold text-navy-deep">{ic.badge}</span>}
              {open && <span className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded ${active ? "bg-gold" : "bg-cream/40"}`} />}
            </button>
          );
        })}

        <div className="flex-1" />

        {/* System tray */}
        <div className="hidden md:flex items-center gap-3 text-cream/70 pe-2">
          <Wifi className="h-4 w-4" />
          <Volume2 className="h-4 w-4" />
          <BatteryFull className="h-4 w-4" />
        </div>
        <div className="text-end text-[11px] leading-tight text-cream pe-2 tabular-nums">
          <div>{now.toLocaleTimeString(ar ? "ar" : "en", { hour: "2-digit", minute: "2-digit" })}</div>
          <div className="text-cream/60">{now.toLocaleDateString(ar ? "ar" : "en", { day: "2-digit", month: "2-digit", year: "numeric" })}</div>
        </div>
      </div>

      {/* Start menu */}
      {startOpen && (
        <div
          className="absolute bottom-14 start-2 w-[340px] rounded-xl border border-gold/30 bg-navy-deep/95 backdrop-blur-xl shadow-2xl z-[10000] p-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2 py-2">
            <p className="text-[10px] uppercase tracking-wider text-gold/70">{t.company}</p>
            <p className="text-sm font-semibold text-cream truncate">{companyName}</p>
            <p className="text-xs text-gold truncate">{session.job_title}</p>
          </div>
          <div className="grid grid-cols-3 gap-1 mt-2">
            {iconDefs.map((ic) => (
              <button key={ic.id} onClick={() => openWin(ic.id)} className={`flex flex-col items-center gap-1 rounded-lg p-2 hover:bg-cream/10 text-cream ${ic.accent}`}>
                {iconSmall(ic.id, true)}
                <span className="text-[11px] text-cream">{ic.label}</span>
              </button>
            ))}
          </div>
          <div className="border-t border-cream/10 mt-2 pt-2 flex items-center justify-between">
            <button onClick={() => navigate({ to: "/workspace" })} className="inline-flex items-center gap-2 text-xs text-cream/80 hover:text-cream px-2 py-1.5 rounded hover:bg-cream/10">
              <ArrowLeftRight className="h-4 w-4" /> {t.switch}
            </button>
            <button onClick={() => navigate({ to: "/workspace" })} className="inline-flex items-center gap-2 text-xs text-rose-200 hover:text-white px-2 py-1.5 rounded hover:bg-rose-500/20">
              <LogOut className="h-4 w-4" /> {t.back}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function iconFor(id: WinId) {
  const cls = "h-4 w-4 object-contain";
  switch (id) {
    case "inbox":   return <img src={folderInbox.url}   alt="" className={cls} />;
    case "tasks":   return <img src={folderTasks.url}   alt="" className={cls} />;
    case "manager": return <img src={folderManager.url} alt="" className={cls} />;
    case "apps":    return <img src={folderApps.url}    alt="" className={cls} />;
    case "profile": return <img src={folderProfile.url} alt="" className={cls} />;
  }
}
function iconSmall(id: WinId, big = false) {
  const cls = big ? "h-5 w-5 object-contain" : "h-4 w-4 object-contain";
  switch (id) {
    case "inbox":   return <img src={folderInbox.url}   alt="" className={cls} />;
    case "tasks":   return <img src={folderTasks.url}   alt="" className={cls} />;
    case "manager": return <img src={folderManager.url} alt="" className={cls} />;
    case "apps":    return <img src={folderApps.url}    alt="" className={cls} />;
    case "profile": return <img src={folderProfile.url} alt="" className={cls} />;
  }
}
function titleFor(id: WinId, t: Record<string, string>) {
  switch (id) {
    case "inbox":   return t.inbox;
    case "tasks":   return t.tasks;
    case "manager": return t.manager;
    case "apps":    return t.appsTitle;
    case "profile": return t.profile;
  }
}

function DesktopWindow({
  win, ar, onFocus, onClose, onMinimize, onToggleMax, onDrag, title, icon, children,
}: {
  win: WinState; ar: boolean;
  onFocus: () => void; onClose: () => void; onMinimize: () => void; onToggleMax: () => void;
  onDrag: (dx: number, dy: number) => void;
  title: string; icon: React.ReactNode; children: React.ReactNode;
}) {
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("[data-nodrag]")) return;
    onFocus();
    dragStart.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!dragStart.current) return;
    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;
    dragStart.current = { x: e.clientX, y: e.clientY };
    onDrag(dx, dy);
  }
  function onPointerUp(e: React.PointerEvent) {
    dragStart.current = null;
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { /* noop */ }
  }

  if (win.minimized) return null;

  return (
    <div
      onMouseDown={onFocus}
      className="absolute rounded-xl border border-gold/25 bg-navy-deep/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z, transition: win.maximized ? "left 0.2s ease, top 0.2s ease, width 0.2s ease, height 0.2s ease" : undefined }}
      dir={ar ? "rtl" : "ltr"}
    >
      {/* Title bar */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={onToggleMax}
        className="h-9 flex items-center gap-2 px-2 bg-gradient-to-b from-navy to-navy-deep border-b border-gold/20 cursor-move"
      >
        <span className="text-gold">{icon}</span>
        <span className="text-xs font-semibold text-cream truncate flex-1">{title}</span>
        <div className="flex items-center gap-0.5" data-nodrag>
          <button onClick={onMinimize} className="h-7 w-8 grid place-items-center text-cream/70 hover:bg-cream/10 rounded"><Minus className="h-3.5 w-3.5" /></button>
          <button onClick={onToggleMax} className="h-7 w-8 grid place-items-center text-cream/70 hover:bg-cream/10 rounded"><Square className="h-3 w-3" /></button>
          <button onClick={onClose} className="h-7 w-8 grid place-items-center text-cream/80 hover:bg-rose-500 hover:text-white rounded"><X className="h-3.5 w-3.5" /></button>
        </div>
      </div>
      {/* Body */}
      <div className="flex-1 overflow-auto p-4">
        {children}
      </div>
    </div>
  );
}

function ProfilePanel({ session, companyName, ar, t, sessionId, onDone }: { session: Session; companyName: string; ar: boolean; t: Record<string, string>; sessionId: string; onDone: () => void }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-wider text-gold/70">{t.company}</p>
        <h2 className="font-display text-xl text-cream">{companyName}</h2>
        <p className="text-gold text-sm mt-1">{session.job_title}</p>
        {session.status === "ended" && (
          <p className="text-xs text-rose-300 mt-1">{ar ? "تم إنهاء هذه الوظيفة" : "Position ended"}</p>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-border/40 bg-background/40 px-4 py-3 text-center"><div className="text-2xl font-bold text-gold">{session.tasks_completed ?? 0}</div><div className="text-[10px] uppercase text-cream/60">{t.tasks}</div></div>
        <div className="rounded-lg border border-border/40 bg-background/40 px-4 py-3 text-center"><div className="text-2xl font-bold text-gold">{session.performance_score ?? "—"}</div><div className="text-[10px] uppercase text-cream/60">{ar ? "أداء" : "Performance"}</div></div>
      </div>
      {session.status === "active" ? (
        <ResignButton sessionId={sessionId} ar={ar} onDone={onDone} />
      ) : (
        <Link to="/virtual-jobs" className="block text-center rounded-lg bg-gold text-navy-deep px-4 py-2 text-sm font-semibold hover:bg-gold/90">
          {ar ? "تقدّم لوظيفة جديدة" : "Apply for a new job"}
        </Link>
      )}
    </div>
  );
}

function ResignButton({ sessionId, ar, onDone }: { sessionId: string; ar: boolean; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const callResign = useServerFn(resignFromJob);

  async function submit() {
    setBusy(true);
    try {
      await callResign({ data: { sessionId, reason: reason.trim() || undefined } });
      toast.success(ar ? "تم تقديم الاستقالة." : "Resignation submitted.");
      setOpen(false);
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="w-full rounded-lg border border-rose-400/50 text-rose-200 hover:bg-rose-500/10 px-3 py-2 text-sm font-semibold">
        {ar ? "تقديم استقالة" : "Resign"}
      </button>
    );
  }
  return (
    <div className="rounded-xl border border-rose-400/40 bg-rose-500/5 p-3">
      <p className="text-sm font-semibold text-cream mb-2">{ar ? "تأكيد الاستقالة" : "Confirm resignation"}</p>
      <p className="text-xs text-cream/70 mb-2">{ar ? "سيتم إنهاء جلسة العمل والعقد." : "This ends the session and contract."}</p>
      <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder={ar ? "سبب (اختياري)" : "Reason (optional)"} className="w-full text-xs rounded-md border border-border/40 bg-background/60 p-2 text-cream" rows={3} />
      <div className="flex justify-end gap-2 mt-2">
        <button onClick={() => setOpen(false)} disabled={busy} className="text-xs px-3 py-1.5 rounded-md text-cream/70 hover:text-cream">{ar ? "إلغاء" : "Cancel"}</button>
        <button onClick={submit} disabled={busy} className="text-xs px-3 py-1.5 rounded-md bg-rose-500 text-white font-semibold disabled:opacity-60">{busy ? "..." : ar ? "تأكيد" : "Confirm"}</button>
      </div>
    </div>
  );
}

type AppShortcut = { to: string; icon: React.ReactNode; ar: string; en: string; descAr: string; descEn: string; color: string };

const APPS: AppShortcut[] = [
  { to: "/erp", icon: <Database className="h-5 w-5" />, ar: "النظام المحاسبي", en: "ERP / GL", descAr: "قيود يومية ودفاتر الأستاذ", descEn: "Journals & general ledger", color: "from-amber-500/20 to-amber-700/10" },
  { to: "/financial-reports", icon: <FileSpreadsheet className="h-5 w-5" />, ar: "التقارير المالية", en: "Financial reports", descAr: "الميزانية والدخل والتدفقات", descEn: "BS, P&L, Cash flow", color: "from-emerald-500/20 to-emerald-700/10" },
  { to: "/tax", icon: <Receipt className="h-5 w-5" />, ar: "الضرائب والـVAT", en: "Tax & VAT", descAr: "احتساب وإقرارات الضرائب", descEn: "Tax calculation & returns", color: "from-rose-500/20 to-rose-700/10" },
  { to: "/payroll", icon: <Banknote className="h-5 w-5" />, ar: "الرواتب", en: "Payroll", descAr: "كشوف الرواتب والاستقطاعات", descEn: "Payslips & deductions", color: "from-sky-500/20 to-sky-700/10" },
  { to: "/treasury", icon: <Wallet className="h-5 w-5" />, ar: "الخزينة", en: "Treasury", descAr: "إدارة النقدية والبنوك", descEn: "Cash & banks", color: "from-indigo-500/20 to-indigo-700/10" },
  { to: "/bank-reconciliation", icon: <Landmark className="h-5 w-5" />, ar: "تسوية البنوك", en: "Bank recon", descAr: "مطابقة كشوف البنك", descEn: "Reconcile statements", color: "from-blue-500/20 to-blue-700/10" },
  { to: "/procurement", icon: <ShoppingCart className="h-5 w-5" />, ar: "المشتريات", en: "Procurement", descAr: "طلبات وأوامر الشراء", descEn: "PRs & POs", color: "from-purple-500/20 to-purple-700/10" },
  { to: "/inventory", icon: <Boxes className="h-5 w-5" />, ar: "المخزون", en: "Inventory", descAr: "حركات وجرد المخازن", descEn: "Stock movements", color: "from-teal-500/20 to-teal-700/10" },
  { to: "/fixed-assets", icon: <Package className="h-5 w-5" />, ar: "الأصول الثابتة", en: "Fixed assets", descAr: "السجل والإهلاك", descEn: "Register & depreciation", color: "from-orange-500/20 to-orange-700/10" },
  { to: "/sales", icon: <FileCheck2 className="h-5 w-5" />, ar: "المبيعات والفواتير", en: "Sales & Invoicing", descAr: "فواتير ومتابعة العملاء", descEn: "Invoices & AR", color: "from-yellow-500/20 to-yellow-700/10" },
  { to: "/crm", icon: <Users2 className="h-5 w-5" />, ar: "إدارة العملاء", en: "CRM", descAr: "العملاء والفرص", descEn: "Customers & leads", color: "from-pink-500/20 to-pink-700/10" },
  { to: "/budgets", icon: <Calculator className="h-5 w-5" />, ar: "الموازنات", en: "Budgets", descAr: "إعداد ومتابعة الموازنة", descEn: "Plan & track", color: "from-lime-500/20 to-lime-700/10" },
  { to: "/analytics", icon: <BarChart3 className="h-5 w-5" />, ar: "التحليلات التنفيذية", en: "Analytics", descAr: "لوحات KPI تنفيذية", descEn: "Executive KPIs", color: "from-cyan-500/20 to-cyan-700/10" },
  { to: "/financial-ratios", icon: <PieChart className="h-5 w-5" />, ar: "النسب المالية", en: "Financial ratios", descAr: "نسب السيولة والربحية", descEn: "Liquidity & profitability", color: "from-fuchsia-500/20 to-fuchsia-700/10" },
  { to: "/workflows", icon: <Workflow className="h-5 w-5" />, ar: "سير العمل والموافقات", en: "Workflows", descAr: "مصفوفة الاعتماد", descEn: "Approval matrix", color: "from-slate-500/20 to-slate-700/10" },
  { to: "/contracts", icon: <FileSignature className="h-5 w-5" />, ar: "العقود", en: "Contracts", descAr: "إدارة العقود والالتزامات", descEn: "Contracts & obligations", color: "from-stone-500/20 to-stone-700/10" },
  { to: "/risk", icon: <ShieldAlert className="h-5 w-5" />, ar: "إدارة المخاطر", en: "Risk management", descAr: "تقييم المخاطر والامتثال", descEn: "Risk & compliance", color: "from-red-500/20 to-red-700/10" },
  { to: "/fraud-detection", icon: <ShieldAlert className="h-5 w-5" />, ar: "كشف الاحتيال", en: "Fraud detection", descAr: "تحليلات جنائية ذكية", descEn: "Forensic analytics", color: "from-red-600/20 to-red-800/10" },
  { to: "/assistant", icon: <Bot className="h-5 w-5" />, ar: "المساعد الذكي", en: "AI Assistant", descAr: "24 خبير BMK تحت الطلب", descEn: "24 BMK experts on demand", color: "from-gold/30 to-amber-700/10" },
  { to: "/knowledge-base", icon: <BookOpen className="h-5 w-5" />, ar: "قاعدة المعرفة", en: "Knowledge base", descAr: "الأدلة والمعايير المهنية", descEn: "Guides & standards", color: "from-emerald-600/20 to-emerald-800/10" },
  { to: "/office-skills", icon: <Briefcase className="h-5 w-5" />, ar: "مهارات المكتب", en: "Office skills", descAr: "تدريبات Excel وعملية", descEn: "Excel & office drills", color: "from-blue-600/20 to-blue-800/10" },
  { to: "/academies", icon: <GraduationCap className="h-5 w-5" />, ar: "الأكاديميات", en: "Academies", descAr: "مسارات تعلم تفاعلية", descEn: "Interactive learning", color: "from-violet-500/20 to-violet-700/10" },
  { to: "/document-registry", icon: <Building2 className="h-5 w-5" />, ar: "سجل المستندات", en: "Document registry", descAr: "أرشيف المستندات الرسمية", descEn: "Official document archive", color: "from-zinc-500/20 to-zinc-700/10" },
  { to: "/ask-finance", icon: <Sparkles className="h-5 w-5" />, ar: "اسأل قسم المالية", en: "Ask Finance", descAr: "استعلام ذكي عن البيانات", descEn: "Smart finance Q&A", color: "from-gold/25 to-amber-700/10" },
];

function AppsPanel({ t, ar }: { t: Record<string, string>; ar: boolean }) {
  return (
    <div>
      <div className="mb-3">
        <h2 className="font-display text-lg text-cream">{t.appsTitle}</h2>
        <p className="text-xs text-cream/60 mt-0.5">{t.appsDesc}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {APPS.map((app) => (
          <Link
            key={app.to}
            to={app.to}
            className={`group rounded-xl border border-border/40 bg-gradient-to-br ${app.color} hover:border-gold/60 hover:shadow-lg hover:shadow-gold/10 transition-all p-3 text-center flex flex-col items-center gap-2`}
          >
            <div className="h-11 w-11 rounded-xl bg-navy-deep/80 border border-gold/30 flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
              {app.icon}
            </div>
            <div className="text-[12px] font-semibold text-cream leading-tight">{ar ? app.ar : app.en}</div>
            <div className="text-[10px] text-cream/60 leading-snug line-clamp-2">{ar ? app.descAr : app.descEn}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function TasksPanel({ sessionId, tasks, onChange, t, ar }: { sessionId: string; tasks: Task[]; onChange: () => void; t: Record<string, string>; ar: boolean }) {
  const [generating, setGenerating] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [submission, setSubmission] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const callGen = useServerFn(generateNextTask);
  const callSubmit = useServerFn(submitTask);

  async function gen() {
    setGenerating(true);
    try { await callGen({ data: { sessionId } }); toast.success(ar ? "تم توليد مهمة" : "Task generated"); onChange(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setGenerating(false); }
  }

  async function submit(taskId: string) {
    if (submission.trim().length < 5) return;
    setSubmitting(true);
    try {
      const r = await callSubmit({ data: { taskId, submission, language: ar ? "ar" : "en" } });
      toast.success(`${t.score}: ${r.score}/100 (+${r.points} ${t.points})`);
      setOpen(null); setSubmission(""); onChange();
    } catch (e) { toast.error((e as Error).message); }
    finally { setSubmitting(false); }
  }

  return (
    <div>
      <div className="flex justify-end mb-3">
        <button onClick={gen} disabled={generating} className="inline-flex items-center gap-1.5 rounded-md bg-gold px-3 py-1.5 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          {generating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} {t.newTask}
        </button>
      </div>
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">{t.noTasks}</div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const isOpen = open === task.id;
            const isDone = task.status === "reviewed";
            return (
              <div key={task.id} className="rounded-xl border border-border/40 bg-card/40 p-4">
                <button onClick={() => { setOpen(isOpen ? null : task.id); setSubmission(""); }} className="w-full text-start">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {isDone ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Clock className="h-4 w-4 text-gold" />}
                        <h3 className="font-display text-cream">{(ar ? task.title_ar : task.title_en) || task.title}</h3>
                        <span className="text-[10px] uppercase rounded px-1.5 py-0.5 bg-background/40 border border-border/40 text-cream/60">{task.difficulty}</span>
                      </div>
                      {!isOpen && <p className="text-xs text-cream/60 line-clamp-2">{task.description}</p>}
                    </div>
                    {isDone && task.score !== null && (
                      <div className="text-end">
                        <div className="text-lg font-bold text-gold">{task.score}/100</div>
                        <div className="text-[10px] text-cream/60">+{task.points_awarded} {t.points}</div>
                      </div>
                    )}
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-3 border-t border-border/30 pt-3 space-y-3">
                    <p className="text-sm text-cream/80 whitespace-pre-wrap leading-relaxed">{task.description}</p>
                    {isDone ? (
                      <div className="rounded-md border border-gold/30 bg-gold/5 p-3">
                        <div className="text-[11px] uppercase text-gold mb-1">{t.review}</div>
                        <p className="text-sm text-cream/80 whitespace-pre-wrap">{task.ai_feedback}</p>
                      </div>
                    ) : (
                      <>
                        <textarea value={submission} onChange={(e) => setSubmission(e.target.value)} placeholder={t.placeholder} rows={5} className="w-full resize-y rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold" />
                        <button onClick={() => submit(task.id)} disabled={submitting || submission.trim().length < 5} className="inline-flex items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-xs font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
                          {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} {t.submit}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function InboxPanel({ emails, onRead, t, ar }: { emails: Email[]; onRead: () => void; t: Record<string, string>; ar: boolean }) {
  const [open, setOpen] = useState<string | null>(null);

  async function toggle(id: string, was: boolean) {
    setOpen(open === id ? null : id);
    if (!was && open !== id) {
      await supabase.from("internal_emails").update({ is_read: true }).eq("id", id);
      onRead();
    }
  }

  if (emails.length === 0) return <div className="rounded-xl border border-border/40 bg-card/40 p-8 text-center text-cream/60">{t.noEmails}</div>;

  return (
    <div className="rounded-xl border border-border/40 bg-card/40 divide-y divide-border/30">
      {emails.map((e) => {
        const isOpen = open === e.id;
        const unread = e.direction === "inbound" && !e.is_read;
        return (
          <div key={e.id}>
            <button onClick={() => toggle(e.id, e.is_read)} className="w-full text-start p-4 hover:bg-background/30 transition-colors">
              <div className="flex items-start gap-3">
                <Mail className={`h-4 w-4 mt-1 ${unread ? "text-gold" : "text-cream/40"}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm truncate ${unread ? "text-cream font-semibold" : "text-cream/70"}`}>
                      {e.direction === "inbound" ? `${e.from_name}${e.from_role ? ` · ${e.from_role}` : ""}` : `${t.you} → ${e.from_name}`}
                    </p>
                    <span className="text-[10px] text-cream/50 shrink-0">{new Date(e.created_at).toLocaleString(ar ? "ar" : "en", { dateStyle: "short", timeStyle: "short" })}</span>
                  </div>
                  <p className={`text-sm truncate mt-0.5 ${unread ? "text-cream" : "text-cream/60"}`}>{e.subject}</p>
                </div>
              </div>
            </button>
            {isOpen && (
              <div className="px-4 pb-4 pt-1 text-sm text-cream/80 whitespace-pre-wrap leading-relaxed">{e.body}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ManagerPanel({ sessionId, messages, onChange, t, ar }: { sessionId: string; messages: MgrMsg[]; onChange: () => void; t: Record<string, string>; ar: boolean }) {
  return (
    <div className="space-y-3 h-full flex flex-col">
      <Link to="/manager-call/$sessionId" params={{ sessionId }} className="inline-flex items-center gap-2 rounded-md border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold hover:text-navy-deep transition self-start">
        🎙️ {ar ? "بدء مكالمة صوتية مع المدير" : "Start a voice call with your manager"}
      </Link>
      <ManagerChat sessionId={sessionId} messages={messages} onChange={onChange} t={t} ar={ar} />
    </div>
  );
}

function ManagerChat({ sessionId, messages, onChange, t, ar }: { sessionId: string; messages: MgrMsg[]; onChange: () => void; t: Record<string, string>; ar: boolean }) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const callSend = useServerFn(sendManagerMessage);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages.length]);

  async function send() {
    if (!input.trim() || sending) return;
    const text = input.trim(); setInput(""); setSending(true);
    try { await callSend({ data: { sessionId, content: text, language: ar ? "ar" : "en" } }); onChange(); }
    catch (e) { toast.error((e as Error).message); }
    finally { setSending(false); }
  }

  return (
    <div className="rounded-xl border border-border/40 bg-card/40 p-3 flex flex-col flex-1 min-h-[300px]">
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 p-2">
        {messages.length === 0 && <p className="text-cream/50 text-sm text-center py-8">{ar ? "ابدأ محادثة مع مديرك" : "Start a conversation with your manager"}</p>}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm whitespace-pre-wrap leading-relaxed ${m.role === "user" ? "bg-gold text-navy-deep" : "bg-navy-deep border border-gold/30 text-cream"}`}>
              <div className="text-[10px] uppercase tracking-wider opacity-60 mb-0.5">{m.role === "user" ? t.you : ar ? "خالد · مدير" : "Khaled · Manager"}</div>
              {m.content}
            </div>
          </div>
        ))}
        {sending && <div className="flex items-center gap-2 text-cream/60 text-sm"><Loader2 className="h-4 w-4 animate-spin" /> …</div>}
      </div>
      <div className="flex gap-2 mt-2 border-t border-border/30 pt-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={t.mgrPlaceholder} rows={1} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} className="flex-1 resize-none rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold" />
        <button onClick={send} disabled={sending || !input.trim()} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
