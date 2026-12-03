import { createFileRoute, Link } from "@tanstack/react-router";
import { toastAiError } from "@/lib/ai-errors";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useLang } from "@/i18n/LanguageProvider";
import { getWorkforceChat, sendWorkforceMessage } from "@/lib/workforce-chat.functions";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

export const Route = createFileRoute("/_authenticated/workforce/$role")({
  component: WorkforceChatPage,
});

type Msg = { role: "user" | "assistant" | "system"; content: string };

function WorkforceChatPage() {
  const { role } = Route.useParams();
  const { lang } = useLang(); const ar = lang === "ar";
  const [persona, setPersona] = useState<{ display_name: string; title_en: string; title_ar: string; personality: string | null } | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const get = useServerFn(getWorkforceChat);
  const send = useServerFn(sendWorkforceMessage);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { (async () => {
    const { data } = await supabase.from("ai_workforce")
      .select("display_name,title_en,title_ar,personality")
      .eq("role_code", role.toUpperCase()).is("virtual_company_id", null).maybeSingle();
    setPersona(data as typeof persona);
    const r = await get({ data: { roleCode: role } });
    setMessages(r.messages as Msg[]);
  })(); }, [role, get]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function submit() {
    const text = input.trim(); if (!text || busy) return;
    setBusy(true);
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    try {
      const r = await send({ data: { roleCode: role, message: text, lang: ar ? "ar" : "en" } });
      setMessages(r.messages as Msg[]);
    } catch (e) { toastAiError(e, lang, () => submit()); } finally { setBusy(false); }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-4rem)]">
      <Link to="/workforce" className="text-cream/60 hover:text-gold text-sm inline-flex items-center gap-1 mb-3">
        <ArrowLeft className="h-4 w-4" />{ar ? "كل فريق القيادة" : "All Executives"}
      </Link>
      <div className="rounded-xl border border-gold/30 bg-card/40 p-4 mb-3">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-gold/20 flex items-center justify-center text-gold font-display">{role.toUpperCase()}</div>
          <div>
            <h1 className="font-display text-cream text-xl">{persona?.display_name ?? role.toUpperCase()}</h1>
            <p className="text-gold text-sm">{persona ? (ar ? persona.title_ar : persona.title_en) : ""}</p>
            {persona?.personality && <p className="text-cream/60 text-xs italic mt-1">{persona.personality}</p>}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-border/40 bg-card/20 p-4 space-y-3">
        {messages.length === 0 && (
          <p className="text-cream/50 text-sm text-center py-8">
            {ar ? `ابدأ المحادثة مع ${persona?.display_name ?? role}.` : `Start a conversation with ${persona?.display_name ?? role}.`}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm prose prose-invert prose-sm max-w-none ${m.role === "user" ? "bg-gold text-navy-deep" : "bg-card/60 text-cream border border-border/40"}`}>
              {m.role === "assistant" ? <ReactMarkdown>{m.content}</ReactMarkdown> : <span>{m.content}</span>}
            </div>
          </div>
        ))}
        {busy && <div className="text-cream/50 text-xs italic">{ar ? "يكتب..." : "Typing..."}</div>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex gap-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void submit(); } }}
          placeholder={ar ? "اكتب رسالتك..." : "Type your message..."}
          className="flex-1 rounded-xl bg-card/40 border border-border/40 px-3 py-2 text-cream resize-none" />
        <button onClick={() => void submit()} disabled={busy || !input.trim()}
          className="rounded-xl bg-gold px-4 text-navy-deep font-semibold disabled:opacity-50">
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
