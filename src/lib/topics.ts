import { topics } from "virtual:flashcards";

export { topics };
export type { Topic, FlashCard } from "../generated/topic.d.ts";

export function getTopic(slug: string) {
  return topics.find((topic) => topic.slug === slug);
}
