import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/fbl1n")({
  component: () => <SapWorkbench tcode="FBL1N" />,
});
