import type { Topic } from "../../schemas/topic.schema.ts";

export type {
  Topic,
  FlashCard,
  TopicSummary,
} from "../../schemas/topic.schema.ts";

const CONTENT_PREFIX = "../../content/" as const;
const CONTENT_EXTENSION = ".ts" as const;
const TOPIC_MODULES = import.meta.glob<Topic>("../../content/*.ts", {
  import: "default",
});

export const TOPIC_SLUGS = Object.keys(TOPIC_MODULES)
  .map((file) => file.slice(CONTENT_PREFIX.length, -CONTENT_EXTENSION.length))
  .sort();

export function loadTopic(slug: string) {
  return TOPIC_MODULES[`${CONTENT_PREFIX}${slug}${CONTENT_EXTENSION}`]?.();
}
