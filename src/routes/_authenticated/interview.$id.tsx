import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/interview/$id")({
  head: () => ({ meta: [{ title: "المقابلة الافتراضية — BMK" }] }),
});
