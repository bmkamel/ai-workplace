import { toast } from "sonner";
import { useLang } from "@/i18n/LanguageProvider";

/** One-click sharing to LinkedIn, X and WhatsApp, plus copy link. */
export function ShareButtons({ url, text, className = "" }: { url: string; text: string; className?: string }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  const links = [
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}` },
  ];
  const btn = "rounded-md border border-gold/40 px-3 py-1.5 text-xs text-gold hover:bg-gold/10";
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={btn}>{l.name}</a>
      ))}
      <button
        type="button"
        className={btn}
        onClick={() => navigator.clipboard.writeText(url).then(() => toast.success(ar ? "تم النسخ" : "Copied"))}
      >
        {ar ? "نسخ الرابط" : "Copy link"}
      </button>
    </div>
  );
}
