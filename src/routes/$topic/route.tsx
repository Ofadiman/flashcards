import { createFileRoute, notFound, rootRouteId } from "@tanstack/react-router";
import { TopicLayout } from "@/components/TopicLayout/TopicLayout";
import { loadTopic } from "@/lib/topics";

export const Route = createFileRoute("/$topic")({
  beforeLoad: async ({ params }) => {
    const topic = await loadTopic(params.topic);
    if (!topic) throw notFound({ routeId: rootRouteId });
    return { topic };
  },
  component: TopicRoute,
});

function TopicRoute() {
  const { topic } = Route.useRouteContext();
  return <TopicLayout topic={topic} />;
}
