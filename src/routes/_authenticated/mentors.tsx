import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { mentorBookingState } from "@/lib/thin-routes";
import { getMentorProfiles, bookMentorSession, cancelMentorSession } from "@/lib/thin-routes.functions";

export const Route = createFileRoute("/_authenticated/mentors")({
  head: () => ({ meta: [{ title: "المرشدون المهنيون — BMK" }] }),
  component: MentorsPage,
});

type Session = {
  id: string;
  topic: string;
  scheduled_at: string;
  duration_minutes: number;
  price_credits: number;
  status: string;
  mentor_id: string;
  mentee_id: string | null;
  notes: string | null;
};
type Profile = {
  id: string;
  fullName: string | null;
  professionalTitle: string | null;
  bio: string | null;
};

function MentorsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchProfiles = useServerFn(getMentorProfiles);
  const bookFn = useServerFn(bookMentorSession);
  const cancelFn = useServerFn(cancelMentorSession);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    setUserId(u.user?.id ?? null);
    // RLS returns open sessions plus my own bookings.
    const { data } = await supabase
      .from("mentor_sessions")
      .select("*")
      .order("scheduled_at");
    const list = (data ?? []) as Session[];
    setSessions(list);
    const mentorIds = [...new Set(list.map((s) => s.mentor_id))];
    if (mentorIds.length > 0) {
      try {
        const { profiles: rows } = await fetchProfiles({ data: { mentorIds } });
        setProfiles(Object.fromEntries(rows.map((p) => [p.id, p])));
      } catch {
        /* mentors without a public profile show a generic label */
      }
    }
  }, [fetchProfiles]);

  useEffect(() => { void load(); }, [load]);

  async function book(s: Session) {
    if (!userId) return;
    setBusy(s.id);
    let data: { booked: boolean } | null = null; let error: Error | null = null;
    try { data = await bookFn({ data: { sessionId: s.id } }); } catch (e) { error = e as Error; }
    setBusy(null);
    if (error) toast.error(error.message);
    else if (!data?.booked)
      toast.error(ar ? "حجز متعلم آخر هذه الجلسة للتو. اختر جلسة أخرى." : "Another learner just booked this session. Pick another one.");
    else {
      toast.success(ar ? "تم حجز الجلسة. ستجدها في قسم جلساتي." : "Session booked. Find it under My sessions.");
      void load();
    }
  }

  async function cancel(s: Session) {
    if (!userId) return;
    setBusy(s.id);
    let data: { cancelled: boolean } | null = null; let error: Error | null = null;
    try { data = await cancelFn({ data: { sessionId: s.id } }); } catch (e) { error = e as Error; }
    setBusy(null);
    if (error) toast.error(error.message);
    else if (!data?.cancelled)
      toast.error(ar ? "تعذر إلغاء الحجز. حدّث الصفحة وحاول مجدداً." : "Could not cancel. Refresh and try again.");
    else {
      toast.success(ar ? "أُلغي حجزك وأصبحت الجلسة متاحة لغيرك." : "Booking cancelled; the session is open again.");
      void load();
    }
  }

  const now = new Date().toISOString();
  const mine = sessions.filter(
    (s) => mentorBookingState({ status: s.status, scheduledAt: s.scheduled_at, menteeId: s.mentee_id }, userId, now).state === "mine",
  );
  const open = sessions.filter(
    (s) => mentorBookingState({ status: s.status, scheduledAt: s.scheduled_at, menteeId: s.mentee_id }, userId, now).canBook,
  );

  const mentorLabel = (s: Session) => {
    const p = profiles[s.mentor_id];
    if (!p) return ar ? "مرشد مهني" : "Professional mentor";
    return [p.fullName, p.professionalTitle].filter(Boolean).join(" — ") || (ar ? "مرشد مهني" : "Professional mentor");
  };

  const renderSession = (s: Session, isMine: boolean) => {
    const p = profiles[s.mentor_id];
    const state = mentorBookingState(
      { status: s.status, scheduledAt: s.scheduled_at, menteeId: s.mentee_id },
      userId,
      now,
    );
    return (
      <article key={s.id} className="border border-cream/10 rounded-lg p-4 bg-navy/30 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-cream font-medium">{s.topic}</h3>
          <p className="text-gold/90 text-xs mt-0.5">{mentorLabel(s)}</p>
          {p?.bio && <p className="text-cream/50 text-xs mt-1">{p.bio}</p>}
          <p className="text-cream/50 text-xs mt-1">
            {new Date(s.scheduled_at).toLocaleString(ar ? "ar-EG" : "en-GB")} · {s.duration_minutes}{" "}
            {ar ? "دقيقة" : "min"}
            {s.price_credits > 0
              ? ar
                ? ` · السعر المعلن ${s.price_credits} رصيداً (لا يُخصم أي رصيد حالياً خلال مرحلة الإطلاق)`
                : ` · Listed price ${s.price_credits} credits (no credits are deducted during launch)`
              : ar ? " · دون مقابل" : " · Free"}
          </p>
          {isMine && (
            <p className="text-cream/60 text-xs mt-2">
              {s.notes
                ? `${ar ? "ملاحظات المرشد ورابط الاجتماع" : "Mentor notes & meeting link"}: ${s.notes}`
                : ar
                  ? "سيرسل المرشد رابط الاجتماع في ملاحظات الجلسة قبل موعدها؛ راجع هذه الصفحة قبل الموعد."
                  : "The mentor will add the meeting link to the session notes before it starts; check this page beforehand."}
            </p>
          )}
        </div>
        {isMine ? (
          <button
            onClick={() => void cancel(s)}
            disabled={busy === s.id || !state.canCancel}
            className="text-xs px-3 py-2 border border-gold/50 text-gold rounded font-semibold disabled:opacity-50 whitespace-nowrap"
          >
            {ar ? "إلغاء الحجز" : "Cancel booking"}
          </button>
        ) : (
          <button
            onClick={() => void book(s)}
            disabled={busy === s.id}
            className="text-xs px-3 py-2 bg-gold text-navy rounded font-semibold disabled:opacity-50 whitespace-nowrap"
          >
            {ar ? "احجز الجلسة" : "Book"}
          </button>
        )}
      </article>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <GraduationCap className="h-6 w-6 text-gold" /> {ar ? "المرشدون المهنيون" : "Mentor Marketplace"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "احجز جلسة فردية مع خبير محاسبي، ويمكنك إلغاء الحجز قبل الموعد. يساعدك مساعدك الذكي على تحضير أسئلتك قبل الجلسة لتحقيق أقصى استفادة."
          : "Book a 1:1 session with an accounting expert; you can cancel before it starts. Your smart assistant helps you prepare your questions beforehand."}
      </p>

      {mine.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm uppercase tracking-wider text-gold mb-3">{ar ? "جلساتي المحجوزة" : "My sessions"}</h2>
          <div className="grid gap-3">{mine.map((s) => renderSession(s, true))}</div>
        </section>
      )}

      <h2 className="text-sm uppercase tracking-wider text-gold mb-3">{ar ? "الجلسات المتاحة" : "Available sessions"}</h2>
      {open.length === 0 ? (
        <div className="text-cream/60 text-sm border border-cream/10 rounded-lg p-8 text-center">
          <p className="mb-3">
            {ar
              ? "لا توجد جلسات متاحة حالياً. تابع تدريبك من لوحة التحكم، وستظهر الجلسات هنا فور فتحها مع ملف المرشد وموعدها."
              : "No sessions are available yet. Keep training from your dashboard; sessions will appear here with the mentor profile and time as soon as they open."}
          </p>
          <Link to="/dashboard" className="inline-block text-xs px-4 py-2 bg-gold text-navy rounded font-semibold">
            {ar ? "الذهاب إلى لوحة التحكم" : "Go to dashboard"}
          </Link>
        </div>
      ) : (
        <div className="grid gap-3">{open.map((s) => renderSession(s, false))}</div>
      )}
    </div>
  );
}
