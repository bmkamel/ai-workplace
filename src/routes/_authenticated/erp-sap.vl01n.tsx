import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/vl01n")({
  component: () => <SapWorkbench tcode="VL01N" />,
});
