import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Loader2, Radio, ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { createRealtimeSession } from "@/lib/integrations.functions";
import { buildManagerCallInstructions, finishManagerCall } from "@/lib/manager-call.functions";
import { useLang } from "@/i18n/LanguageProvider";
import khaledAvatar from "@/assets/avatars/khaled-director.jpg";

export const Route = createFileRoute("/_authenticated/manager-call/$sessionId")({
  head: () => ({ meta: [{ title: "مكالمة المدير — BMK" }] }),
  component: ManagerCall,
});

function ManagerCall() {
  const { sessionId } = Route.useParams();
  const { lang } = useLang();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const navigate = useNavigate();
  const callSession = useServerFn(createRealtimeSession);
  const buildInstr = useServerFn(buildManagerCallInstructions);
  const finish = useServerFn(finishManagerCall);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "processing" | "ended" | "error">("idle");
  const [transcript, setTranscript] = useState<string>("");
  const [taskTitle, setTaskTitle] = useState<string | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  async function start() {
    try {
      setStatus("connecting");
      setTranscript("");
      setTaskTitle(null);
      const { instructions } = await buildInstr({ data: { sessionId, language: ar ? "ar" : "en" } });
      const session = (await callSession({ data: { instructions } })) as { client_secret: string; model: string };

      const pc = new RTCPeerConnection();
      pcRef.current = pc;
      const audio = new Audio();
      audio.autoplay = true;
      audioRef.current = audio;
      pc.ontrack = (ev) => { audio.srcObject = ev.streams[0]; };

      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = mic;
      mic.getTracks().forEach((t) => pc.addTrack(t, mic));

      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;
      dc.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === "response.audio_transcript.delta" && msg.delta) setTranscript((p) => p + msg.delta);
          if (msg.type === "response.audio_transcript.done") setTranscript((p) => p + "\n");
        } catch { /* ignore */ }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      const res = await fetch(`https://api.openai.com/v1/realtime?model=${encodeURIComponent(session.model)}`, {
        method: "POST",
        body: offer.sdp,
        headers: { Authorization: `Bearer ${session.client_secret}`, "Content-Type": "application/sdp" },
      });
      if (!res.ok) throw new Error(`Realtime SDP failed: ${res.status}`);
      await pc.setRemoteDescription({ type: "answer", sdp: await res.text() });
      setStatus("live");
    } catch (e) {
      setStatus("error");
      toast.error((e as Error).message);
    }
  }

  async function stop() {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    dcRef.current?.close();
    pcRef.current?.close();
    pcRef.current = null;
    micStreamRef.current = null;
    if (transcript.trim().length > 20) {
      setStatus("processing");
      try {
        const res = await finish({ data: { sessionId, transcript, language: ar ? "ar" : "en" } });
        setTaskTitle(res.task?.title ?? null);
        toast.success(ar ? "تم إنشاء مهمة جديدة من المكالمة" : "New task created from the call");
      } catch (e) { toast.error((e as Error).message); }
    }
    setStatus("ended");
  }

  useEffect(() => () => {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    dcRef.current?.close();
    pcRef.current?.close();
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button onClick={() => navigate({ to: "/workspace/$id", params: { id: sessionId } })} className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1 mb-4">
        <Arrow className="h-3.5 w-3.5" /> {ar ? "العودة للمكتب" : "Back to workspace"}
      </button>
      <h1 className="font-display text-2xl text-cream flex items-center gap-2 mb-2">
        <Radio className="h-6 w-6 text-gold" /> {ar ? "مكالمة مباشرة مع المدير" : "Live call with your manager"}
      </h1>
      <p className="text-cream/60 text-sm mb-6">{ar ? "خالد المنصور سيكلّفك بمهمة عمل شفهياً. عند إنهاء المكالمة نستخرج المهمة تلقائياً." : "Khaled will assign you a task verbally. When you end the call we extract the task automatically."}</p>

      <div className="rounded-2xl border border-gold/40 bg-gradient-to-br from-navy-deep to-card/40 p-6">
        <div className="flex items-center gap-4 mb-6">
          <img src={khaledAvatar} alt="Manager" className="w-16 h-16 rounded-full border-2 border-gold/60 object-cover" />
          <div>
            <div className="font-display text-cream text-lg">{ar ? "خالد المنصور" : "Khaled Al-Mansour"}</div>
            <div className="text-cream/60 text-xs">{ar ? "المدير المالي المباشر" : "Direct finance manager"}</div>
          </div>
          <span className="ms-auto text-xs uppercase text-cream/60">{status}</span>
        </div>

        <div className="flex items-center gap-3">
          {status === "live" ? (
            <button onClick={stop} className="inline-flex items-center gap-2 rounded-md bg-red-500 px-4 py-2 text-sm font-semibold text-white">
              <MicOff className="h-4 w-4" /> {ar ? "إنهاء المكالمة" : "End call"}
            </button>
          ) : (
            <button onClick={start} disabled={status === "connecting" || status === "processing"} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60">
              {status === "connecting" || status === "processing" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
              {status === "processing" ? (ar ? "جاري استخراج المهمة..." : "Extracting task...") : ar ? "بدء المكالمة" : "Start call"}
            </button>
          )}
        </div>

        <div className="mt-6">
          <div className="text-xs text-cream/50 mb-1">{ar ? "نص المكالمة الحي" : "Live transcript"}</div>
          <pre className="min-h-32 max-h-72 overflow-auto rounded-md bg-background/40 p-3 text-sm text-cream whitespace-pre-wrap leading-relaxed">
            {transcript || (ar ? "سيظهر هنا كلام المدير..." : "Manager's speech will appear here…")}
          </pre>
        </div>

        {taskTitle && (
          <div className="mt-4 rounded-md border border-emerald-400/40 bg-emerald-400/10 p-3 text-sm text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <div>
              <div className="font-semibold">{ar ? "مهمة جديدة" : "New task"}</div>
              <div className="opacity-80">{taskTitle}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
