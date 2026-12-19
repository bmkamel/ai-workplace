import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { askPublicAssistant } from "@/lib/public-assistant.functions";
import { PUBLIC_AI_LIMITS } from "@/lib/ai-access-policy";
import { plainAnswerText } from "@/lib/plain-answer";

/**
 * Public «مساعدك الذكي» for general inquiries before registration.
 * Starts collapsed, stays viewport-bounded on mobile, single question at a
 * time, nothing stored. Signed-in learners use the full assistant inside
 * the journey; this widget only answers general questions within limits.
 */
function sessionId(): string {
  try {
    const existing = window.localStorage.getItem("bmk:public-ai-session");
    if (existing && /^[0-9a-f-]{36}$/i.test(existing)) return existing;
    const id = crypto.randomUUID();
    window.localStorage.setItem("bmk:public-ai-session", id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function PublicAssistant() {
  const { lang } = useLang();
  const ask = useServerFn(askPublicAssistant);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ar = lang === "ar";

  async function submit() {
    const text = message.trim();
    if (text.length < 2 || busy) return;
    setBusy(true);
    setAnswer(null);
    try {
      const res = await ask({ data: { message: text, lang, sessionId: sessionId() } });
      setAnswer(res.answer);
    } catch {
      setAnswer(
        ar
          ? "تعذّر إرسال السؤال الآن. حاول مرة أخرى بعد قليل."
          : "Your question could not be sent right now. Please try again shortly.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-4 end-4 z-40 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-navy-deep shadow-lg hover:bg-gold-soft"
        aria-label={ar ? "افتح مساعدك الذكي" : "Open your smart assistant"}
      >
        {ar ? "مساعدك الذكي" : "Your smart assistant"}
      </button>
    );
  }

  return (
    <section
      className="fixed bottom-4 end-4 z-40 flex max-h-[min(32rem,calc(100dvh-2rem))] w-[min(22rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto rounded-2xl border border-border bg-background p-4 shadow-xl"
      aria-label={ar ? "مساعدك الذكي للاستفسارات العامة" : "Your smart assistant for general inquiries"}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{ar ? "مساعدك الذكي" : "Your smart assistant"}</h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:text-foreground"
          aria-label={ar ? "إغلاق" : "Close"}
        >
          ✕
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        {ar
          ? `اسأل عن المنصة والرحلة والمهن المحاسبية والمالية. حد الأسئلة العامة ${PUBLIC_AI_LIMITS.perIpPerDay} يومياً، ولا تشارك بيانات شخصية هنا.`
          : `Ask about the platform, the journey and accounting/finance careers. General questions are limited to ${PUBLIC_AI_LIMITS.perIpPerDay} per day; do not share personal data here.`}
      </p>
      <label className="sr-only" htmlFor="public-ai-message">
        {ar ? "سؤالك" : "Your question"}
      </label>
      <textarea
        id="public-ai-message"
        value={message}
        onChange={(e) => setMessage(e.target.value.slice(0, PUBLIC_AI_LIMITS.maxMessageChars))}
        rows={3}
        className="min-h-24 w-full resize-y rounded-md border border-border bg-background px-3 py-2.5 text-base leading-6 text-foreground placeholder:text-muted-foreground sm:text-sm"
        placeholder={ar ? "اكتب سؤالك العام…" : "Write your general question…"}
      />
      <button
        type="button"
        onClick={submit}
        disabled={busy || message.trim().length < 2}
        className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep disabled:opacity-50"
      >
        {busy ? (ar ? "جارٍ الإجابة…" : "Answering…") : ar ? "اسأل" : "Ask"}
      </button>
      {answer ? (
        <div className="whitespace-pre-wrap rounded-md bg-muted p-3 text-sm" role="status">
          {plainAnswerText(answer)}
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground">
        {ar ? "داخل الرحلة المجانية يدعمك الذكاء الاصطناعي بحدود أوسع. " : "Inside the free journey, AI supports you with wider limits. "}
        <Link to="/auth" className="font-semibold underline">
          {ar ? "سجّل مجاناً" : "Register free"}
        </Link>
        {" · Powered by AI"}
      </p>
    </section>
  );
}
