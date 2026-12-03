import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import ReactMarkdown from "react-markdown";
import { Loader2, MessageCircleQuestion, Send, Trash2, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLang } from "@/i18n/LanguageProvider";
import { askAppAssistant, clearAppAssistant, getAppAssistant } from "@/lib/app-assistant.functions";

type Chat = { id: string; role: "user" | "assistant"; content: string };

/**
 * Floating "Ask about BMK" helper: one conversation per signed-in learner,
 * stored in the database and grounded in the platform facts module.
 * Starts collapsed and stays inside the viewport so it never blocks a workflow.
 */
export function AppAssistantWidget() {
  const { session, loading } = useAuth();
  const { lang, dir } = useLang();
  const ar = lang === "ar";

  const load = useServerFn(getAppAssistant);
  const ask = useServerFn(askAppAssistant);
  const clear = useServerFn(clearAppAssistant);

  const [open, setOpen] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const loadedRef = useRef(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Restore the saved conversation once, the first time the panel is opened.
  useEffect(() => {
    if (!open || !session || loadedRef.current) return;
    loadedRef.current = true;
    let cancelled = false;
    setLoadingHistory(true);
    load()
      .then((state) => {
        if (cancelled) return;
        setChats(
          (state?.messages ?? []).map((m) => ({
            id: m.id,
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        );
      })
      .catch(() => {
        if (!cancelled) setError(ar ? "تعذّر تحميل المحادثة." : "Could not load your conversation.");
      })
      .finally(() => {
        setLoadingHistory(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, session, load, ar]);

  // Focus the composer when the panel opens; close on Escape.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chats, busy]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    setError("");
    setBusy(true);
    setInput("");
    setChats((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", content: text }]);
    try {
      const res = await ask({ data: { message: text, lang } });
      if (res?.ok) {
        setChats((prev) => [
          ...prev,
          { id: res.assistantMessage?.id ?? `a-${Date.now()}`, role: "assistant", content: res.reply },
        ]);
      } else {
        setError(res?.message || (ar ? "تعذّر الحصول على رد." : "Could not get an answer."));
      }
    } catch {
      setError(ar ? "تعذّر الاتصال بالمساعد. حاول مرة أخرى." : "Could not reach the assistant. Please retry.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }, [input, busy, ask, lang, ar]);

  const reset = useCallback(async () => {
    if (busy) return;
    setError("");
    try {
      await clear();
      setChats([]);
      setInput("");
    } catch {
      setError(ar ? "تعذّر بدء محادثة جديدة." : "Could not start a new conversation.");
    } finally {
      inputRef.current?.focus();
    }
  }, [busy, clear, ar]);

  if (loading || !session) return null;

  const copy = {
    open: ar ? "اسأل عن BMK" : "Ask about BMK",
    title: ar ? "مساعد المنصة" : "Platform assistant",
    hint: ar
      ? "اسأل عن الميزات، الصفحات، الأسعار أو الشهادات."
      : "Ask about features, pages, pricing or certificates.",
    placeholder: ar ? "اكتب سؤالك هنا…" : "Type your question…",
    send: ar ? "إرسال" : "Send",
    close: ar ? "إغلاق" : "Close",
    newChat: ar ? "محادثة جديدة" : "New conversation",
    empty: ar ? "ابدأ بسؤال مثل: ما هي الخطة المجانية؟" : "Try: what is included in the free plan?",
    thinking: ar ? "يكتب…" : "Writing…",
    failed: ar ? "فشل الإرسال" : "Send failed",
  };

  return (
    <div dir={dir} className="pointer-events-none fixed bottom-4 z-50 flex flex-col items-end gap-3 max-sm:bottom-3 max-sm:end-3 max-sm:start-3 sm:end-6 sm:bottom-6">
      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={copy.title}
          aria-modal="false"
          className="pointer-events-auto flex h-[min(70dvh,560px)] w-full max-w-[380px] flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/95 shadow-2xl backdrop-blur"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-navy-deep/60 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-cream">{copy.title}</p>
              <p className="truncate text-[11px] text-cream/60">{copy.hint}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={reset}
                disabled={busy}
                aria-label={copy.newChat}
                title={copy.newChat}
                className="rounded-md p-2 text-cream/70 transition hover:bg-white/10 hover:text-cream disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.close}
                title={copy.close}
                className="rounded-md p-2 text-cream/70 transition hover:bg-white/10 hover:text-cream"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {loadingHistory && <p className="text-xs text-cream/60">{ar ? "جارٍ التحميل…" : "Loading…"}</p>}
            {!loadingHistory && chats.length === 0 && <p className="text-xs text-cream/60">{copy.empty}</p>}
            {chats.map((c) => (
              <div key={c.id} className={c.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    c.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-ee-sm bg-gold px-3 py-2 text-sm leading-relaxed text-navy-deep"
                      : "max-w-[85%] rounded-2xl rounded-es-sm border border-border/60 bg-background/80 px-3 py-2 text-sm leading-relaxed text-cream"
                  }
                >
                  {c.role === "assistant" ? (
                    <div dir="auto" className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-a:text-gold">
                      <ReactMarkdown>{c.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p dir="auto" className="whitespace-pre-wrap break-words">{c.content}</p>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex justify-start">
                <p className="inline-flex items-center gap-2 rounded-2xl rounded-es-sm border border-border/60 bg-background/80 px-3 py-2 text-xs text-cream/70">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                  {copy.thinking}
                </p>
              </div>
            )}
            {error && (
              <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-border/60 px-3 py-3">
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void send();
                  }
                }}
                rows={2}
                maxLength={4000}
                aria-label={copy.placeholder}
                placeholder={copy.placeholder}
                className="min-h-[44px] flex-1 resize-none rounded-xl border border-border/60 bg-background/70 px-3 py-2 text-sm text-cream outline-none placeholder:text-cream/40 focus:border-gold/60"
              />
              <button
                type="button"
                onClick={() => void send()}
                disabled={busy || !input.trim()}
                aria-label={copy.send}
                title={copy.send}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold text-navy-deep transition hover:bg-gold-soft disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={copy.open}
        className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-semibold text-navy-deep shadow-xl transition hover:bg-gold-soft"
      >
        <MessageCircleQuestion className="h-5 w-5" aria-hidden />
        <span className="max-sm:hidden">{copy.open}</span>
      </button>
    </div>
  );
}
