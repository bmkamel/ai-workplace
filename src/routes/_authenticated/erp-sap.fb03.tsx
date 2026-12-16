import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/fb03")({
  validateSearch: z.object({ doc: z.string().optional() }),
  component: Fb03Page,
});

function Fb03Page() {
  const { doc } = Route.useSearch();
  return <SapWorkbench tcode="FB03" initialDoc={doc} />;
}
