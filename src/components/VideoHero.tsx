import { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

type Props = {
  src: string;
  poster?: string;
  className?: string;
  rounded?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  overlay?: React.ReactNode;
  controls?: boolean;
  aspect?: string; // tailwind aspect class e.g. "aspect-video"
};

export function VideoHero({
  src,
  poster,
  className = "",
  rounded = true,
  autoPlay = true,
  loop = true,
  overlay,
  controls = true,
  aspect = "aspect-video",
}: Props) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (autoPlay) v.play().catch(() => setPlaying(false));
  }, [autoPlay]);

  function toggle() {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }

  function toggleMute() {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }

  return (
    <div
      className={`relative overflow-hidden ${rounded ? "rounded-2xl" : ""} ${aspect} bg-navy-deep border border-gold/20 shadow-2xl ${className}`}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        playsInline
        controls={!controls}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/70 via-transparent to-transparent pointer-events-none" />
      {overlay && <div className="absolute inset-0">{overlay}</div>}
      {controls && (
        <div className="absolute bottom-3 end-3 flex items-center gap-2 z-10">
          <button
            onClick={toggle}
            className="w-9 h-9 rounded-full bg-navy/80 backdrop-blur border border-gold/30 text-gold hover:bg-gold hover:text-navy transition-colors flex items-center justify-center"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleMute}
            className="w-9 h-9 rounded-full bg-navy/80 backdrop-blur border border-gold/30 text-gold hover:bg-gold hover:text-navy transition-colors flex items-center justify-center"
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
