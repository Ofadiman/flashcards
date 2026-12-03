import { highlightedCode } from "virtual:flashcards";
import type { FlashCard, Inline } from "../generated/topic.d.ts";

function InlineContent({ nodes }: { nodes: Inline[] }) {
  return nodes.map((node, index) =>
    node.type === "inlineCode" ? (
      <code key={index}>{node.value}</code>
    ) : (
      node.value
    ),
  );
}

export function Question({ card }: { card: FlashCard }) {
  return (
    <h2>
      <InlineContent nodes={card.question} />
    </h2>
  );
}

export function Answer({ card }: { card: FlashCard }) {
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
