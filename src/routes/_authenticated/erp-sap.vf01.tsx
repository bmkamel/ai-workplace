import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/vf01")({
  component: () => <SapWorkbench tcode="VF01" />,
});
