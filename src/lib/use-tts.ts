import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { synthesizeSpeech } from "@/lib/tts.functions";

/** Split long text into TTS-friendly chunks (~600 chars) at sentence boundaries. */
export function chunkText(text: string, maxChars = 600): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return [clean];
  const parts = clean.match(/[^.!?؟…\n]+[.!?؟…]?/g) ?? [clean];
  const out: string[] = [];
  let cur = "";
  for (const p of parts) {
    if ((cur + p).length > maxChars && cur) {
      out.push(cur.trim());
      cur = "";
    }
    if (p.length > maxChars) {
      // hard split very long sentence by words
      const words = p.split(" ");
      let buf = "";
      for (const w of words) {
        if ((buf + " " + w).length > maxChars) {
          out.push(buf.trim());
          buf = w;
        } else {
          buf = buf ? buf + " " + w : w;
        }
      }
      if (buf) cur += buf + " ";
    } else {
      cur += p + " ";
    }
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

export type TTSState = "idle" | "loading" | "playing" | "paused";

/** Reusable TTS hook — handles chunked sequential playback with pause/stop. */
export function useTTS(opts?: { language?: "ar" | "en"; voice?: string }) {
  const synth = useServerFn(synthesizeSpeech);
  const [state, setState] = useState<TTSState>("idle");
  const [progress, setProgress] = useState({ idx: 0, total: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelRef = useRef(false);

  const stop = useCallback(() => {
    cancelRef.current = true;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setState("idle");
    setProgress({ idx: 0, total: 0 });
  }, []);

  const pause = useCallback(() => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setState("paused");
    }
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().catch(() => {});
      setState("playing");
    }
  }, []);

  const speak = useCallback(
    async (text: string) => {
      stop();
      cancelRef.current = false;
      const chunks = chunkText(text);
      setProgress({ idx: 0, total: chunks.length });
      setState("loading");
      try {
        for (let i = 0; i < chunks.length; i++) {
          if (cancelRef.current) return;
          setProgress({ idx: i + 1, total: chunks.length });
          const res = await synth({
            data: {
              text: chunks[i],
              language: opts?.language ?? "ar",
              voice: (opts?.voice as never) ?? "coral",
              persona: "neutral",
            },
          });
          if (cancelRef.current) return;
          const audio = new Audio(`data:${res.mime};base64,${res.audio}`);
          audioRef.current = audio;
          setState("playing");
          await new Promise<void>((resolve) => {
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
        if (!cancelRef.current) {
          setState("idle");
          setProgress({ idx: 0, total: 0 });
        }
      } catch (e) {
        console.error("[TTS]", e);
        setState("idle");
        throw e;
      }
    },
    [synth, stop, opts?.language, opts?.voice],
  );

  useEffect(() => () => stop(), [stop]);

  return { state, progress, speak, pause, resume, stop };
}
