import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/ipsas-government")({
  head: () => ({ meta: [{ title: "IPSAS الحكومية — BMK" }] }),
});
