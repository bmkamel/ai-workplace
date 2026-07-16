/**
 * Lightweight UI sound layer. Respects a per-user mute preference stored in localStorage.
 * Uses WebAudio synth — no assets to load.
 */
const MUTE_KEY = "bmk_sounds_muted";

export function isMuted(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
}

async function playTone(freq: number, durationMs: number, type: OscillatorType = "sine", gain = 0.15) {
  if (typeof window === "undefined" || isMuted()) return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = gain;
    osc.connect(g).connect(ctx.destination);
    osc.start();
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
    osc.stop(ctx.currentTime + durationMs / 1000);
    setTimeout(() => void ctx.close(), durationMs + 100);
  } catch {
    /* audio unavailable */
  }
}

/** Cheerful 3-note chime for celebrations. */
export async function playChime(): Promise<void> {
  await playTone(660, 120, "triangle", 0.18);
  setTimeout(() => void playTone(880, 140, "triangle", 0.18), 130);
  setTimeout(() => void playTone(1320, 220, "triangle", 0.16), 280);
}

/** Short click for button presses. */
export async function playClick(): Promise<void> {
  await playTone(1200, 40, "square", 0.06);
}

/** Success ping. */
export async function playSuccess(): Promise<void> {
  await playTone(880, 90, "sine", 0.12);
  setTimeout(() => void playTone(1320, 130, "sine", 0.12), 90);
}
