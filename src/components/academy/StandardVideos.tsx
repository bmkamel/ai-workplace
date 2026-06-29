import { useEffect, useState } from "react";
import { Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export type StandardVideo = {
  id: string;
  title: string;
  url: string;
  provider: string | null;
  language: string;
  sort_order: number;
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
}: {
  academySlug: string;
  standardCode: string;
  isAr: boolean;
}) {
  const [videos, setVideos] = useState<StandardVideo[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("standard_videos")
        .select("id,title,url,provider,language,sort_order")
        .eq("academy_slug", academySlug)
        .eq("standard_code", standardCode)
        .order("sort_order");
      setVideos((data ?? []) as StandardVideo[]);
    })();
  }, [academySlug, standardCode]);

  if (videos.length === 0) return null;

  return (
    <div className="pt-3 border-t border-border/30">
      <h5 className="text-xs font-bold uppercase tracking-wider text-gold mb-3 flex items-center gap-2">
        <Video className="h-3.5 w-3.5" />
        {isAr ? `فيديوهات شرح (${videos.length})` : `Explanation videos (${videos.length})`}
      </h5>
      <div className="grid sm:grid-cols-2 gap-4">
        {videos.map((v) => {
          const embed = toEmbedUrl(v.url);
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
              <div className="px-3 py-2 text-sm text-cream/85">{v.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
