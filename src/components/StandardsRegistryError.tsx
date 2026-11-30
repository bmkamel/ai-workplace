import { useRouter } from "@tanstack/react-router";
import { RefreshCw } from "lucide-react";
import { useLang } from "@/i18n/LanguageProvider";
import { Button } from "@/components/ui/button";

export function StandardsRegistryError() {
  const { lang } = useLang();
  const router = useRouter();
  return <div role="alert" className="mx-auto max-w-3xl p-6 text-foreground">
    <h1 className="text-xl font-semibold">{lang === "ar" ? "تعذّر تحميل سجل المعايير" : "Standards registry unavailable"}</h1>
    <p className="my-3 text-muted-foreground">{lang === "ar" ? "يلزم حساب إدارة واتصال متاح لقراءة السجل." : "An admin account and an available connection are required."}</p>
    <Button variant="outline" onClick={() => { void router.invalidate(); }}><RefreshCw />{lang === "ar" ? "إعادة المحاولة" : "Retry"}</Button>
  </div>;
}