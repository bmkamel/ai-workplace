import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/dev-studio")({
  head: () => ({ meta: [{ title: "BMK AI Development Studio" }, { name: "robots", content: "noindex" }] }),
});
