import { z } from "zod";
import { TOPIC_SCHEMA } from "../../schemas/topic.schema.ts";
import { loadTopic, TOPIC_SLUGS, type TopicSummary } from "./topics";

export async function loadTopicCatalog(): Promise<TopicSummary[]> {
  if (TOPIC_SLUGS.length === 0) {
    throw new Error("content must contain at least one topic TypeScript file.");
  }

  return Promise.all(
    TOPIC_SLUGS.map(async (slug) => {
      const result = TOPIC_SCHEMA.safeParse(await loadTopic(slug));
      if (!result.success) {
        throw new Error(`${slug}.ts:\n${z.prettifyError(result.error)}`);
      }
      const { slug: topicSlug, title, cards } = result.data;
      if (topicSlug !== slug) {
        throw new Error(`${slug}.ts: slug must match the filename.`);
      }
      return { slug, title, cardCount: cards.length };
    }),
  );
}
