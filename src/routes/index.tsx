import { createFileRoute } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { Home } from "@/components/Home/Home";
import { TITLE } from "@/components/Home/Home.i18n";
import { loadTopicCatalog } from "@/lib/topicCatalog.server";
import type { TopicSummary } from "@/lib/topics";

const getTopicCatalog = createIsomorphicFn()
  .server(loadTopicCatalog)
  .client(async (): Promise<TopicSummary[]> => {
    const response = await fetch(`${import.meta.env.BASE_URL}topics.json`);
    if (!response.ok) throw new Error("Could not load the topic catalog.");
    return response.json();
  });

export const Route = createFileRoute("/")({
  loader: () => getTopicCatalog(),
  staleTime: Infinity,
  component: HomeRoute,
  head: () => ({ meta: [{ title: TITLE }] }),
});

function HomeRoute() {
  return <Home topics={Route.useLoaderData()} />;
}
