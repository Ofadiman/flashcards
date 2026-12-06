import { z } from "zod";

const NONBLANK = /\S/;
const TOPIC_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CODE_LANGUAGES = ["html", "css", "js", "jsx", "tsx", "text"] as const;

const TEXT_SCHEMA = z.strictObject({
  type: z.literal("text"),
  value: z.string().min(1),
});

const INLINE_CODE_SCHEMA = z.strictObject({
  type: z.literal("inlineCode"),
  value: z.string().regex(NONBLANK),
});

const INLINE_SCHEMA = z.discriminatedUnion("type", [
  TEXT_SCHEMA,
  INLINE_CODE_SCHEMA,
]);

const PARAGRAPH_SCHEMA = z.strictObject({
  type: z.literal("paragraph"),
  children: z.array(INLINE_SCHEMA).min(1),
});

const CODE_BLOCK_SCHEMA = z.strictObject({
  type: z.literal("code"),
  language: z.enum(CODE_LANGUAGES),
  value: z.string().regex(NONBLANK),
});

const FLASH_CARD_SCHEMA = z.strictObject({
  question: z.array(INLINE_SCHEMA).min(1),
  answer: z
    .array(z.discriminatedUnion("type", [PARAGRAPH_SCHEMA, CODE_BLOCK_SCHEMA]))
    .min(1),
});

export const TOPIC_SCHEMA = z.strictObject({
  slug: z.string().regex(TOPIC_SLUG),
  title: z.string().regex(NONBLANK),
  cards: z.array(FLASH_CARD_SCHEMA).min(1),
});

export type Topic = z.infer<typeof TOPIC_SCHEMA>;
export type FlashCard = z.infer<typeof FLASH_CARD_SCHEMA>;
export type Inline = z.infer<typeof INLINE_SCHEMA>;
