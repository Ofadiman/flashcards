import { createFileRoute, notFound, rootRouteId } from "@tanstack/react-router";

export const Route = createFileRoute("/$topic/")({
  beforeLoad: () => {
    throw notFound({ routeId: rootRouteId });
  },
});
