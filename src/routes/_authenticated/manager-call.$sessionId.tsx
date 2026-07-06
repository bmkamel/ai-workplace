import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Loader2, Radio, ArrowLeft, ArrowRight, Volume2, VolumeX, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sendManagerMessage } from "@/lib/workspace.functions";
import { transcribeAudio } from "@/lib/transcribe.functions";
import { synthesizeSpeech } from "@/lib/tts.functions";
import { useLang } from "@/i18n/LanguageProvider";
import khaledAvatar from "@/assets/avatars/khaled-director.jpg";

export const Route = createFileRoute("/_authenticated/manager-call/$sessionId")({
  head: () => ({ meta: [{ title: "مكالمة المدير — BMK" }] }),
  component: ManagerCall,
});

type Turn = { id: string; role: "user" | "manager"; content: string; created_at: string };

function ManagerCall() {
  const { sessionId } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const navigate = useNavigate();

  const callSend = useServerFn(sendManagerMessage);
  const callTranscribe = useServerFn(transcribeAudio);
  const callTts = useServerFn(synthesizeSpeech);

  const [turns, setTurns] = useState<Turn[]>([]);
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState<"idle" | "recording" | "transcribing" | "thinking" | "speaking">("idle");
  const [ttsOn, setTtsOn] = useState(true);
  const [countryCode, setCountryCode] = useState<string | undefined>(undefined);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const spokenIdsRef = useRef<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);

  async function refresh() {
    const [{ data: mm }, { data: sess }] = await Promise.all([
      supabase.from("manager_messages").select("id,role,content,created_at").eq("session_id", sessionId).order("created_at", { ascending: true }),
      supabase.from("workspace_sessions").select("virtual_companies(countries(code))").eq("id", sessionId).maybeSingle(),
    ]);
    setTurns(((mm ?? []) as unknown as Turn[]).filter((t) => t.role === "user" || t.role === "manager"));
    const cc = (sess as { virtual_companies?: { countries?: { code?: string } | null } | null } | null)?.virtual_companies?.countries?.code;
    if (cc) setCountryCode(cc);
  }

  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sessionId]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [turns]);

  // Auto-play latest manager reply as speech
  useEffect(() => {
    if (!ttsOn) return;
    const last = [...turns].reverse().find((t) => t.role === "manager");
    if (!last || spokenIdsRef.current.has(last.id)) return;
    spokenIdsRef.current.add(last.id);
    let cancelled = false;
    (async () => {
      try {
        setStatus("speaking");
        const res = await callTts({
          data: {
            text: last.content.slice(0, 3500),
            voice: "verse",
            language: ar ? "ar" : "en",
            countryCode,
            persona: "khaled",
          },
        });
        if (cancelled) return;
        try { audioRef.current?.pause(); } catch { /* ignore */ }
        const el = audioRef.current ?? new Audio();
        el.src = `data:${res.mime};base64,${res.audio}`;
        audioRef.current = el;
        el.onended = () => setStatus("idle");
        el.onerror = () => setStatus("idle");
        await el.play().catch(() => setStatus("idle"));
      } catch { setStatus("idle"); }
    })();
    return () => { cancelled = true; };
  }, [turns, ttsOn, ar, countryCode, callTts]);

  useEffect(() => () => {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    try { audioRef.current?.pause(); } catch { /* ignore */ }
  }, []);

  function pickMime(): string {
    const c = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mpeg"];
    for (const m of c) if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
    return "";
  }

  async function startRec() {
    if (recording || status === "transcribing" || status === "thinking") return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const mime = pickMime();
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data?.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        const blobType = rec.mimeType || mime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: blobType });
        micStreamRef.current?.getTracks().forEach((t) => t.stop());
        micStreamRef.current = null;
        recorderRef.current = null;
        if (blob.size < 1500) { toast.error(ar ? "التسجيل قصير جداً" : "Recording too short"); setStatus("idle"); return; }
        setStatus("transcribing");
        try {
          const buf = await blob.arrayBuffer();
          let bin = "";
          const bytes = new Uint8Array(buf);
          for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          const b64 = btoa(bin);
          const tr = await callTranscribe({ data: { audioBase64: b64, mime: blobType.split(";")[0], language: ar ? "ar" : "en" } });
          const text = (tr.text ?? "").trim();
          if (!text) { toast.error(ar ? "لم يتم التعرف على الصوت" : "No speech detected"); setStatus("idle"); return; }
          setStatus("thinking");
          await callSend({ data: { sessionId, content: text, language: ar ? "ar" : "en" } });
          await refresh();
        } catch (e) {
          toast.error((e as Error).message);
        } finally {
          if (spokenIdsRef.current.size === 0) setStatus("idle");
        }
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
      setStatus("recording");
    } catch {
      toast.error(ar ? "تعذّر الوصول إلى الميكروفون" : "Microphone access denied");
    }
  }

  function stopRec() {
    if (!recording) return;
    setRecording(false);
    try { recorderRef.current?.stop(); } catch { /* ignore */ }
  }

  function toggleTts() {
    setTtsOn((v) => {
      const next = !v;
      if (!next) { try { audioRef.current?.pause(); } catch { /* ignore */ } setStatus("idle"); }
      return next;
    });
  }

  const busy = status === "transcribing" || status === "thinking";
  const statusLabel = ar
    ? { idle: "جاهز", recording: "جاري التسجيل...", transcribing: "تحويل الصوت...", thinking: "المدير يفكر...", speaking: "المدير يتحدث..." }[status]
    : { idle: "Ready", recording: "Recording...", transcribing: "Transcribing...", thinking: "Manager is thinking...", speaking: "Manager is speaking..." }[status];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => navigate({ to: "/workspace/$id", params: { id: sessionId } })} className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1 mb-4">
        <Arrow className="h-3.5 w-3.5" /> {ar ? "العودة للمكتب" : "Back to workspace"}
      </button>
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <Radio className="h-6 w-6 text-gold" /> {ar ? "مكالمة صوتية مع المدير" : "Voice call with your manager"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "اضغط زر الميكروفون، تحدث، ثم أفلته — سيرد عليك المدير بصوته." : "Press the mic, speak, release — the manager will reply out loud."}</p>

      <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep to-card/40 p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className={`relative rounded-full ${status === "speaking" ? "ring-4 ring-gold animate-pulse" : "ring-2 ring-gold/40"}`}>
            <img src={khaledAvatar} alt="Manager" className="w-16 h-16 rounded-full object-cover" />
          </div>
          <div>
            <div className="font-display text-cream text-lg">{ar ? "خالد المنصور" : "Khaled Al-Mansour"}</div>
            <div className="text-cream/60 text-xs">{ar ? "المدير المالي المباشر" : "Direct finance manager"}</div>
          </div>
          <span className="ms-auto text-xs uppercase text-cream/60">{statusLabel}</span>
          <button onClick={toggleTts} title={ttsOn ? "mute" : "unmute"} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs ${ttsOn ? "border-emerald-400/40 text-emerald-300 bg-emerald-400/10" : "border-cream/20 text-cream/60"}`}>
            {ttsOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div ref={scrollRef} className="max-h-72 overflow-y-auto rounded-md bg-background/40 p-3 text-sm space-y-3 mb-4">
          {turns.length === 0 && <div className="text-cream/50 text-center py-8">{ar ? "ابدأ المكالمة بالضغط على الميكروفون" : "Press the mic to start"}</div>}
          {turns.map((t) => (
            <div key={t.id} className={`flex ${t.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-wrap leading-relaxed ${t.role === "user" ? "bg-gold text-navy-deep" : "bg-navy-deep border border-gold/30 text-cream"}`}>
                <div className="text-[10px] uppercase tracking-wider opacity-60 mb-0.5">
                  {t.role === "user" ? (ar ? "أنت" : "You") : (ar ? "خالد" : "Khaled")}
                </div>
                {t.content}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex items-center gap-2 text-cream/60"><Loader2 className="h-4 w-4 animate-spin" /> {statusLabel}</div>
          )}
        </div>

        <div className="flex justify-center">
          <button
            onClick={recording ? stopRec : startRec}
            disabled={busy}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition ${
              recording
                ? "bg-red-500 text-white animate-pulse"
                : "bg-gold text-navy-deep hover:bg-gold-soft disabled:opacity-60"
            }`}
          >
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : recording ? <><MicOff className="h-5 w-5" /> {ar ? "إيقاف" : "Stop"}</> : <><Mic className="h-5 w-5" /> {ar ? "تسجيل" : "Record"}</>}
          </button>
        </div>
      </div>
    </div>
  );
}

// Marker to keep Send import used across bundles that hoist named imports.
void Send;
