import { Eye, X } from "lucide-react";
import { useIsRealAdmin, usePreviewAsUser } from "@/hooks/use-page-visibility";
import { useLang } from "@/i18n/LanguageProvider";

/** Floating bar shown while an admin browses the site as a normal user. */
export function PreviewModeBanner() {
  const isRealAdmin = useIsRealAdmin();
  const { previewAsUser, setPreviewAsUser } = usePreviewAsUser();
  const { lang, dir } = useLang();

  if (!isRealAdmin || !previewAsUser) return null;

  return (
    <div
      dir={dir}
      className="fixed inset-x-0 bottom-4 z-[60] mx-auto flex w-fit items-center gap-3 rounded-full border border-gold/50 bg-navy-deep/95 px-4 py-2 text-sm text-cream shadow-lg backdrop-blur"
    >
      <Eye className="h-4 w-4 text-gold" />
      <span>
        {lang === "ar"
          ? "أنت تعاين المنصة كمستخدم عادي — الصفحات المخفية محجوبة عنك الآن"
          : "Previewing as a normal user — hidden pages are blocked for you"}
      </span>
      <button
        type="button"
        onClick={() => setPreviewAsUser(false)}
        className="inline-flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-navy-deep hover:bg-gold-soft"
      >
        <X className="h-3.5 w-3.5" />
        {lang === "ar" ? "إنهاء المعاينة" : "Exit preview"}
      </button>
    </div>
  );
}
