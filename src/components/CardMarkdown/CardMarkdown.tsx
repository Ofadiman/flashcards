import { parseInline } from "@tanstack/markdown";
import { Markdown, renderInlineReact } from "@tanstack/markdown/react";
import {
  CODE_THEME_CSS,
  CODE_THEME_HREF,
  MARKDOWN_HIGHLIGHTER,
} from "./CardMarkdown.constants";
import type { CardMarkdownProps } from "./CardMarkdown.types";

export function CardMarkdown({ source, inline }: CardMarkdownProps) {
  if (inline) {
    return parseInline(source).map((node, index) =>
      renderInlineReact(node, undefined, String(index)),
    );
  }

  return (
    <div className="flashcard-markdown">
      <style href={CODE_THEME_HREF} precedence="default">
        {CODE_THEME_CSS}
      </style>
      <Markdown highlighter={MARKDOWN_HIGHLIGHTER}>{source}</Markdown>
    </div>
  );
}
