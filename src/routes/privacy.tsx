import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy — BMK Career Simulation" },
      { name: "description", content: "Privacy of BMK Career Simulation (careersimulation.org)." },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/privacy" }],
  }),
  component: () => <LegalPage slug="privacy" />,
});
