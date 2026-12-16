import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CalendarClock, CheckCircle2, ClipboardList, Users } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { VIRTUAL_COLLEAGUES } from "@/data/virtual-colleagues";
import {
  MEETING_TEMPLATES,
  colleagueName,
  type MeetingKind,
} from "@/lib/meeting-memory";
import {
  completeMeetingAction,
  getMeetingMemory,
  holdMeeting,
} from "@/lib/meeting-memory.functions";

type MemoryData = Awaited<ReturnType<typeof getMeetingMemory>>;

/**
 * Meetings with minutes/action items, colleague memory and manager
 * follow-up. Deterministic templates + stored records — no paid AI call.
 * Colleagues open agenda items by recalling their open/overdue items and
 * past decisions; the manager escalates overdue action items.
 */
export function MeetingsPanel() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchMemory = useServerFn(getMeetingMemory);
  const submitMeeting = useServerFn(holdMeeting);
  const completeAction = useServerFn(completeMeetingAction);

  const [data, setData] = useState<MemoryData | null>(null);
  const [kind, setKind] = useState<MeetingKind>("standup");
  const [inMeeting, setInMeeting] = useState(false);
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [lastMinutes, setLastMinutes] = useState<{ ar: string; en: string }[] | null>(null);

  const reload = useCallback(async () => {
    try {
      const d = await fetchMemory({} as never);
      setData(d);
      setKind((prev) => (d.meetings.length ? prev : d.followUp.suggestedKind));
    } catch {
      /* panel stays in deterministic empty state */
    }
  }, [fetchMemory]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const template = MEETING_TEMPLATES.find((t) => t.kind === kind)!;
  const allDecided = template.agenda.every((item) => decisions[item.id]);

  async function finishMeeting() {
    if (!allDecided || busy) return;
    setBusy(true);
    try {
      const result = await submitMeeting({
        data: {
          instanceId: crypto.randomUUID(),
          kind,
          decisions: template.agenda.map((item) => ({
            itemId: item.id,
            optionId: decisions[item.id],
          })),
          confirmedItemIds: template.agenda
            .filter((item) => confirmed[item.id] !== false)
            .map((item) => item.id),
        },
      } as never);
      setLastMinutes(result.minutes);
      setInMeeting(false);
      setDecisions({});
      setConfirmed({});
      toast.success(ar ? "حُفظ محضر الاجتماع وبنود العمل" : "Minutes and action items saved");
      await reload();
    } catch {
      toast.error(ar ? "تعذر حفظ الاجتماع" : "Could not save the meeting");
    } finally {
      setBusy(false);
    }
  }

  async function markDone(actionId: string) {
    setBusy(true);
    try {
      await completeAction({ data: { actionId } } as never);
      toast.success(ar ? "أُغلق بند العمل" : "Action item closed");
      await reload();
    } catch {
      toast.error(ar ? "تعذر إغلاق البند" : "Could not close the item");
    } finally {
      setBusy(false);
    }
  }

  const followUp = data?.followUp;
  const levelStyle =
    followUp?.level === "escalate"
      ? "border-red-400/60 bg-red-400/10"
      : followUp?.level === "watch"
        ? "border-gold/60 bg-gold/10"
        : "border-border/50 bg-card/30";

  return (
    <section className="mb-6 rounded-2xl border border-border/50 bg-card/30 p-5">
      <div className="flex items-center gap-2 text-gold mb-1">
        <Users className="h-5 w-5" />
        <h2 className="font-display text-lg text-cream">
          {ar ? "اجتماعاتك وذاكرة زملائك" : "Your meetings & colleague memory"}
        </h2>
      </div>
      <p className="text-xs text-cream/55 mb-3">
        {ar
          ? "اجتماعات بمحاضر وبنود عمل يتذكرها زملاؤك الافتراضيون ويتابعها مديرك. محاكاة حتمية بلا تكلفة ذكاء اصطناعي."
          : "Meetings with minutes and action items your virtual colleagues remember and your manager follows up. Deterministic simulation, no AI cost."}
      </p>

      {followUp && (
        <div className={`rounded-lg border p-3 mb-4 ${levelStyle}`}>
          <div className="text-xs font-semibold text-gold mb-1">
            {ar ? "متابعة مديرك" : "Manager follow-up"}
          </div>
          <p className="text-sm text-cream/90">{ar ? followUp.message.ar : followUp.message.en}</p>
        </div>
      )}

      {data && data.openActions.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-gold mb-2">
            <ClipboardList className="h-4 w-4" />
            <h3 className="text-sm font-semibold text-cream">
              {ar ? "بنود عمل مفتوحة من اجتماعات سابقة" : "Open action items from past meetings"}
            </h3>
          </div>
          <ul className="grid gap-2">
            {data.openActions.map((a) => (
              <li
                key={a.actionId}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-border/40 bg-card/40 px-3 py-2 text-sm text-cream/85"
              >
                <span className="flex-1 min-w-48">{ar ? a.title.ar : a.title.en}</span>
                <span className="text-xs text-cream/55">
                  {ar ? colleagueName(a.ownerId).ar : colleagueName(a.ownerId).en} ·{" "}
                  {new Date(a.dueAt).toLocaleDateString(ar ? "ar" : "en")}
                </span>
                {a.status === "overdue" && (
                  <span className="text-xs font-semibold text-red-300">
                    {ar ? "متأخر" : "Overdue"}
                  </span>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void markDone(a.actionId)}
                  className="inline-flex items-center gap-1 rounded-md border border-gold/50 px-2 py-1 text-xs text-gold hover:bg-gold/10 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {ar ? "أنجزته" : "Mark done"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!inMeeting && (
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <CalendarClock className="h-4 w-4 text-gold" />
          {MEETING_TEMPLATES.map((t) => (
            <button
              key={t.kind}
              type="button"
              onClick={() => setKind(t.kind)}
              className={`rounded-md border px-3 py-1.5 text-xs ${
                kind === t.kind
                  ? "border-gold bg-gold/15 text-cream"
                  : "border-border/50 text-cream/70 hover:border-gold/60"
              }`}
            >
              {ar ? t.title.ar : t.title.en} · {t.durationMin} {ar ? "د" : "min"}
              {followUp?.suggestedKind === t.kind && (
                <span className="text-gold"> · {ar ? "يقترحه مديرك" : "manager suggests"}</span>
              )}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setInMeeting(true)}
            className="rounded-md bg-gold px-4 py-1.5 text-xs font-semibold text-navy-deep"
          >
            {ar ? "ابدأ الاجتماع" : "Start meeting"}
          </button>
        </div>
      )}

      {inMeeting && (
        <div className="grid gap-4 mb-4">
          {template.agenda.map((item, idx) => {
            const speaker = VIRTUAL_COLLEAGUES.find((c) => c.id === item.speakerId);
            const recall = data?.recalls[item.speakerId];
            return (
              <div key={item.id} className="rounded-lg border border-border/40 bg-card/40 p-3">
                <div className="text-sm font-semibold text-cream">
                  {idx + 1}. {ar ? item.topic.ar : item.topic.en}
                  <span className="text-xs font-normal text-gold">
                    {" "}— {speaker ? (ar ? speaker.name.ar : speaker.name.en) : item.speakerId}
                  </span>
                </div>
                {recall && (
                  <p className="text-xs text-gold/90 mt-1">
                    {ar ? recall.ar : recall.en}
                  </p>
                )}
                <p className="text-sm text-cream/80 mt-1">{ar ? item.statement.ar : item.statement.en}</p>
                <div className="grid gap-1.5 mt-2">
                  {item.options.map((option) => (
                    <label
                      key={option.id}
                      className={`flex items-start gap-2 rounded-md border px-3 py-2 text-sm cursor-pointer ${
                        decisions[item.id] === option.id
                          ? "border-gold bg-gold/10 text-cream"
                          : "border-border/40 text-cream/75"
                      }`}
                    >
                      <input
                        type="radio"
                        name={item.id}
                        checked={decisions[item.id] === option.id}
                        onChange={() =>
                          setDecisions((prev) => ({ ...prev, [item.id]: option.id }))
                        }
                        className="mt-1"
                      />
                      <span>{ar ? option.label.ar : option.label.en}</span>
                    </label>
                  ))}
                </div>
                <label className="flex items-start gap-2 mt-2 text-xs text-cream/70 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={confirmed[item.id] !== false}
                    onChange={(e) =>
                      setConfirmed((prev) => ({ ...prev, [item.id]: e.target.checked }))
                    }
                    className="mt-0.5"
                  />
                  <span>
                    {ar ? "بند عمل: " : "Action item: "}
                    {ar ? item.action.title.ar : item.action.title.en}
                    {" ("}
                    {ar ? colleagueName(item.action.ownerId).ar : colleagueName(item.action.ownerId).en}
                    {" · "}
                    {item.action.dueDays} {ar ? "يوم" : "days"}
                    {")"}
                  </span>
                </label>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!allDecided || busy}
              onClick={() => void finishMeeting()}
              className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50"
            >
              {ar ? "إنهاء الاجتماع وحفظ المحضر" : "Finish meeting & save minutes"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setInMeeting(false)}
              className="rounded-md border border-border/50 px-4 py-2 text-sm text-cream/75"
            >
              {ar ? "إلغاء" : "Cancel"}
            </button>
            {!allDecided && (
              <span className="text-xs text-cream/55 self-center">
                {ar ? "اختر قراراً لكل بند جدول أعمال" : "Pick a decision for every agenda item"}
              </span>
            )}
          </div>
        </div>
      )}

      {lastMinutes && (
        <div className="rounded-lg border border-gold/40 bg-gold/5 p-3 mb-4">
          <h3 className="text-sm font-semibold text-cream mb-2">
            {ar ? "محضر الاجتماع" : "Meeting minutes"}
          </h3>
          <ul className="grid gap-1 text-sm text-cream/85">
            {lastMinutes.map((m, i) => (
              <li key={i}>• {ar ? m.ar : m.en}</li>
            ))}
          </ul>
        </div>
      )}

      {data && data.meetings.length > 0 && (
        <div className="text-xs text-cream/60">
          {ar
            ? `اجتماعات محفوظة: ${data.meetings.length} · آخر اجتماع: ${new Date(data.meetings[0].heldAt).toLocaleDateString("ar")} · درجة قراراته ${data.meetings[0].score}/100 (درجة محاكاة، ليست اعتماداً)`
            : `Saved meetings: ${data.meetings.length} · last: ${new Date(data.meetings[0].heldAt).toLocaleDateString("en")} · decision score ${data.meetings[0].score}/100 (simulation score, not a credential)`}
        </div>
      )}
    </section>
  );
}
