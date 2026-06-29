import { createFileRoute } from "@tanstack/react-router";
import { FutureLeadersHubPage } from "./future-leaders";

export const Route = createFileRoute("/_authenticated/future-leaders/")({
  head: () => ({ meta: [{ title: "BMK Future Leaders" }] }),
  component: FutureLeadersHubPage,
});