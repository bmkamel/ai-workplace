import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bell, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";

type Notif = {
  id: string; type: string; title: string; body: string | null;
  link: string | null; is_read: boolean; created_at: string;
};

export function NotificationsBell() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);

  async function load() {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    setItems((data ?? []) as Notif[]);
  }

  useEffect(() => {
    load();
    const ch = supabase
      .channel("notifications")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const unread = items.filter((n) => !n.is_read).length;

  async function markAll() {
    const ids = items.filter((n) => !n.is_read).map((n) => n.id);
    if (!ids.length) return;
    await supabase.from("notifications").update({ is_read: true, read_at: new Date().toISOString() }).in("id", ids);
    load();
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen((v) => !v)}
        className="relative rounded-md border border-border/60 p-1.5 text-cream/90 hover:border-gold hover:text-gold"
        aria-label="Notifications">
        <Bell className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -top-1 -end-1 min-w-[16px] h-4 px-1 rounded-full bg-gold text-[10px] font-bold text-navy-deep flex items-center justify-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-80 max-h-[70vh] overflow-auto rounded-xl border border-border/60 bg-navy-deep/95 backdrop-blur-xl shadow-xl z-50">
          <div className="flex items-center justify-between p-3 border-b border-border/40">
            <span className="text-sm font-semibold text-cream">{ar ? "الإشعارات" : "Notifications"}</span>
            {unread > 0 && (
              <button onClick={markAll} className="inline-flex items-center gap-1 text-xs text-gold hover:underline">
                <Check className="h-3 w-3" /> {ar ? "تعليم الكل كمقروء" : "Mark all read"}
              </button>
            )}
          </div>
          {items.length === 0 && (
            <div className="p-6 text-center text-sm text-cream/60">{ar ? "لا توجد إشعارات" : "No notifications"}</div>
          )}
          <ul className="divide-y divide-border/30">
            {items.map((n) => {
              const content = (
                <div className={`p-3 hover:bg-white/5 ${n.is_read ? "" : "bg-gold/5"}`}>
                  <div className="text-sm font-medium text-cream">{n.title}</div>
                  {n.body && <div className="text-xs text-cream/70 mt-0.5">{n.body}</div>}
                  <div className="text-[10px] text-cream/40 mt-1">{new Date(n.created_at).toLocaleString(ar ? "ar" : "en")}</div>
                </div>
              );
              return (
                <li key={n.id}>
                  {n.link ? <Link to={n.link} onClick={() => setOpen(false)}>{content}</Link> : content}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
