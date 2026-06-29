import { useEffect, useState } from "react";
import { Volume2, Loader2, Square } from "lucide-react";
import { useTTS } from "@/lib/use-tts";
import { useLang } from "@/i18n/LanguageProvider";
import { toast } from "sonner";

/**
 * Global floating reader — appears wherever the user selects any text on the
 * platform (≥ 12 chars). Click to read the selection aloud.
 */
export function SelectionReader() {
  const { lang } = useLang();
  const isAr = lang === "ar";
  const [sel, setSel] = useState<{ text: string; x: number; y: number } | null>(null);
  const { state, speak, stop, progress } = useTTS({ language: lang as "ar" | "en" });

  useEffect(() => {
    const onUp = () => {
      const s = window.getSelection();
      const t = s?.toString().trim() ?? "";
      if (!t || t.length < 12) {
        setSel(null);
        return;
      }
      const range = s!.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      // Avoid showing inside inputs/textareas
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || (active as HTMLElement).isContentEditable)
      )
        return;
      setSel({
        text: t,
        x: Math.min(window.innerWidth - 160, Math.max(8, rect.left + rect.width / 2 - 60)),
        y: Math.max(8, rect.top - 44),
      });
    };
    const onDown = (e: MouseEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt.closest("[data-tts-floating]")) return;
      // Hide if click outside; selection mouseup will re-show if still selecting
      setSel(null);
    };
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const onListen = async () => {
    if (!sel) return;
    try {
      await speak(sel.text);
    } catch (e) {
      toast.error(isAr ? "تعذّر التشغيل" : "Playback failed", {
        description: String((e as Error).message ?? e).slice(0, 120),
      });
    }
  };

  // Always show a persistent stop button while speaking
  if (state === "playing" || state === "paused" || state === "loading") {
    return (
      <div
        data-tts-floating
        className="fixed bottom-6 start-6 z-[60] flex items-center gap-2 rounded-full bg-navy-deep/95 border border-gold/40 shadow-xl px-3 py-2 backdrop-blur"
      >
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 text-gold animate-spin" />
        ) : (
          <Volume2 className="h-4 w-4 text-gold animate-pulse" />
        )}
        <span className="text-xs text-cream/90">
          {isAr ? "جارٍ القراءة" : "Reading"} {progress.total > 1 ? `(${progress.idx}/${progress.total})` : ""}
        </span>
        <button
          type="button"
          onClick={stop}
          className="ms-1 inline-grid place-items-center h-6 w-6 rounded-full bg-gold text-navy-deep hover:bg-gold/90"
          aria-label={isAr ? "إيقاف" : "Stop"}
        >
          <Square className="h-3 w-3" />
        </button>
      </div>
    );
  }

  if (!sel) return null;
  return (
    <button
      data-tts-floating
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onListen}
      style={{ left: sel.x, top: sel.y, position: "fixed" }}
      className="z-[60] inline-flex items-center gap-1.5 rounded-full bg-gold text-navy-deep px-3 py-1.5 text-xs font-semibold shadow-xl hover:bg-gold/90"
    >
      <Volume2 className="h-3.5 w-3.5" />
      {isAr ? "استمع للنص المحدد" : "Listen to selection"}
    </button>
  );
}
