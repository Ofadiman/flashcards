import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { PhrasingContent, RootContent } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";

export type FlashCard = {
  question: PhrasingContent[];
  answer: RootContent[];
};

export type Topic = {
  slug: string;
  title: string;
  cards: FlashCard[];
};

const contentDirectory = path.join(process.cwd(), "content");

function parseTopic(slug: string, markdown: string): Topic {
  const file = path.join("content", `${slug}.md`);
  const [titleHeading, ...nodes] = fromMarkdown(markdown).children;

  if (titleHeading?.type !== "heading" || titleHeading.depth !== 1) {
    throw new Error(`${file} must start with a "# " title heading.`);
  }

  const cards: FlashCard[] = [];

  for (const node of nodes) {
    if (node.type === "heading" && node.depth === 3) {
      cards.push({ question: node.children, answer: [] });
      continue;
    }

    if (node.type === "heading" && node.depth < 3) {
      throw new Error(
        `${file} has a level ${node.depth} heading on line ${node.position?.start.line}. Questions must use "### " headings.`,
      );
    }

    const card = cards.at(-1);

    if (!card) {
      throw new Error(`${file} has content before its first "### " question.`);
    }

    card.answer.push(node);
  }

  if (cards.length === 0) {
    throw new Error(`${file} has no "### " questions.`);
  }

  const unanswered = cards.find((card) => card.answer.length === 0);

  if (unanswered) {
    throw new Error(
      `${file} has a question without an answer: "${toString(unanswered.question)}".`,
    );
  }

  return { slug, title: toString(titleHeading), cards };
}

export const topics: Topic[] = readdirSync(contentDirectory)
  .filter((fileName) => fileName.endsWith(".md"))
  .sort()
  .map((fileName) =>
    parseTopic(
      path.basename(fileName, ".md"),
      readFileSync(path.join(contentDirectory, fileName), "utf8"),
    ),
  );

export function getTopic(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}
