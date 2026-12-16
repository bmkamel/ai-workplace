import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, Plus, Trash2, Bot, Loader2, Mic, Square, Volume2, VolumeX } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AiQuotaBadge } from "@/components/AiQuotaBadge";
import { isDailyLimitError } from "@/lib/ai-quota-status";
import {
  listAgents,
  listConversations,
  getConversation,
  sendMessage,
  deleteConversation,
} from "@/lib/assistant.functions";
import { transcribeAudio } from "@/lib/transcribe.functions";
import { TTSReader } from "@/components/tts/TTSReader";
import { useTTS } from "@/lib/use-tts";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({ meta: [
    { title: "BMK AI Accounting Assistant | المساعد المحاسبي" },
    { name: "description", content: "Private conversations with BMK accounting and career agents." },
    { property: "og:title", content: "BMK AI Accounting Assistant" },
    { property: "og:description", content: "Accounting guidance and career coaching in Arabic and English." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: AssistantPage,
});

type Agent = { id: string; slug: string; name_en: string; name_ar: string; description: string | null; persona: string | null };
type Conv = { id: string; title: string; agent_id: string | null; updated_at: string };
type Msg = { id: string; role: "user" | "assistant" | "system"; content: string; created_at?: string; model?: string | null };

function AssistantPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const fetchAgents = useServerFn(listAgents);
  const fetchConversations = useServerFn(listConversations);
  const fetchConversation = useServerFn(getConversation);
  const send = useServerFn(sendMessage);
  const [quotaTick, setQuotaTick] = useState(0);
  const [limitReached, setLimitReached] = useState(false);
  const removeConversation = useServerFn(deleteConversation);
  const [loadError, setLoadError] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  const conversationRequest = useRef(0);

  const [agents, setAgents] = useState<Agent[]>([]);
  const [conversations, setConversations] = useState<Conv[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingConv, setLoadingConv] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("bmk_assistant_autospeak") !== "0";
  });
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const { speak, stop: stopTTS } = useTTS({ language: ar ? "ar" : "en" });

  const endRef = useRef<HTMLDivElement | null>(null);

  // initial load
  useEffect(() => {
    let cancelled = false;
    setInitialLoading(true); setLoadError(false);
    (async () => {
      try {
        const [ag, cv] = await Promise.all([fetchAgents(), fetchConversations()]);
        if (cancelled) return;
        setAgents(ag);
        setConversations(cv);
        if (!activeAgentId && ag.length) setActiveAgentId(ag[0].id);
      } catch (e) {
        if (!cancelled) { setLoadError(true); toast.error((e as Error).message); }
      } finally { if (!cancelled) setInitialLoading(false); }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retry]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function openConversation(id: string) {
    if (sending) return;
    const request = ++conversationRequest.current;
    setLoadingConv(true);
    try {
      const { conversation, messages: msgs } = await fetchConversation({ data: { conversationId: id } });
      if (request !== conversationRequest.current) return;
      setActiveConvId(conversation.id);
      if (conversation.agent_id) setActiveAgentId(conversation.agent_id);
      setMessages(msgs as Msg[]);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      if (request === conversationRequest.current) setLoadingConv(false);
    }
  }

  function newChat() {
    if (sending) return;
    conversationRequest.current++;
    setLoadingConv(false);
    setActiveConvId(null);
    setMessages([]);
    setInput("");
  }

  async function removeConv(id: string) {
    if (sending) return;
    if (!confirm(ar ? "حذف المحادثة؟" : "Delete this conversation?")) return;
    try {
      await removeConversation({ data: { conversationId: id } });
      setConversations((c) => c.filter((x) => x.id !== id));
      if (activeConvId === id) newChat();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function onSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!input.trim() || !activeAgentId || sending || loadingConv) return;
    const text = input.trim();
    setInput("");
    const optimistic: Msg = { id: `tmp-${Date.now()}`, role: "user", content: text };
    setMessages((m) => [...m, optimistic]);
    setSending(true);
    try {
      const res = await send({
        data: { conversationId: activeConvId ?? undefined, agentId: activeAgentId, message: text },
      });
      setActiveConvId(res.conversationId);
      setMessages((m) => [...m, res.message]);
      setQuotaTick((n) => n + 1);
      if (autoSpeak && res.message.content) {
        speak(res.message.content).catch(() => {});
      }
      // refresh sidebar
      try {
        const cv = await fetchConversations();
        setConversations(cv);
      } catch {
        // The message is already saved: a sidebar refresh failure must not
        // restore its input and invite the user to send the same message twice.
        toast.error(ar ? "تم حفظ الرد، لكن تعذر تحديث قائمة المحادثات." : "Reply saved, but the conversation list could not refresh.");
      }
    } catch (e) {
      // A reached AI limit is shown as a lasting state in the chat, not only as a toast.
      if (isDailyLimitError((e as Error).message)) setLimitReached(true);
      else toast.error((e as Error).message);
      setMessages((m) => m.filter((x) => x.id !== optimistic.id));
      setInput(text);
    } finally {
      setSending(false);
    }
  }

  function toggleAutoSpeak() {
    setAutoSpeak((v) => {
      const next = !v;
      if (typeof window !== "undefined") localStorage.setItem("bmk_assistant_autospeak", next ? "1" : "0");
      if (!next) stopTTS();
      return next;
    });
  }

  async function startRecording() {
    if (recording || transcribing) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mime });
        if (blob.size < 1024) { toast.error(ar ? "التسجيل قصير جداً" : "Recording too short"); return; }
        setTranscribing(true);
        try {
          const buf = await blob.arrayBuffer();
          const bytes = new Uint8Array(buf);
          let binary = "";
          for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
          const base64 = btoa(binary);
          const { text } = await transcribeAudio({ data: { audioBase64: base64, mime, language: ar ? "ar" : "en" } });
          if (text) setInput((prev) => (prev ? prev + " " : "") + text);
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setTranscribing(false);
        }
      };
      mediaRecorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch (e) {
      toast.error(ar ? "تعذّر الوصول للميكروفون" : "Microphone access denied");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }

  const activeAgent = agents.find((a) => a.id === activeAgentId);

  return (
    <div className="min-h-screen bg-background text-foreground" dir={ar ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{ar ? "مساعد BMK الذكي" : "BMK AI Assistant"}</h1>
            <p className="text-sm text-muted-foreground">
              {ar ? "تحدث مع 24 وكيل خبير في المحاسبة، التدقيق، الضرائب، الموارد البشرية والمزيد." : "Chat with 24 expert agents across accounting, audit, tax, HR and more."}
            </p>
          </div>
        </div>

        {initialLoading && <p role="status" className="mb-4 text-sm text-muted-foreground">{ar ? "جارٍ تحميل المحادثات…" : "Loading conversations…"}</p>}
        {loadError && <div role="alert" className="mb-4 text-sm text-destructive">{ar ? "تعذر تحميل المحادثات." : "Could not load conversations."}<Button variant="outline" className="ms-2" onClick={() => setRetry((v) => v + 1)}>{ar ? "إعادة المحاولة" : "Retry"}</Button></div>}
        {!initialLoading && !loadError && !agents.length && <p className="mb-4 text-sm text-muted-foreground">{ar ? "لا يوجد وكلاء متاحون الآن." : "No agents are available right now."}</p>}
        <div className="grid grid-cols-12 gap-4 md:h-[78vh]">
          {/* Sidebar */}
          <aside className="col-span-12 md:col-span-3 flex flex-col rounded-xl border border-border bg-card overflow-hidden">
            <button
              onClick={newChat}
              className="m-3 flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-medium hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              {ar ? "محادثة جديدة" : "New chat"}
            </button>
            <div className="px-3 pb-2 text-xs uppercase tracking-wide text-muted-foreground">
              {ar ? "الوكلاء" : "Agents"}
            </div>
            <div className="px-3 max-h-44 overflow-y-auto space-y-1 pb-3 border-b border-border">
              {agents.map((a) => (
                <button
                  key={a.id}
                  onClick={() => { if (!sending) setActiveAgentId(a.id); }}
                  disabled={sending}
                  className={`w-full text-start text-sm rounded-md px-2 py-1.5 transition ${
                    activeAgentId === a.id ? "bg-primary/10 text-primary" : "hover:bg-muted/60"
                  }`}
                  title={a.description ?? ""}
                >
                  <div className="flex items-center gap-2">
                    <Bot className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{ar ? a.name_ar : a.name_en}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-3 pt-3 pb-2 text-xs uppercase tracking-wide text-muted-foreground">
              {ar ? "السجل" : "History"}
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
              {conversations.length === 0 && (
                <div className="text-xs text-muted-foreground px-1 py-2">{ar ? "لا توجد محادثات بعد." : "No conversations yet."}</div>
              )}
              {conversations.map((c) => (
                <div
                  key={c.id}
                  className={`group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm cursor-pointer ${
                    activeConvId === c.id ? "bg-primary/10 text-primary" : "hover:bg-muted/60"
                  }`}
                  onClick={() => openConversation(c.id)}
                >
                  <span className="flex-1 truncate">{c.title || (ar ? "محادثة" : "Chat")}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeConv(c.id); }}
                    className="opacity-0 group-hover:opacity-100 transition text-muted-foreground hover:text-destructive"
                    aria-label="delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </aside>

          {/* Chat */}
          <section className="col-span-12 md:col-span-9 min-h-[65dvh] flex flex-col rounded-xl border border-border bg-card overflow-hidden">
            <header className="px-4 py-3 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-primary" />
                <div className="text-sm font-medium">
                  {activeAgent ? (ar ? activeAgent.name_ar : activeAgent.name_en) : (ar ? "اختر وكيلاً" : "Pick an agent")}
                </div>
              </div>
              {activeAgent?.persona && (
                <div className="text-xs text-muted-foreground hidden md:block max-w-md truncate">{activeAgent.persona}</div>
              )}
              <button
                type="button"
                onClick={toggleAutoSpeak}
                title={ar ? "نطق الردود تلقائياً" : "Auto-speak replies"}
                className={`ms-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${autoSpeak ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}
              >
                {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                {ar ? (autoSpeak ? "نطق تلقائي" : "صامت") : (autoSpeak ? "Auto voice" : "Muted")}
              </button>
            </header>
            <div className="px-4 py-2 border-b border-border">
              <AiQuotaBadge ar={ar} refreshKey={quotaTick} forceLimit={limitReached} detailed />
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingConv && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> {ar ? "تحميل..." : "Loading..."}
                </div>
              )}
              {!loadingConv && messages.length === 0 && (
                <div className="h-full grid place-items-center text-center text-sm text-muted-foreground">
                  <div>
                    <Sparkles className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p>{ar ? "اطرح سؤالاً لبدء المحادثة." : "Ask a question to start the conversation."}</p>
                  </div>
                </div>
              )}
              {messages.filter((m) => m.role !== "system").map((m) => (
                <div key={m.id} className={`flex ${m.role === "user" ? (ar ? "justify-start" : "justify-end") : (ar ? "justify-end" : "justify-start")}`}>
                  <div className={`max-w-[80%] flex items-start gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
                        m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.role === "assistant" && (
                      <TTSReader text={m.content} language={ar ? "ar" : "en"} />
                    )}
                  </div>
                </div>
              ))}
              {sending && (
                <div className={`flex ${ar ? "justify-end" : "justify-start"}`}>
                  <div className="bg-muted rounded-2xl px-4 py-2.5 text-sm flex items-center gap-2">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {ar ? "يفكر..." : "Thinking..."}
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            <form onSubmit={onSend} className="p-3 border-t border-border flex items-end gap-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void onSend(); }
                }}
                maxLength={8000}
                rows={2}
                placeholder={ar ? "اكتب رسالتك..." : "Type your message..."}
                className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                disabled={sending || loadingConv || !activeAgentId}
              />
              <button
                type="button"
                onClick={recording ? stopRecording : startRecording}
                disabled={transcribing || sending || !activeAgentId}
                title={recording ? (ar ? "إيقاف التسجيل" : "Stop recording") : (ar ? "تسجيل صوتي" : "Voice input")}
                className={`rounded-lg px-3 py-2 text-sm font-medium flex items-center gap-1.5 transition ${
                  recording ? "bg-red-500 text-white animate-pulse" : "bg-muted text-foreground hover:bg-muted/80"
                } disabled:opacity-50`}
              >
                {transcribing ? <Loader2 className="h-4 w-4 animate-spin" /> : recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                type="submit"
                disabled={sending || loadingConv || !input.trim() || !activeAgentId}
                className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium disabled:opacity-50 hover:opacity-90 flex items-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                {ar ? "إرسال" : "Send"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
