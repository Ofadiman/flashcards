import { createFileRoute } from "@tanstack/react-router";
import { loadTopicCatalog } from "@/lib/topicCatalog.server";

export const Route = createFileRoute("/topics.json")({
  server: {
    handlers: {
      GET: async () => Response.json(await loadTopicCatalog()),
    },
  },
});
