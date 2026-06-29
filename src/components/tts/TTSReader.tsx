import { Play, Pause, Square, Loader2, Volume2 } from "lucide-react";
import { useTTS } from "@/lib/use-tts";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

type Props = {
  text: string;
  language?: "ar" | "en";
  /** "icon" = small circular button, "inline" = pill with label */
  variant?: "icon" | "inline";
  label?: string;
  className?: string;
};

/** Drop-in speaker button — reads any text aloud with pause/stop control. */
export function TTSReader({ text, language, variant = "icon", label, className = "" }: Props) {
  const { lang } = useLang();
  const isAr = lang === "ar";
  const { state, progress, speak, pause, resume, stop } = useTTS({
    language: language ?? (lang as "ar" | "en"),
  });

  const onClick = async () => {
    try {
      if (state === "idle") {
        if (!text?.trim()) return;
        await speak(text);
      } else if (state === "playing") {
        pause();
      } else if (state === "paused") {
        resume();
      } else if (state === "loading") {
        stop();
      }
    } catch (e) {
      toast.error(isAr ? "تعذّر تشغيل القارئ الصوتي" : "Voice reader failed", {
        description: String((e as Error).message ?? e).slice(0, 120),
      });
    }
  };

  const Icon =
    state === "loading"
      ? Loader2
      : state === "playing"
        ? Pause
        : state === "paused"
          ? Play
          : Volume2;

  const title = isAr
    ? state === "playing"
      ? "إيقاف مؤقت"
      : state === "paused"
        ? "استئناف"
        : state === "loading"
          ? `جارٍ التحميل ${progress.idx}/${progress.total}`
          : "استمع للنص"
    : state === "playing"
      ? "Pause"
      : state === "paused"
        ? "Resume"
        : state === "loading"
          ? `Loading ${progress.idx}/${progress.total}`
          : "Listen";

  if (variant === "inline") {
    return (
      <span className={`inline-flex items-center gap-1.5 ${className}`}>
        <button
          type="button"
          onClick={onClick}
          title={title}
          aria-label={title}
          className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold hover:bg-gold/25 transition-colors"
        >
          <Icon className={`h-3.5 w-3.5 ${state === "loading" ? "animate-spin" : ""}`} />
          {label ?? (isAr ? "استمع" : "Listen")}
          {state !== "idle" && state !== "loading" && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stop();
              }}
              className="ms-1 text-gold/70 hover:text-gold"
              aria-label={isAr ? "إيقاف" : "Stop"}
            >
              <Square className="h-3 w-3" />
            </button>
          )}
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`inline-grid place-items-center h-8 w-8 rounded-full bg-gold/15 text-gold hover:bg-gold/25 transition-colors ${className}`}
    >
      <Icon className={`h-4 w-4 ${state === "loading" ? "animate-spin" : ""}`} />
    </button>
  );
}
