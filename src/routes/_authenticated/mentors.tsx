import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/mentors")({
  head: () => ({ meta: [{ title: "Mentors — BMK" }] }),
  component: MentorsPage,
});

type Session = { id: string; topic: string; scheduled_at: string; duration_minutes: number; price_credits: number; status: string; mentor_id: string };

function MentorsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from("mentor_sessions").select("*").eq("status", "open").order("scheduled_at");
      setSessions((data ?? []) as Session[]);
    })();
  }, []);

  async function book(s: Session) {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) return;
    const { error } = await supabase
      .from("mentor_sessions")
      .update({ mentee_id: u.user.id, status: "booked" })
      .eq("id", s.id)
      .eq("status", "open");
    if (error) toast.error(error.message);
    else { toast.success(ar ? "تم الحجز" : "Booked"); setSessions(sessions.filter((x) => x.id !== s.id)); }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <GraduationCap className="h-6 w-6 text-gold" /> {ar ? "المرشدون المهنيون" : "Mentor Marketplace"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "احجز جلسة 1:1 مع خبير محاسبي." : "Book a 1:1 session with an accounting expert."}</p>

      {sessions.length === 0 ? (
        <div className="text-cream/50 text-sm border border-cream/10 rounded-lg p-8 text-center">
          {ar ? "لا توجد جلسات متاحة." : "No available sessions."}
        </div>
      ) : (
        <div className="grid gap-3">
          {sessions.map((s) => (
            <article key={s.id} className="border border-cream/10 rounded-lg p-4 bg-navy/30 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-cream font-medium">{s.topic}</h3>
                <p className="text-cream/50 text-xs mt-1">
                  {new Date(s.scheduled_at).toLocaleString()} · {s.duration_minutes} min · {s.price_credits} XP
                </p>
              </div>
              <button onClick={() => book(s)} className="text-xs px-3 py-2 bg-gold text-navy rounded font-semibold">
                {ar ? "احجز" : "Book"}
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
