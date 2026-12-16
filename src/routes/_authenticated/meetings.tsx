import { createFileRoute } from "@tanstack/react-router";
import { useLang } from "@/i18n/LanguageProvider";
import { MeetingsPanel } from "@/components/MeetingsPanel";

export const Route = createFileRoute("/_authenticated/meetings")({
  head: () => ({ meta: [{ title: "الاجتماعات — BMK Career Simulation" }] }),
  component: MeetingsPage,
});

function MeetingsPage() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return (
    <div className="mx-auto max-w-6xl px-4 lg:px-8 py-10">
      <h1 className="font-display text-2xl font-bold text-cream mb-1">{ar ? "الاجتماعات الافتراضية" : "Virtual meetings"}</h1>
      <p className="text-cream/60 text-sm mb-6">
        {ar
          ? "اجتماعات محاكاة مع زملاء خياليين: محاضر وبنود عمل تُحفظ في حسابك، ويتذكرها الزملاء والمدير في الاجتماعات التالية."
          : "Simulated meetings with fictional colleagues: minutes and action items are saved to your account and recalled by colleagues and your manager in later meetings."}
      </p>
      <MeetingsPanel />
    </div>
  );
}
