import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Bell, Check } from "lucide-react";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({ meta: [{ title: "الإشعارات — BMK" }] }),
  component: NotificationsPage,
});

type Notif = { id: string; type: string; title: string; body: string | null; link: string | null; is_read: boolean; created_at: string };

function NotificationsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [items, setItems] = useState<Notif[]>([]);

  async function load() {
    const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(200);
    setItems((data ?? []) as Notif[]);
  }
  useEffect(() => {
    load();
    const ch = supabase.channel("notifs-page").on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, load).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  async function markAll() {
    const ids = items.filter((n) => !n.is_read).map((n) => n.id);
    if (!ids.length) return;
    await supabase.from("notifications").update({ is_read: true, read_at: new Date().toISOString() }).in("id", ids);
    load();
  }

  async function markOne(id: string) {
    await supabase.from("notifications").update({ is_read: true, read_at: new Date().toISOString() }).eq("id", id);
    load();
  }

  const unread = items.filter((n) => !n.is_read).length;

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6 text-gold" />
          <h1 className="font-display text-2xl font-bold text-cream">{ar ? "الإشعارات" : "Notifications"}</h1>
          {unread > 0 && <span className="rounded-full bg-gold text-navy-deep px-2 py-0.5 text-xs font-bold">{unread}</span>}
        </div>
        {unread > 0 && (
          <button onClick={markAll} className="inline-flex items-center gap-1 text-sm text-gold hover:underline">
            <Check className="h-4 w-4" /> {ar ? "تعليم الكل كمقروء" : "Mark all read"}
          </button>
        )}
      </div>

      <ul className="space-y-2">
        {items.length === 0 && <li className="rounded-xl border border-border/40 p-10 text-center text-cream/50">{ar ? "لا توجد إشعارات" : "No notifications yet"}</li>}
        {items.map((n) => {
          const inner = (
            <div className={`rounded-xl border p-4 transition ${n.is_read ? "border-border/40 bg-card/30" : "border-gold/40 bg-gold/5"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="text-cream font-semibold">{n.title}</div>
                  {n.body && <div className="text-sm text-cream/70 mt-1">{n.body}</div>}
                  <div className="text-[11px] text-cream/40 mt-2">{new Date(n.created_at).toLocaleString(ar ? "ar" : "en")} • {n.type}</div>
                </div>
                {!n.is_read && (
                  <button onClick={(e) => { e.preventDefault(); markOne(n.id); }} className="text-xs text-gold hover:underline shrink-0">{ar ? "مقروء" : "Read"}</button>
                )}
              </div>
            </div>
          );
          return <li key={n.id}>{n.link ? <Link to={n.link}>{inner}</Link> : inner}</li>;
        })}
      </ul>
    </div>
  );
}
