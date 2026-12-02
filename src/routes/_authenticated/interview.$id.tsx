import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";\nimport { motion } from "framer-motion";
import {
  Send,
  Loader2,
  Award,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  Mic,
  Square,
  Keyboard,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLang } from "@/i18n/LanguageProvider";
import sarahAvatar from "@/assets/avatars/sarah-hr.jpg";
import mohamedAvatar from "@/assets/avatars/mohamed-cfo.jpg";
import khaledAvatar from "@/assets/avatars/khaled-director.jpg";

type PanelSpeakerKey = "hr" | "technical" | "finance";
type PanelMember = {
  id?: string;
  speakerKey?: PanelSpeakerKey;
  avatarKey?: "sarah" | "khaled" | "mohamed";
  name: string;
  role: string;
  gender: "male" | "female";
  nationalityAr?: string;
  nationalityEn?: string;
};
const FEMALE_AVATAR_POOL = [sarahAvatar];
const MALE_AVATAR_POOL = [mohamedAvatar, khaledAvatar];

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function detectPersonaDynamic(content: string, panel: PanelMember[]): { member: PanelMember | null } {
  const match = content.match(/^\\s*\\[?\\s*([^\\]:]+?)\\s*\\]?\\s*:/);
  const name = match?.[1]?.trim();
  if (!name) return { member: null };
  const m = panel.find((p) => p.name === name || name.includes(p.name) || p.name.includes(name));
  return { member: m ?? null };
}
function avatarFor(member: PanelMember): string {
  if (member.avatarKey === "sarah") return sarahAvatar;
  if (member.avatarKey === "khaled") return khaledAvatar;
  if (member.avatarKey === "mohamed") return mohamedAvatar;
  const seed = hashStr(member.name);
  const pool = member.gender === "female" ? FEMALE_AVATAR_POOL : MALE_AVATAR_POOL;
  return pool[seed % pool.length];
}
function speakerKeyFor(member: PanelMember, panel: PanelMember[]): PanelSpeakerKey {
  if (member.speakerKey) return member.speakerKey;
  const role = member.role.toLowerCase();
  if (/hr|human resources|الموارد البشرية/.test(role)) return "hr";
  if (/technical|تقني/.test(role)) return "technical";
  if (/finance|مالي/.test(role)) return "finance";
  const index = panel.indexOf(member);
  return index === 0 ? "hr" : index === 1 ? "technical" : "finance";
}
import { sendInterviewMessage } from "@/lib/interview.functions";
import { transcribeAudio } from "@/lib/transcribe.functions";
import { synthesizeSpeech } from "@/lib/tts.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/interview/$id")({
  head: () => ({ meta: [{ title: "المقابلة الافتراضية — BMK" }] }),
  component: InterviewChatPage,
});

type Msg = { id: string; role: "system" | "assistant" | "user"; content: string; created_at: string; explanation_ar?: string | null; explanation_en?: string | null };
type Interview = {
  id: string;
  status: string;
  decision: string | null;
  language: string;
  overall_score: number | null;
  technical_score: number | null;
  communication_score: number | null;
  strengths: unknown;
  weaknesses: unknown;
  training_plan: unknown;
  summary: string | null;
  panel_members?: PanelMember[] | null;
};

type Mode = "text" | "voice" | "video";
const MODE_STORAGE_KEY = "bmk-interview-mode";

