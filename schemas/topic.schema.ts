import { z } from "zod";

const NONBLANK = /\S/;
const TOPIC_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const FLASH_CARD_SCHEMA = z.strictObject({
  question: z.string().regex(NONBLANK),
  answer: z.string().regex(NONBLANK),
});

export const TOPIC_SCHEMA = z.strictObject({
  slug: z.string().regex(TOPIC_SLUG),
  title: z.string().regex(NONBLANK),
  cards: z.array(FLASH_CARD_SCHEMA).min(1),
});

export type Topic = z.infer<typeof TOPIC_SCHEMA>;
export type FlashCard = z.infer<typeof FLASH_CARD_SCHEMA>;
export type TopicSummary = Pick<Topic, "slug" | "title"> & {
  cardCount: number;
};
