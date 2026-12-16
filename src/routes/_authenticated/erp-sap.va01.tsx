import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/va01")({
  component: () => <SapWorkbench tcode="VA01" />,
});
