import { createFileRoute } from "@tanstack/react-router";
import { SapWorkbench } from "@/components/sap/SapWorkbench";

export const Route = createFileRoute("/_authenticated/erp-sap/fs10n")({
  component: () => <SapWorkbench tcode="FS10N" />,
});
