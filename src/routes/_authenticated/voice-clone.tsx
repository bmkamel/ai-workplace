import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Mic2, Play } from "lucide-react";
import { toast } from "sonner";
import { listElevenLabsVoices, synthesizeClonedVoice } from "@/lib/integrations.functions";
import {
  isEnglishVoice,
  isGulfArabicVoice,
  recommendedVoiceId,
  type ElevenLabsVoiceInfo,
  type TTSLanguage,
} from "@/lib/tts-voice-selection";
import { useLang } from "@/i18n/LanguageProvider";

export const Route = createFileRoute("/_authenticated/voice-clone")({
  head: () => ({ meta: [{ title: "استنساخ الصوت — BMK" }] }),
  component: VoiceClone,
});

type VoicesResponse = {
  voices: ElevenLabsVoiceInfo[];
  defaultVoiceIds: Record<TTSLanguage, string | null>;
};

const DEFAULT_TEXT: Record<TTSLanguage, string> = {
  ar: "مرحباً، أهلاً بك في محاكاة مهنية خليجية.",
  en: "Hello, welcome to your professional career simulation.",
};

function VoiceClone() {
  const { lang } = useLang();
  const language: TTSLanguage = lang === "ar" ? "ar" : "en";
  const ar = language === "ar";
  const callVoices = useServerFn(listElevenLabsVoices);
  const callTTS = useServerFn(synthesizeClonedVoice);
  const [voices, setVoices] = useState<ElevenLabsVoiceInfo[]>([]);
  const [defaultVoiceIds, setDefaultVoiceIds] = useState<Record<TTSLanguage, string | null>>({ ar: null, en: null });
  const [voiceId, setVoiceId] = useState("");
  const [text, setText] = useState(() => DEFAULT_TEXT[language]);
  const [audio, setAudio] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listing, setListing] = useState(true);
  const previousLanguage = useRef(language);

  const suitableVoices = voices.filter((voice) => {
    if (voice.voice_id === defaultVoiceIds[language]) return true;
    return language === "ar" ? isGulfArabicVoice(voice) : isEnglishVoice(voice);
  });

  useEffect(() => {
    let current = true;
    (async () => {
      try {
        const result = (await callVoices()) as VoicesResponse;
        if (!current) return;
        setVoices(result.voices ?? []);
        setDefaultVoiceIds(result.defaultVoiceIds ?? { ar: null, en: null });
      } catch (e) {
        if (current) toast.error((e as Error).message);
      } finally {
        if (current) setListing(false);
      }
    })();
    return () => {
      current = false;
    };
  }, [callVoices]);

  useEffect(() => {
    const configured = defaultVoiceIds[language];
    setVoiceId(configured ?? recommendedVoiceId(voices, language) ?? "");
  }, [defaultVoiceIds, language, voices]);

  useEffect(() => {
    if (previousLanguage.current === language) return;
    const previousDefault = DEFAULT_TEXT[previousLanguage.current];
    setText((current) => (current === previousDefault ? DEFAULT_TEXT[language] : current));
    previousLanguage.current = language;
  }, [language]);

  async function speak() {
    setLoading(true);
    setAudio(null);
    try {
      const r = (await callTTS({
        data: { text, language, voice_id: voiceId || undefined },
      })) as { mime: string; base64: string };
      setAudio(`data:${r.mime};base64,${r.base64}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const localeHelp = ar
    ? "تُختار أصوات عربية ذات لهجة خليجية فقط عند توفرها. حدّد صوتاً سعودياً أو إماراتياً في إعدادات ElevenLabs."
    : "The English voice follows the platform language. Configure the preferred English voice in ElevenLabs settings.";

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl text-cream flex items-center gap-2">
          <Mic2 className="h-6 w-6 text-gold" /> {ar ? "الصوت الطبيعي (ElevenLabs)" : "Natural Voice (ElevenLabs)"}
        </h1>
        <p className="text-cream/60 text-sm mt-2">
          {ar
            ? "يُختار الصوت العربي الخليجي أو الإنجليزي تلقائياً حسب لغة المنصة."
            : "The voice language follows the platform language: Gulf Arabic or English."}
        </p>
      </header>

      <div className="rounded-xl border border-border/40 bg-card/40 p-5 grid gap-4">
        <div>
          <label className="block text-xs text-cream/60 mb-1">{ar ? "الصوت المناسب للغة الحالية" : "Voice for the current language"}</label>
          {listing ? (
            <div className="text-cream/60 text-sm flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />…</div>
          ) : suitableVoices.length > 0 ? (
            <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)} className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream">
              {suitableVoices.map((voice) => {
                const accent = voice.labels?.accent;
                return (
                  <option key={voice.voice_id} value={voice.voice_id}>
                    {voice.name}{accent ? ` · ${accent}` : ""}{voice.category ? ` · ${voice.category}` : ""}
                  </option>
                );
              })}
            </select>
          ) : (
            <p role="status" className="text-sm text-amber-300">
              {ar
                ? "لا يوجد صوت خليجي عربي مناسب في الحساب. أضف صوتاً سعودياً أو إماراتياً ثم حدّده كـ default_voice_ar_id."
                : "No English voice is available. Set default_voice_en_id in ElevenLabs integration settings."}
            </p>
          )}
        </div>

        <p className="text-xs text-cream/50 leading-relaxed">{localeHelp}</p>

        <div>
          <label className="block text-xs text-cream/60 mb-1">{ar ? "النص" : "Text"}</label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5}
            className="w-full rounded-md border border-border/40 bg-background/40 px-3 py-2 text-cream" />
        </div>

        <button onClick={speak} disabled={loading || listing || !text.trim() || !voiceId}
          className="inline-flex items-center gap-2 self-start rounded-md bg-gold px-4 py-2 text-sm font-semibold text-navy-deep hover:bg-gold-soft disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {ar ? "توليد الصوت" : "Synthesize"}
        </button>

        {audio && <audio controls src={audio} className="w-full" />}
      </div>
    </div>
  );
}
