import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/site/LegalPage";

export const Route = createFileRoute("/refund-policy")({
  head: () => ({
    meta: [
      { title: "RefundPolicy — BMK Career Simulation" },
      { name: "description", content: "RefundPolicy of BMK Career Simulation (careersimulation.org)." },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://careersimulation.org/refund-policy" }],
  }),
  component: () => <LegalPage slug="refund-policy" />,
});
