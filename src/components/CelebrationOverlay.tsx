import { useEffect, useState } from "react";
import { Trophy, Sparkles, X } from "lucide-react";
import { playChime } from "@/lib/sounds";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  message?: string;
  tier?: "bronze" | "silver" | "gold" | "platinum";
};

const TIER_COLORS: Record<string, string> = {
  bronze: "from-amber-700 to-amber-500",
  silver: "from-slate-400 to-slate-200",
  gold: "from-yellow-500 to-yellow-300",
  platinum: "from-cyan-400 to-purple-400",
};

export function CelebrationOverlay({ open, onClose, title, message, tier = "gold" }: Props) {
  const [pieces] = useState(() => Array.from({ length: 40 }, (_, i) => i));

  useEffect(() => {
    if (open) {
      void playChime();
      const t = setTimeout(onClose, 4200);
      return () => clearTimeout(t);
    }
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="assertive"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in"
    >
      {/* confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pieces.map((i) => (
          <span
            key={i}
            className="absolute block w-2 h-3 rounded-sm animate-[fall_2.5s_linear]"
            style={{
              left: `${(i * 137) % 100}%`,
              top: `-10%`,
              background: ["#D4AF37", "#F5E6B3", "#8B7355", "#FFF7D6"][i % 4],
              animationDelay: `${(i % 10) * 0.15}s`,
              transform: `rotate(${(i * 37) % 360}deg)`,
            }}
          />
        ))}
      </div>

      <div className={`relative rounded-2xl border-2 border-gold/60 bg-gradient-to-br ${TIER_COLORS[tier]} p-1 max-w-md mx-4 shadow-2xl animate-in zoom-in-90`}>
        <div className="rounded-xl bg-navy-deep/95 px-8 py-10 text-center">
          <button onClick={onClose} aria-label="close" className="absolute top-3 end-3 text-cream/60 hover:text-cream">
            <X className="h-4 w-4" />
          </button>
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gold/20 mb-4">
            <Trophy className="h-8 w-8 text-gold" />
          </div>
          <h2 className="font-display text-2xl font-bold text-cream mb-2 inline-flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-gold" />
            {title}
            <Sparkles className="h-5 w-5 text-gold" />
          </h2>
          {message && <p className="text-cream/80 text-sm">{message}</p>}
        </div>
      </div>

      <style>{`@keyframes fall { to { transform: translateY(110vh) rotate(720deg); opacity: 0.2; } }`}</style>
    </div>
  );
}
