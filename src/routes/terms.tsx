import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms — BMK Career Simulation" },
      { name: "description", content: "Terms of BMK Career Simulation (careersimulation.org)." },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/terms" }],
  }),
  component: () => <LegalPage slug="terms" />,
});
