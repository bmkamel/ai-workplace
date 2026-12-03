import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [
    { title: "BMK Learner Dashboard | لوحة المتدرب" },
    { name: "description", content: "Your career target, current task, learning results and next step on BMK." },
    { property: "og:title", content: "BMK Learner Dashboard" },
    { property: "og:description", content: "Follow your personal accounting training journey." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
});