function InterviewChatPage() {
  const { id } = Route.useParams();
  const { lang } = useLang();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const Arrow = ar ? ArrowLeft : ArrowRight;
  const send = useServerFn(sendInterviewMessage);
  const transcribe = useServerFn(transcribeAudio);
  const tts = useServerFn(synthesizeSpeech);

  const [interview, setInterview] = useState<Interview | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<Mode | null>(null);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [ttsOn, setTtsOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [countryCode, setCountryCode] = useState<string | undefined>(undefined);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const micStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const spokenIdsRef = useRef<Set<string>>(new Set());

  const t = ar
    ? {
        loading: "جاري التحميل...",
        placeholder: "اكتب إجابتك هنا...",
        send: "إرسال",
        completed: "اكتملت المقابلة",
        decision: "القرار",
        accepted: "مقبول ✅",
        needsTraining: "يحتاج تدريب 📚",
        rejected: "غير مقبول ❌",
        overall: "النتيجة الإجمالية",
        technical: "التقني",
        communication: "التواصل",
        strengths: "نقاط القوة",
        weaknesses: "نقاط للتحسين",
        plan: "الخطة التدريبية",
        summary: "ملخص اللجنة",
        viewOffer: "عرض العمل الافتراضي",
        backToJobs: "العودة للوظائف",
        you: "أنت",
        panel: "اللجنة",
        chooseMode: "اختر طريقة إجراء المقابلة",
        chooseModeDesc: "يمكنك تغيير الطريقة في أي وقت من شريط الأدوات أعلى المحادثة.",
        modeText: "كتابة فقط",
        modeTextDesc: "إجابات نصية عبر لوحة المفاتيح",
        modeVoice: "صوت فقط",
        modeVoiceDesc: "تحدث وسيتم تحويل الصوت إلى نص تلقائياً",
        modeVideo: "صوت وكاميرا",
        modeVideoDesc: "محاكاة مقابلة كاملة مع معاينة الكاميرا",
        start: "ابدأ المقابلة",
        record: "تسجيل",
        stopRecord: "إيقاف",
        listening: "جاري الاستماع...",
        transcribing: "جاري تحويل الصوت...",
        micDenied: "تعذّر الوصول إلى الميكروفون",
        camDenied: "تعذّر الوصول إلى الكاميرا",
        cameraOn: "الكاميرا مفعّلة",
        cameraOff: "الكاميرا متوقفة",
        switchMode: "وضع المقابلة",
      }
    : {
        loading: "Loading...",
        placeholder: "Type your answer here...",
        send: "Send",
        completed: "Interview Completed",
        decision: "Decision",
        accepted: "Accepted ✅",
        needsTraining: "Needs Training 📚",
        rejected: "Not Selected ❌",
        overall: "Overall Score",
        technical: "Technical",
        communication: "Communication",
        strengths: "Strengths",
        weaknesses: "Areas to Improve",
        plan: "Training Plan",
        summary: "Panel Summary",
        viewOffer: "View Virtual Offer",
        backToJobs: "Back to Jobs",
        you: "You",
        panel: "Panel",
        chooseMode: "Choose how to take the interview",
        chooseModeDesc: "You can change the mode anytime from the toolbar.",
        modeText: "Text only",
        modeTextDesc: "Type your answers on the keyboard",
        modeVoice: "Voice only",
        modeVoiceDesc: "Speak and we'll transcribe automatically",
        modeVideo: "Voice + Camera",
        modeVideoDesc: "Full interview simulation with camera preview",
        start: "Start interview",
        record: "Record",
        stopRecord: "Stop",
        listening: "Listening...",
        transcribing: "Transcribing...",
        micDenied: "Microphone access denied",
        camDenied: "Camera access denied",
        cameraOn: "Camera on",
        cameraOff: "Camera off",
        switchMode: "Interview mode",
      };

  async function refresh() {
    const [{ data: iv }, { data: ms }] = await Promise.all([
      supabase
        .from("interviews")
        .select("*, virtual_companies(countries(code))")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("interview_messages")
        .select("id,role,content,created_at,explanation_ar,explanation_en")
        .eq("interview_id", id)
        .order("created_at", { ascending: true }),
    ]);
    setInterview(iv as Interview | null);
    const cc = (iv as { virtual_companies?: { countries?: { code?: string } | null } | null } | null)
      ?.virtual_companies?.countries?.code;
    if (cc) setCountryCode(cc);
    setMessages(((ms ?? []) as Msg[]).filter((m) => m.role !== "system"));
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    const saved = (typeof window !== "undefined" && (localStorage.getItem(MODE_STORAGE_KEY) as Mode | null)) || null;
    if (saved === "text" || saved === "voice" || saved === "video") setMode(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Manage camera stream when mode toggles
  useEffect(() => {
    let cancelled = false;
    async function setup() {
      stopCamera();
      if (mode !== "video") return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((tr) => tr.stop());
          return;
        }
        camStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => undefined);
        }
      } catch {
        toast.error(t.camDenied);
      }
    }
    setup();
    return () => {
      cancelled = true;
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopRecording();
      stopCamera();
      try { audioRef.current?.pause(); } catch { /* ignore */ }
      audioRef.current = null;
    };
  }, []);

  const panel: PanelMember[] = interview?.panel_members ?? [];
  const [speakingMember, setSpeakingMember] = useState<PanelMember | null>(null);

  useEffect(() => {
    if (!ttsOn) return;
    if (mode !== "voice" && mode !== "video") return;
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    if (!last || spokenIdsRef.current.has(last.id)) return;
    spokenIdsRef.current.add(last.id);

    const { member } = detectPersonaDynamic(last.content, panel);
    const speakerKey = member ? speakerKeyFor(member, panel) : undefined;
    setSpeakingMember(member);

    // Strip the leading "[Name]:" / "[الاسم]:" tag so it isn't read aloud.
    const spokenText = last.content.replace(/^\s*\[?\s*[A-Za-z\u0600-\u06FF\s]+\s*\]?\s*:\s*/u, "").trim() || last.content;

    let cancelled = false;
    (async () => {
      try {
        const { audio, mime } = await tts({
          data: {
            text: spokenText.slice(0, 3500),
            language: ar ? "ar" : "en",
            ...(speakerKey ? { speakerKey } : {}),
          },
        });
        if (cancelled) return;
        try { audioRef.current?.pause(); } catch { /* ignore */ }
        const el = audioRef.current ?? new Audio();
        el.muted = false;
        el.src = `data:${mime};base64,${audio}`;
        audioRef.current = el;
        el.onended = () => { setSpeaking(false); setSpeakingMember(null); };
        el.onerror = () => { setSpeaking(false); setSpeakingMember(null); };
        try {
          setSpeaking(true);
          await el.play();
        } catch (err) {
          setSpeaking(false);
          setSpeakingMember(null);
          console.warn("Audio play blocked", err);
        }
      } catch (e) {
        setSpeaking(false);
        setSpeakingMember(null);
        toast.error((e as Error).message || (ar ? "تعذر توليد الصوت" : "Speech generation failed"));
        console.warn("TTS failed", e);
      }
    })();


    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, mode, ttsOn, ar, countryCode, tts]);

  function toggleTts() {
    setTtsOn((v) => {
      const next = !v;
      if (!next) {
        try { audioRef.current?.pause(); } catch { /* ignore */ }
        setSpeaking(false);
      }
      return next;
    });
  }

  function stopCamera() {
    camStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    camStreamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }

  function stopRecording() {
    try {
      recorderRef.current?.state === "recording" && recorderRef.current.stop();
    } catch {
      /* ignore */
    }
    micStreamRef.current?.getTracks().forEach((tr) => tr.stop());
    micStreamRef.current = null;
    recorderRef.current = null;
  }

  function pickMime(): string {
    const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/mpeg"];
    for (const c of candidates) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) return c;
    }
    return "";
  }

  async function startRecording() {
    if (recording || transcribing || sending) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const mime = pickMime();
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        const blobType = recorder.mimeType || mime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: blobType });
        micStreamRef.current?.getTracks().forEach((tr) => tr.stop());
        micStreamRef.current = null;
        recorderRef.current = null;
        if (blob.size < 1500) {
          toast.error(ar ? "التسجيل قصير جداً" : "Recording too short");
          return;
        }
        setTranscribing(true);
        try {
          const buf = await blob.arrayBuffer();
          let binary = "";
          const bytes = new Uint8Array(buf);
          const chunk = 0x8000;
          for (let i = 0; i < bytes.length; i += chunk) {
            binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
          }
          const audioBase64 = btoa(binary);
          const res = await transcribe({
            data: { audioBase64, mime: blobType.split(";")[0], language: ar ? "ar" : "en" },
          });
          const text = (res.text ?? "").trim();
          if (!text) {
            toast.error(ar ? "لم يتم التعرف على الصوت" : "No speech detected");
            return;
          }
          setInput((prev) => (prev ? prev + " " + text : text));
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setTranscribing(false);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      toast.error(t.micDenied);
    }
  }

  function endRecording() {
    if (!recording) return;
    setRecording(false);
    try {
      recorderRef.current?.stop();
    } catch {
      /* ignore */
    }
  }

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setInput("");
    setSending(true);
    setMessages((prev) => [
      ...prev,
      { id: `tmp-${Date.now()}`, role: "user", content: text, created_at: new Date().toISOString() },
    ]);
    try {
      const res = await send({ data: { interviewId: id, content: text } });
      await refresh();
      if (res.done) {
        toast.success(ar ? "اكتملت المقابلة!" : "Interview complete!");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  function chooseMode(m: Mode) {
    setMode(m);
    // iOS/Safari + many Android browsers block audio.play() unless first
    // triggered inside a user gesture. Prime a reusable <audio> element now
    // (silent MP3) so later TTS playback works on mobile.
    try {
      if (!audioRef.current) {
        const el = new Audio();
        el.preload = "auto";
        // 1-frame silent MP3
        el.src =
          "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7097z+5rfff/7c93/9F///PeRZeY//////////7+vrZ/X///+vP/97////3v/9V////8B////6";
        el.muted = true;
        void el.play().catch(() => undefined);
        audioRef.current = el;
      }
    } catch { /* ignore */ }
    try {
      localStorage.setItem(MODE_STORAGE_KEY, m);
    } catch {
      /* ignore */
    }
  }


  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">{t.loading}</div>;
  if (!interview) return <div className="mx-auto max-w-3xl px-4 py-16 text-cream/60">404</div>;

  const isDone = interview.status === "completed";

  // Mode selection gate (only if not yet picked and interview is in progress)
  if (!mode && !isDone) {
    return (
      <div className="mx-auto max-w-3xl px-4 lg:px-8 py-12">
        <button
          onClick={() => navigate({ to: "/virtual-jobs" })}
          className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1 mb-6"
        >
          <Arrow className="h-3.5 w-3.5" /> {t.backToJobs}
        </button>
        <h1 className="font-display text-2xl md:text-3xl text-cream mb-2">{t.chooseMode}</h1>
        <p className="text-cream/60 text-sm mb-6">{t.chooseModeDesc}</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <ModeCard
            icon={<Keyboard className="h-5 w-5" />}
            title={t.modeText}
            desc={t.modeTextDesc}
            onClick={() => chooseMode("text")}
          />
          <ModeCard
            icon={<Mic className="h-5 w-5" />}
            title={t.modeVoice}
            desc={t.modeVoiceDesc}
            onClick={() => chooseMode("voice")}
          />
          <ModeCard
            icon={<Video className="h-5 w-5" />}
            title={t.modeVideo}
            desc={t.modeVideoDesc}
            onClick={() => chooseMode("video")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          onClick={() => navigate({ to: "/virtual-jobs" })}
          className="text-sm text-cream/60 hover:text-gold inline-flex items-center gap-1"
        >
          <Arrow className="h-3.5 w-3.5" /> {t.backToJobs}
        </button>
        {!isDone && (
          <div className="flex items-center gap-1 text-xs">
            <span className="text-cream/50 me-2">{t.switchMode}:</span>
            <ModePill active={mode === "text"} onClick={() => chooseMode("text")} icon={<Keyboard className="h-3.5 w-3.5" />} label={t.modeText} />
            <ModePill active={mode === "voice"} onClick={() => chooseMode("voice")} icon={<Mic className="h-3.5 w-3.5" />} label={t.modeVoice} />
            <ModePill active={mode === "video"} onClick={() => chooseMode("video")} icon={<Video className="h-3.5 w-3.5" />} label={t.modeVideo} />
            {(mode === "voice" || mode === "video") && (
              <button
                type="button"
                onClick={toggleTts}
                title={ttsOn ? (ar ? "كتم صوت المُحاور" : "Mute interviewer") : (ar ? "تشغيل صوت المُحاور" : "Unmute interviewer")}
                className={`ms-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 transition ${
                  ttsOn ? "border-emerald-400/40 text-emerald-300 bg-emerald-400/10" : "border-cream/20 text-cream/60 hover:text-cream"
                } ${speaking ? "animate-pulse" : ""}`}
              >
                {ttsOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{ar ? "صوت المُحاور" : "Voice"}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {isDone && <Evaluation interview={interview} t={t} />}

      {!isDone && mode === "video" && (
        <div className="mb-4 relative rounded-2xl overflow-hidden border border-gold/30 bg-gradient-to-br from-navy-deep to-black aspect-video max-h-96 flex items-center justify-center">
          {/* Interviewer (large) */}
          {speakingMember ? (
            <div className="flex flex-col items-center gap-3">
              <div className={`relative rounded-full ${speaking ? "ring-4 ring-gold animate-pulse" : "ring-2 ring-gold/40"}`}>
                <motion.img
                  src={avatarFor(speakingMember)}
                  alt={speakingMember.name}
                  className="w-32 h-32 rounded-full object-cover"
                  animate={speaking ? { y: [0, -1.5, 0], scale: [1, 1.02, 1] } : { y: [0, -0.5, 0] }}
                  transition={{ duration: speaking ? 0.7 : 4, repeat: Infinity, ease: "easeInOut" }}
                />
                {speaking && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute left-1/2 top-[71%] h-1 w-3 -translate-x-1/2 rounded-full bg-black/70"
                    animate={{ scaleY: [0.35, 1.5, 0.45, 1.7, 0.35] }}
                    transition={{ duration: 0.7, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </div>
              <div className="text-center">
                <div className="text-cream font-display text-lg">{speakingMember.name}</div>
                <div className="text-cream/60 text-xs">
                  {speakingMember.role}
                  {(ar ? speakingMember.nationalityAr : speakingMember.nationalityEn)
                    ? ` · ${ar ? speakingMember.nationalityAr : speakingMember.nationalityEn}`
                    : ""}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              {panel.map((p) => (
                <div key={p.name} className="flex flex-col items-center gap-1 opacity-60">
                  <img src={avatarFor(p)} alt={p.name} className="w-20 h-20 rounded-full object-cover ring-2 ring-cream/20" />
                  <div className="text-cream/80 text-xs">{p.name}</div>
                  <div className="text-cream/50 text-[10px]">{ar ? p.nationalityAr : p.nationalityEn}</div>
                </div>
              ))}
            </div>
          )}
          {/* Candidate self-view (PiP) */}
          <div className="absolute bottom-3 end-3 w-32 sm:w-40 aspect-video rounded-lg overflow-hidden border-2 border-gold/60 bg-black shadow-lg">
            <video ref={videoRef} muted playsInline className="w-full h-full object-cover" />
          </div>
          <div className="absolute top-2 start-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[10px] text-cream">
            {camStreamRef.current ? <Video className="h-3 w-3 text-emerald-400" /> : <VideoOff className="h-3 w-3 text-red-400" />}
            {camStreamRef.current ? t.cameraOn : t.cameraOff}
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="rounded-2xl border border-border/40 bg-card/30 p-4 sm:p-6 h-[55vh] overflow-y-auto space-y-4"
      >
        {messages.map((m) => {
          const persona = m.role === "user" ? null : detectPersonaDynamic(m.content, panel).member;
          const expl = m.role === "user" ? (ar ? m.explanation_ar : m.explanation_en) : null;
          return (
            <div key={m.id}>
              <div className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {persona && (
                  <img
                    src={avatarFor(persona)}
                    alt={persona.name}
                    loading="lazy"
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover border-2 border-gold/40 shadow-md shrink-0"
                  />
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user" ? "bg-gold text-navy-deep" : "bg-navy-deep border border-gold/30 text-cream"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wider opacity-60 mb-1">
                    {m.role === "user" ? t.you : persona?.name ?? t.panel}
                  </div>
                  {m.content}
                </div>
              </div>
              {expl && (
                <div className={`mt-1 flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[80%] rounded-xl border border-emerald-400/30 bg-emerald-400/5 px-3 py-2 text-xs text-emerald-100/90 leading-relaxed">
                    <span className="font-semibold text-emerald-300">{ar ? "شرح المُقيِّم: " : "Evaluator note: "}</span>
                    {expl}
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {sending && (
          <div className="flex items-center gap-2 text-cream/60 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> {t.panel}...
          </div>
        )}
      </div>

      {!isDone && (
        <form onSubmit={onSend} className="mt-4 flex gap-2 items-end">
          {(mode === "voice" || mode === "video") && (
            <button
              type="button"
              onClick={recording ? endRecording : startRecording}
              disabled={transcribing || sending}
              className={`inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-semibold transition ${
                recording
                  ? "bg-red-500 text-white animate-pulse"
                  : "bg-navy-deep border border-gold/40 text-gold hover:bg-gold/10"
              } disabled:opacity-50`}
              title={recording ? t.stopRecord : t.record}
            >
              {transcribing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : recording ? (
                <Square className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
          )}
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={recording ? t.listening : transcribing ? t.transcribing : t.placeholder}
            rows={2}
            disabled={sending || recording || transcribing}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend(e as unknown as React.FormEvent);
              }
            }}
            className="flex-1 resize-none rounded-md border border-border/60 bg-background px-3 py-2 text-sm text-cream placeholder:text-cream/40 focus:outline-none focus:border-gold"
          />
          <button
            type="submit"
            disabled={sending || !input.trim() || recording || transcribing}
            className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-50"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t.send}
          </button>
        </form>
      )}
    </div>
  );
}

function ModeCard({
  icon,
  title,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-start rounded-2xl border border-border/40 bg-card/40 p-5 hover:border-gold/60 hover:bg-card/60 transition group"
    >
      <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold/15 text-gold mb-3 group-hover:bg-gold/25">
        {icon}
      </div>
      <div className="font-display text-cream text-base">{title}</div>
      <div className="text-cream/60 text-xs mt-1 leading-relaxed">{desc}</div>
    </button>
  );
}

function ModePill({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 border transition ${
        active
          ? "bg-gold text-navy-deep border-gold"
          : "bg-transparent text-cream/70 border-border/50 hover:border-gold/50 hover:text-gold"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function Evaluation({ interview, t }: { interview: Interview; t: Record<string, string> }) {
  const strengths = (interview.strengths as string[] | null) ?? [];
  const weaknesses = (interview.weaknesses as string[] | null) ?? [];
  const plan = (interview.training_plan as string[] | null) ?? [];
  const decisionText =
    interview.decision === "accepted"
      ? t.accepted
      : interview.decision === "needs_training"
        ? t.needsTraining
        : t.rejected;
  const Icon = interview.decision === "accepted" ? CheckCircle2 : interview.decision === "rejected" ? AlertCircle : Award;

  return (
    <div className="mb-6 rounded-2xl border border-gold/50 bg-gradient-to-br from-gold/10 to-navy-deep p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-gold">
          <Icon className="h-5 w-5" />
          <h2 className="font-display text-xl text-cream">{t.completed}</h2>
        </div>
        <span className="rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs font-semibold text-gold">
          {t.decision}: {decisionText}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-4">
        <Score label={t.overall} v={interview.overall_score} />
        <Score label={t.technical} v={interview.technical_score} />
        <Score label={t.communication} v={interview.communication_score} />
      </div>

      {interview.summary && <p className="text-sm text-cream/80 leading-relaxed mb-4">{interview.summary}</p>}

      <div className="grid sm:grid-cols-3 gap-3 text-sm">
        <Box title={t.strengths} items={strengths} color="text-emerald-400" />
        <Box title={t.weaknesses} items={weaknesses} color="text-amber-400" />
        <Box title={t.plan} items={plan} color="text-gold" />
      </div>

      {(interview.decision === "accepted" || interview.decision === "needs_training") && (
        <Link
          to="/virtual-offers"
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft"
        >
          <Briefcase className="h-4 w-4" /> {t.viewOffer}
        </Link>
      )}
    </div>
  );
}

function Score({ label, v }: { label: string; v: number | null }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3 text-center">
      <div className="text-2xl font-bold text-gold">{v ?? 0}</div>
      <div className="text-[11px] uppercase tracking-wider text-cream/60 mt-1">{label}</div>
    </div>
  );
}

function Box({ title, items, color }: { title: string; items: string[]; color: string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3">
      <div className={`text-xs font-semibold mb-2 ${color}`}>{title}</div>
      <ul className="space-y-1 text-cream/75 text-xs leading-relaxed list-disc ps-4">
        {items.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ul>
    </div>
  );
}
