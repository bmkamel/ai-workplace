import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/career-paths")({
  component: () => <Outlet />,
});
