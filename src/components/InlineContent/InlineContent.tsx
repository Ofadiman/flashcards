import type { InlineContentProps } from "./InlineContent.types";

export function InlineContent({ nodes }: InlineContentProps) {
  return nodes.map((node, index) =>
    node.type === "inlineCode" ? (
      <code key={index}>{node.value}</code>
    ) : (
      node.value
    ),
  );
}
