import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import { Crown, MessageSquare, Search } from "lucide-react";
import {
  workforceSummary,
  filterWorkforceMembers,
  countOpenWorkTasks,
  type WorkforceChatRow,
  type WorkforceFilter,
} from "@/lib/thin-routes-batch2";

export const Route = createFileRoute("/_authenticated/workforce")({
  head: () => ({ meta: [{ title: "AI Workforce — BMK" }] }),
  component: WorkforcePage,
});

type Member = {
  id: string;
  role_code: string;
  display_name: string;
  title_en: string;
  title_ar: string;
  avatar_url: string | null;
  personality: string | null;
};

const OPENERS: Record<string, { ar: string; en: string }> = {
  CEO: { ar: "ابدأ بعرض ملخص أدائك واطلب أولوية الأسبوع.", en: "Open with your performance summary and ask for the week's priority." },
  CFO: { ar: "اعرض قيداً أو قائمة مالية واطلب مراجعة المستندات الداعمة.", en: "Present an entry or statement and ask for a supporting-documents review." },
  MGR: { ar: "راجع مهمتك الحالية واطلب ملاحظات محددة قبل التسليم.", en: "Review your current task and ask for specific feedback before submitting." },
};

function WorkforcePage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [members, setMembers] = useState<Member[]>([]);
  const [chats, setChats] = useState<WorkforceChatRow[]>([]);
  const [openTasks, setOpenTasks] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<WorkforceFilter>("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    const { data, error: membersError } = await supabase
      .from("ai_workforce")
      .select("id,role_code,display_name,title_en,title_ar,avatar_url,personality")
      .is("virtual_company_id", null)
      .order("role_code");
    if (membersError) {
      setError(true);
      setLoading(false);
      return;
    }
    setMembers((data ?? []) as Member[]);
    const { data: u } = await supabase.auth.getUser();
    if (u.user) {
      const [chatRes, taskRes] = await Promise.all([
        supabase
          .from("workforce_chats")
          .select("role_code,messages,updated_at")
          .eq("user_id", u.user.id),
        supabase.from("work_tasks").select("status").eq("user_id", u.user.id),
      ]);
      if (!chatRes.error) setChats((chatRes.data ?? []) as WorkforceChatRow[]);
      if (!taskRes.error) {
        setOpenTasks(countOpenWorkTasks((taskRes.data ?? []).map((t) => t.status)));
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const summaries = useMemo(
    () =>
      workforceSummary(
        members.map((m) => m.role_code),
        chats,
        new Date().toISOString(),
      ),
    [members, chats],
  );
  const summaryByRole = useMemo(
    () => new Map(summaries.map((s) => [s.roleCode.toUpperCase(), s])),
    [summaries],
  );
  const visible = useMemo(
    () => filterWorkforceMembers(members, summaries, query, filter),
    [members, summaries, query, filter],
  );
  const contacted = summaries.filter((s) => s.presence !== "none").length;

  const filters: Array<{ value: WorkforceFilter; label: string }> = [
    { value: "all", label: ar ? "الكل" : "All" },
    { value: "contacted", label: ar ? "سبق التواصل معهم" : "Contacted" },
    { value: "not-contacted", label: ar ? "لم يبدأ التواصل بعد" : "Not contacted yet" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center gap-3">
        <Crown className="h-7 w-7 text-gold" />
        <div>
          <h1 className="font-display text-3xl text-cream">
            {ar ? "فريق القيادة الذكي" : "AI Executive Workforce"}
          </h1>
          <p className="text-cream/70 text-sm mt-1">
            {ar
              ? "مديرون افتراضيون يتفاعلون معك في الشركة — كل واحد له شخصية وخبرة محددة. يرافقك مساعدك الذكي في إعداد أسئلتك قبل كل اجتماع."
              : "Virtual executives who interact with you — each with a distinct personality and expertise. Your smart assistant helps you prepare before every meeting."}
          </p>
        </div>
      </div>

      {!loading && !error && members.length > 0 && (
        <div className="mb-6 grid sm:grid-cols-3 gap-4 text-sm">
          <div className="rounded-xl border border-gold/30 bg-card/40 p-4">
            <p className="text-cream/60">{ar ? "أعضاء الفريق" : "Team members"}</p>
            <p className="text-cream text-2xl font-display mt-1">{members.length}</p>
          </div>
          <div className="rounded-xl border border-gold/30 bg-card/40 p-4">
            <p className="text-cream/60">{ar ? "سبق التواصل معهم" : "Contacted so far"}</p>
            <p className="text-cream text-2xl font-display mt-1">
              {contacted} / {members.length}
            </p>
          </div>
          <div className="rounded-xl border border-gold/30 bg-card/40 p-4">
            <p className="text-cream/60">{ar ? "مهام عمل غير مكتملة لديك" : "Your open work tasks"}</p>
            <p className="text-cream text-2xl font-display mt-1">{openTasks ?? "—"}</p>
          </div>
        </div>
      )}

      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <label className="relative flex-1">
          <Search className="h-4 w-4 text-cream/50 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ar ? "ابحث بالاسم أو الدور أو المسمى…" : "Search by name, role or title…"}
            className="w-full ps-9 pe-3 py-2 bg-navy/40 border border-cream/15 rounded text-cream"
          />
        </label>
        <div className="flex gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-3 py-2 rounded text-xs border ${
                filter === f.value
                  ? "bg-gold text-navy border-gold font-semibold"
                  : "border-cream/20 text-cream/80 hover:border-gold/50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-cream/60 text-sm">{ar ? "جارٍ تحميل فريق القيادة…" : "Loading the executive team…"}</p>
      ) : error ? (
        <div className="rounded-xl border border-red-400/40 bg-card/40 p-6 text-sm">
          <p className="text-cream">
            {ar ? "تعذّر تحميل فريق القيادة الآن." : "The executive team could not be loaded."}
          </p>
          <button onClick={() => void load()} className="mt-3 px-4 py-2 bg-gold text-navy rounded font-semibold">
            {ar ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-xl border border-gold/30 bg-card/40 p-6 text-sm text-cream/80">
          {ar
            ? "لم يُهيَّأ فريق القيادة لحسابك بعد. ابدأ من لوحة المتابعة لإكمال إعداد شركتك الافتراضية، ثم عد إلى هنا."
            : "Your executive team is not set up yet. Finish your virtual-company setup from the dashboard, then return here."}{" "}
          <Link to="/dashboard" className="text-gold hover:underline">
            {ar ? "الانتقال إلى لوحة المتابعة" : "Go to the dashboard"}
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <p className="text-cream/70 text-sm">
          {ar
            ? "لا توجد نتائج مطابقة لبحثك أو للتصفية الحالية. جرّب تعديل البحث أو اختيار «الكل»."
            : "No members match your search or filter. Adjust the search or choose “All”."}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((m) => {
            const s = summaryByRole.get(m.role_code.toUpperCase());
            const opener = OPENERS[m.role_code.toUpperCase()];
            return (
              <div key={m.id} className="rounded-xl border border-gold/30 bg-card/40 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="h-12 w-12 rounded-full bg-gold/20 flex items-center justify-center text-gold font-display text-lg">
                    {m.display_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold/10 text-gold border border-gold/30">
                    {m.role_code}
                  </span>
                </div>
                <h3 className="font-display text-cream text-lg">{m.display_name}</h3>
                <p className="text-gold text-sm mt-0.5">{ar ? m.title_ar : m.title_en}</p>
                {m.personality && <p className="text-cream/60 text-xs mt-2 italic">{m.personality}</p>}
                <div className="mt-3 text-xs text-cream/70 space-y-1">
                  {s && s.presence !== "none" ? (
                    <>
                      <p>
                        <span className={s.presence === "recent" ? "text-emerald-300" : "text-cream/50"}>
                          ●{" "}
                          {s.presence === "recent"
                            ? ar ? "تواصل حديث خلال أسبوع" : "Contacted within a week"
                            : ar ? "آخر تواصل منذ أكثر من أسبوع" : "Last contact over a week ago"}
                        </span>
                      </p>
                      <p>
                        {ar
                          ? `${s.messageCount} رسالة في محادثتكما، منها ${s.userMessageCount} منك.`
                          : `${s.messageCount} messages in your conversation, ${s.userMessageCount} from you.`}
                      </p>
                      {s.lastAt && (
                        <p>
                          {ar ? "آخر تفاعل: " : "Last interaction: "}
                          {new Date(s.lastAt).toLocaleDateString(ar ? "ar-EG" : "en-GB")}
                        </p>
                      )}
                    </>
                  ) : (
                    <p>{ar ? "لم تبدأ محادثة معه بعد." : "No conversation started yet."}</p>
                  )}
                  {opener && <p className="text-cream/50">{ar ? opener.ar : opener.en}</p>}
                </div>
                <Link
                  to="/workforce/$role"
                  params={{ role: m.role_code }}
                  className="mt-4 inline-flex items-center gap-1 text-xs text-gold hover:underline"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  {s && s.presence !== "none"
                    ? ar ? "متابعة المحادثة" : "Continue conversation"
                    : ar ? "بدء محادثة مباشرة" : "Start a 1:1 chat"}
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
