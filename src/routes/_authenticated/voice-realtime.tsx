import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Loader2, Radio } from "lucide-react";
import { toast } from "sonner";
import { createRealtimeSession } from "@/lib/integrations.functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/voice-realtime")({
  head: () => ({ meta: [{ title: "محادثة صوتية فورية — BMK" }] }),
  component: VoiceRealtime,
});

function VoiceRealtime() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const callSession = useServerFn(createRealtimeSession);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "ended" | "error">("idle");
  const [transcript, setTranscript] = useState<string>("");
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dcRef = useRef<RTCDataChannel | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  async function start() {
    try {
      setStatus("connecting");
      setTranscript("");
      const session = (await callSession({
        data: {
          instructions: ar
            ? "أنت مُحاوِر مالي خبير في منصة BMK. تحدّث بلهجة عربية مهنية. اسأل سؤالاً مهنياً واحداً، استمع، علّق باختصار، ثم اطرح السؤال التالي."
            : "You are a senior finance interviewer for BMK. Ask one professional question at a time, listen, give brief feedback, then continue.",
        },
      })) as { client_secret: string; model: string };

      const pc = new RTCPeerConnection();
      pcRef.current = pc;

      const audio = new Audio();
      audio.autoplay = true;
      audioRef.current = audio;
      pc.ontrack = (ev) => {
        audio.srcObject = ev.streams[0];
      };

      const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = mic;
      mic.getTracks().forEach((t) => pc.addTrack(t, mic));

      const dc = pc.createDataChannel("oai-events");
      dcRef.current = dc;
      dc.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === "response.audio_transcript.delta" && msg.delta) {
            setTranscript((p) => p + msg.delta);
          }
          if (msg.type === "response.audio_transcript.done") setTranscript((p) => p + "\n");
        } catch {}
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const res = await fetch(`https://api.openai.com/v1/realtime?model=${encodeURIComponent(session.model)}`, {
        method: "POST",
        body: offer.sdp,
        headers: {
          Authorization: `Bearer ${session.client_secret}`,
          "Content-Type": "application/sdp",
        },
      });
      if (!res.ok) throw new Error(`Realtime SDP failed: ${res.status}`);
      const answer = { type: "answer" as const, sdp: await res.text() };
      await pc.setRemoteDescription(answer);
      setStatus("live");
    } catch (e) {
      setStatus("error");
      toast.error((e as Error).message);
    }
  }

  function stop() {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    dcRef.current?.close();
    pcRef.current?.close();
    pcRef.current = null;
    micStreamRef.current = null;
    setStatus("ended");
  }

  useEffect(() => () => stop(), []);

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl text-cream flex items-center gap-2">
          <Radio className="h-6 w-6 text-gold" /> {ar ? "محادثة صوتية فورية (WebRTC)" : "Realtime Voice (WebRTC)"}
        </h1>
        <p className="text-cream/60 text-sm mt-2">
          {ar
            ? "مقابلة افتراضية ثنائية الاتجاه باستخدام OpenAI Realtime. يجب أن يُعد الأدمن المفتاح من إعدادات التكاملات."
            : "Two-way realtime voice interview powered by OpenAI Realtime. Admin must configure the API key under Integrations."}
        </p>
      </header>

      <div className="rounded-xl border border-border/40 bg-card/40 p-6">
        <div className="flex items-center gap-3">
          {status === "live" ? (
            <button onClick={stop} className="inline-flex items-center gap-2 rounded-md bg-red-500/90 px-4 py-2 text-sm font-semibold text-white">
              <MicOff className="h-4 w-4" /> {ar ? "إنهاء" : "End"}
            </button>
          ) : (
            <button
              onClick={start}
              disabled={status === "connecting"}
              className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60"
            >
              {status === "connecting" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
              {ar ? "بدء المحادثة" : "Start conversation"}
            </button>
          )}
          <span className="text-xs text-cream/60 uppercase">{status}</span>
        </div>

        <div className="mt-6">
          <div className="text-xs text-cream/50 mb-1">{ar ? "نص الردود الصوتية" : "Voice transcript"}</div>
          <pre className="min-h-32 rounded-md bg-background/40 p-3 text-sm text-cream whitespace-pre-wrap leading-relaxed">
            {transcript || (ar ? "سيظهر هنا نص ما يقوله المُحاوِر…" : "Interviewer transcript appears here…")}
          </pre>
        </div>
      </div>
    </div>
  );
}
