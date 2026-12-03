import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mic2, Play } from "lucide-react";
import { toast } from "sonner";
import { listElevenLabsVoices, synthesizeClonedVoice } from "@/lib/integrations.functions";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/voice-clone")({
  head: () => ({ meta: [{ title: "استنساخ الصوت — BMK" }] }),
  component: VoiceClone,
});

function VoiceClone() {
  const { lang } = useLang();
  const ar = lang === "ar";
  const callVoices = useServerFn(listElevenLabsVoices);
  const callTTS = useServerFn(synthesizeClonedVoice);
  const [voices, setVoices] = useState<Array<{ voice_id: string; name: string; category?: string }>>([]);
  const [voiceId, setVoiceId] = useState("");
  const [text, setText] = useState(
    ar
      ? "مرحباً، أنا مدرّبك المهني على منصة BMK. اليوم سنراجع آخر إنجازاتك."
      : "Hello, this is your BMK career coach. Let's review your recent progress.",
  );
  const [audio, setAudio] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listing, setListing] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const v = (await callVoices()) as typeof voices;
        setVoices(v);
        if (v[0]) setVoiceId(v[0].voice_id);
      } catch (e) {
        toast.error((e as Error).message);
      } finally {
        setListing(false);
      }
    })();
  }, []);

  async function speak() {
    setLoading(true);
    setAudio(null);
    try {
      const r = (await callTTS({ data: { text, voice_id: voiceId || undefined } })) as { mime: string; base64: string };
      setAudio(`data:${r.mime};base64,${r.base64}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl text-cream flex items-center gap-2">
          <Mic2 className="h-6 w-6 text-gold" /> {ar ? "استنساخ الصوت (ElevenLabs)" : "Voice Cloning (ElevenLabs)"}
        </h1>
        <p className="text-cream/60 text-sm mt-2">
          {ar
            ? "ولّد كلاماً بصوتٍ مستنسخ. يقوم الأدمن باستنساخ الصوت داخل ElevenLabs ثم يضع المفتاح في إعدادات التكاملات."
            : "Generate speech with a cloned voice. Admin clones the voice in ElevenLabs and adds the API key under Integrations."}
        </p>
      </header>

      <div className="rounded-xl border border-border/40 bg-card/40 p-5 grid gap-4">
        <div>
          <label className="block text-xs text-cream/60 mb-1">{ar ? "الصوت" : "Voice"}</label>
          {listing ? (
            <div className="text-cream/60 text-sm flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />…</div>
          ) : (
            <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)} className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream">
              {voices.map((v) => (
                <option key={v.voice_id} value={v.voice_id}>{v.name} {v.category ? `· ${v.category}` : ""}</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="block text-xs text-cream/60 mb-1">{ar ? "النص" : "Text"}</label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5}
            className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream" />
        </div>

        <button onClick={speak} disabled={loading || !text.trim()}
          className="inline-flex items-center gap-2 self-start rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {ar ? "توليد الصوت" : "Synthesize"}
        </button>

        {audio && <audio controls src={audio} className="w-full" />}
      </div>
    </div>
  );
}
