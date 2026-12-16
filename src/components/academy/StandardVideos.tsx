import { useEffect, useState } from "react";
import { Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatDuration } from "@/lib/video-catalog";
import { resolveVideoLanguage, type VideoLanguage } from "@/lib/video-language";

export type StandardVideo = {
  id: string;
  title: string;
  url: string;
  provider: string | null;
  language: string;
  sort_order: number;
  duration_sec?: number | null;
  transcript?: string | null;
  source?: string | null;
  rights?: string | null;
  status?: string | null;
};

/** Convert a YouTube/Vimeo URL to an embeddable URL. Returns null when unknown. */
export function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\./, "");
    if (h === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (h.endsWith("youtube.com")) {
      const id = u.searchParams.get("v") || u.pathname.split("/").pop();
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (h.endsWith("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
    if (url.match(/\.(mp4|webm|ogg)(\?|$)/i)) return url;
  } catch {
    /* ignore */
  }
  return null;
}

export function StandardVideos({
  academySlug,
  standardCode,
  isAr,
  showInProduction = true,
}: {
  academySlug: string;
  standardCode: string;
  isAr: boolean;
  /** Honest empty state instead of silently hiding (default on). */
  showInProduction?: boolean;
}) {
  const [videos, setVideos] = useState<StandardVideo[] | null>(null);
  // Default follows UI language; user may override per video (AR/EN toggle).
  const [langOverride, setLangOverride] = useState<VideoLanguage | null>(null);

  useEffect(() => {
    (async () => {
      const base = "id,title,url,provider,language,sort_order";
      // Metadata columns arrive with the standard_videos metadata migration;
      // fall back to the base columns until it is applied on Lovable Cloud.
      // Metadata columns are not in generated Supabase types yet; keep runtime fallback.
      let { data, error } = await (supabase as any)
        .from("standard_videos")
        .select(`${base},duration_sec,transcript,source,rights,status`)
        .eq("academy_slug", academySlug)
        .eq("standard_code", standardCode)
        .order("sort_order");
      if (error) {
        ({ data } = await supabase
          .from("standard_videos")
          .select(base)
          .eq("academy_slug", academySlug)
          .eq("standard_code", standardCode)
          .order("sort_order"));
      }
      const rows = ((data ?? []) as StandardVideo[]).filter(
        (v) => !v.status || v.status === "published",
      );
      setVideos(rows);
    })();
  }, [academySlug, standardCode]);

  if (videos === null) return null; // loading: no claim either way

  const available = [...new Set(videos.map((v) => (v.language === "en" ? "en" : "ar") as VideoLanguage))];
  const lang = resolveVideoLanguage(isAr, langOverride, available);
  const shown = videos.filter((v) => (v.language === "en" ? "en" : "ar") === lang);

  if (shown.length === 0) {
    if (!showInProduction) return null;
    return (
      <div className="pt-3 border-t border-border/30">
        <h5 className="text-xs font-bold uppercase tracking-wider text-gold mb-2 flex items-center gap-2">
          <Video className="h-3.5 w-3.5" />
          {isAr ? "فيديو شرح هذا المعيار" : "Explanation video for this standard"}
        </h5>
        <p className="text-sm text-cream/60">
          {isAr
            ? "قيد الإنتاج — يُضاف هنا فور نشره. الدرس والتطبيق العملي متاحان الآن."
            : "In production — it will appear here once published. The lesson and practice are available now."}
        </p>
      </div>
    );
  }

  return (
    <div className="pt-3 border-t border-border/30">
      <h5 className="text-xs font-bold uppercase tracking-wider text-gold mb-3 flex items-center gap-2">
        <Video className="h-3.5 w-3.5" />
        {isAr ? `فيديوهات شرح (${shown.length})` : `Explanation videos (${shown.length})`}
        {available.length > 1 ? (
          <span className="ms-auto flex gap-1" role="group" aria-label="Video language">
            {(["ar", "en"] as VideoLanguage[]).map((l) => (
              <button key={l} type="button" onClick={() => setLangOverride(l)} aria-pressed={lang === l}
                className={`px-2 py-0.5 rounded border ${lang === l ? "border-gold text-gold" : "border-border/40 text-cream/60"}`}>
                {l === "ar" ? "عربي" : "EN"}
              </button>
            ))}
          </span>
        ) : null}
      </h5>
      <div className="grid sm:grid-cols-2 gap-4">
        {shown.map((v) => {
          const embed = toEmbedUrl(v.url);
          const duration = formatDuration(v.duration_sec);
          return (
            <div key={v.id} className="rounded-md overflow-hidden border border-border/40 bg-background/40">
              {embed ? (
                embed.match(/\.(mp4|webm|ogg)(\?|$)/i) ? (
                  <video src={embed} controls className="w-full aspect-video bg-black" />
                ) : (
                  <iframe
                    src={embed}
                    title={v.title}
                    className="w-full aspect-video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 text-sm text-gold underline aspect-video grid place-items-center"
                >
                  {isAr ? "افتح الفيديو" : "Open video"}
                </a>
              )}
              <div className="px-3 py-2 text-sm text-cream/85">
                {v.title}
                {duration ? <span className="text-cream/50"> · {duration}</span> : null}
                <span className="text-cream/50"> · {v.language === "en" ? "EN" : "عربي"}</span>
              </div>
              {v.transcript ? (
                <details className="px-3 pb-3 text-sm text-cream/70">
                  <summary className="cursor-pointer text-gold">
                    {isAr ? "النص المصاحب" : "Transcript"}
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap">{v.transcript}</p>
                </details>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
