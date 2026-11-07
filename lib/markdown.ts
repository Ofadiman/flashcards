import path from "node:path";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { Code, RootContent } from "mdast";
import { toHast, type Handler } from "mdast-util-to-hast";
import { cacheLife } from "next/cache";
import type { ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import {
  bundledLanguages,
  createHighlighter,
  type BundledLanguage,
} from "shiki";
import { visit } from "unist-util-visit";
import { topics, type FlashCard } from "@/lib/topics";

function isBundledLanguage(language: string): language is BundledLanguage {
  return Object.hasOwn(bundledLanguages, language);
}

const languages = new Set<BundledLanguage>();

for (const topic of topics) {
  for (const card of topic.cards) {
    visit({ type: "root", children: card.answer }, "code", (node) => {
      if (!node.lang) {
        return;
      }

      if (!isBundledLanguage(node.lang)) {
        throw new Error(
          `${path.join("content", `${topic.slug}.md`)} has a code block in an unsupported language: "${node.lang}".`,
        );
      }

      languages.add(node.lang);
    });
  }
}

const highlighter = await createHighlighter({
  themes: ["github-light", "github-dark"],
  langs: [...languages],
});

const highlightCode: Handler = (_state, node: Code) => {
  const [pre] = highlighter.codeToHast(node.value, {
    lang: node.lang ?? "text",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: "light-dark()",
  }).children;

  if (pre?.type !== "element") {
    throw new Error("Shiki did not return a <pre> element.");
  }

  return pre;
};

function renderMarkdown(nodes: RootContent[]): ReactNode {
  const tree = toHast(
    { type: "root", children: nodes },
    { handlers: { code: highlightCode } },
  );

  return toJsxRuntime(tree, { Fragment, jsx, jsxs });
}

export type RenderedFlashCard = {
  question: ReactNode;
  answer: ReactNode;
};

export async function renderFlashCards(
  cards: FlashCard[],
): Promise<RenderedFlashCard[]> {
  "use cache";
  cacheLife("max");

  return cards.map((card) => ({
    question: renderMarkdown([
      { type: "heading", depth: 2, children: card.question },
    ]),
    answer: renderMarkdown(card.answer),
  }));
}
