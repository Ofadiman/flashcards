/// <reference types="vite/client" />

declare module "virtual:flashcards" {
  export const topics: import("./generated/topic.d.ts").Topic[];
  export const highlightedCode: Record<string, string>;
}
