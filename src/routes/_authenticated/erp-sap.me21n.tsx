import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/me21n")({
  component: () => <SapWorkbench tcode="ME21N" />,
});
