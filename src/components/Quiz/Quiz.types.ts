import type { FlashCard } from "@/lib/topics";

export type QuizProps = {
  cards: FlashCard[];
  topicSlug: string;
};

export type SwipeDirection = "left" | "right";
