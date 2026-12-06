import { topics } from "virtual:flashcards";

export { topics };
export type { Topic, FlashCard } from "../../schemas/topic.schema.ts";

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug);
}
