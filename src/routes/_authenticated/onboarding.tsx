import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({ meta: [
    { title: "ابدأ رحلتك — BMK" },
    { name: "description", content: "اختر سياق تدريبك المحاسبي وتابع رحلتك الافتراضية في BMK." },
    { property: "og:title", content: "ابدأ رحلتك — BMK" },
    { property: "og:description", content: "Set up your BMK accounting training journey." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
});
