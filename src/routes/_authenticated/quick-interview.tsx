import { createFileRoute, Link } from "@tanstack/react-router";
import { AiQuotaBadge } from "@/components/AiQuotaBadge";
import { useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mic, Square, Volume2, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";
import { useTTS } from "@/lib/use-tts";
import { transcribeAudio } from "@/lib/transcribe.functions";

const T = "Quick Voice Mock Interview for Accountants | BMK";
const D = "Try a 2-question spoken accounting interview: hear the question, answer by voice, and read your transcript with tips.";

export const Route = createFileRoute("/_authenticated/quick-interview")({
  head: () => ({
    meta: [
      { title: T },
      { name: "description", content: D },
      { property: "og:title", content: T },
      { property: "og:description", content: D },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuickInterview,
});

const QUESTIONS = [
  {
    ar: "عرّفنا بنفسك باختصار، ولماذا تريد العمل محاسباً؟",
    en: "Briefly introduce yourself, and why do you want to work as an accountant?",
    tipAr: "ابدأ بمؤهلك، ثم مهارة عملية (Excel أو ERP)، ثم سبب واضح يرتبط بالشركة.",
    tipEn: "Start with your degree, then one practical skill (Excel or ERP), then a clear reason tied to the company.",
  },
  {
    ar: "كيف تتعامل مع فرق بين رصيد البنك ورصيد الدفاتر في نهاية الشهر؟",
    en: "How do you handle a difference between the bank balance and the book balance at month end?",
    tipAr: "اذكر إعداد مذكرة التسوية: شيكات معلقة، إيداعات بالطريق، عمولات بنكية، ثم قيود التسوية.",
    tipEn: "Mention a bank reconciliation: outstanding cheques, deposits in transit, bank charges, then adjusting entries.",
  },
];

function QuickInterview() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const tts = useTTS({ language: ar ? "ar" : "en" });
  const transcribe = useServerFn(transcribeAudio);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [rec, setRec] = useState<"idle" | "recording" | "processing">("idle");
  const mrRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const done = answers.length >= QUESTIONS.length;
  const q = QUESTIONS[Math.min(idx, QUESTIONS.length - 1)];

  async function play() {
    try { await tts.speak(ar ? q.ar : q.en); } catch (e) { toast.error((e as Error).message); }
  }

  async function startRec() {
    try {
      tts.stop();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setRec("processing");
        try {
          const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
          const buf = new Uint8Array(await blob.arrayBuffer());
          let bin = "";
          for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          const res = await transcribe({ data: { audioBase64: btoa(bin), mime: blob.type, language: ar ? "ar" : "en" } });
          setAnswers((a) => [...a, res.text || (ar ? "(لم يُلتقط كلام)" : "(no speech captured)")]);
          setIdx((i) => i + 1);
        } catch (e) {
          toast.error((e as Error).message);
        } finally {
          setRec("idle");
        }
      };
      mrRef.current = mr;
      mr.start();
      setRec("recording");
    } catch {
      toast.error(ar ? "لم نتمكن من الوصول إلى الميكروفون." : "Microphone access was denied.");
    }
  }

  function reset() { setIdx(0); setAnswers([]); tts.stop(); }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10" dir={ar ? "rtl" : "ltr"}>
      <p className="text-xs uppercase tracking-widest text-gold">{ar ? "مقابلة صوتية سريعة" : "Quick voice interview"}</p>
      <h1 className="font-display text-3xl text-cream mt-2">{ar ? "جرّب سؤالين صوتيين الآن" : "Try two spoken questions now"}</h1>
      <p className="text-cream/60 text-sm mt-2">{ar ? "استمع للسؤال، ثم اضغط سجّل وأجب بصوتك، ثم إيقاف." : "Listen to the question, press Record, answer aloud, then Stop."}</p>
      <div className="mt-3"><AiQuotaBadge ar={ar} /></div>

      {!done ? (
        <section className="mt-6 rounded-xl border border-gold/20 bg-card/40 p-6">
          <div className="text-xs text-gold">{ar ? `سؤال ${idx + 1} من ${QUESTIONS.length}` : `Question ${idx + 1} of ${QUESTIONS.length}`}</div>
          <p className="mt-2 text-lg text-cream">{ar ? q.ar : q.en}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button onClick={play} disabled={tts.state === "loading" || rec !== "idle"} className="inline-flex items-center gap-2 rounded-md border border-gold/40 px-4 py-2 text-sm text-gold disabled:opacity-50">
              {tts.state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
              {ar ? "استمع للسؤال" : "Hear question"}
            </button>
            {rec === "recording" ? (
              <button onClick={() => mrRef.current?.stop()} className="inline-flex items-center gap-2 rounded-md bg-destructive px-4 py-2 text-sm text-destructive-foreground">
                <Square className="h-4 w-4" /> {ar ? "إيقاف وإرسال" : "Stop & submit"}
              </button>
            ) : (
              <button onClick={startRec} disabled={rec === "processing"} className="inline-flex items-center gap-2 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-background disabled:opacity-50">
                {rec === "processing" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
                {rec === "processing" ? (ar ? "جارٍ التحويل…" : "Transcribing…") : (ar ? "سجّل إجابتك" : "Record answer")}
              </button>
            )}
          </div>
        </section>
      ) : null}

      {answers.length > 0 && (
        <section className="mt-6 space-y-4">
          {answers.map((a, i) => (
            <div key={i} className="rounded-xl border border-border/40 bg-card/30 p-5">
              <div className="text-sm text-gold">{ar ? QUESTIONS[i].ar : QUESTIONS[i].en}</div>
              <p className="mt-2 text-cream whitespace-pre-wrap">{a}</p>
              <p className="mt-3 text-xs text-cream/60">💡 {ar ? QUESTIONS[i].tipAr : QUESTIONS[i].tipEn}</p>
            </div>
          ))}
        </section>
      )}

      {done && (
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={reset} className="inline-flex items-center gap-2 rounded-md border border-gold/40 px-4 py-2 text-sm text-gold">
            <RotateCcw className="h-4 w-4" /> {ar ? "أعد المحاولة" : "Try again"}
          </button>
          <Link to="/virtual-jobs" className="rounded-md bg-gold px-4 py-2 text-sm font-semibold text-background">
            {ar ? "مقابلة كاملة مع لجنة توظيف" : "Full panel interview"}
          </Link>
        </div>
      )}
    </div>
  );
}
