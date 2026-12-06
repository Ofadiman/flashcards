/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

declare module "virtual:flashcards" {
  export const topics: import("../schemas/topic.schema.ts").Topic[];
  export const highlightedCode: Record<string, string>;
}
