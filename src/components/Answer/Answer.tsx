import { highlightedCode } from "virtual:flashcards";
import { InlineContent } from "../InlineContent/InlineContent";
import type { AnswerProps } from "./Answer.types";

export function Answer({ card }: AnswerProps) {
  return card.answer.map((block, index) => {
    if (block.type === "paragraph")
      return (
        <p key={index}>
          <InlineContent nodes={block.children} />
        </p>
      );
    // Only Shiki's escaped, build-generated HTML enters this path; content has no raw HTML node.
    return (
      <div
        key={index}
        dangerouslySetInnerHTML={{
          __html:
            highlightedCode[JSON.stringify([block.language, block.value])] ??
            "",
        }}
      />
    );
  });
}
