import path from "node:path";
import { createHighlighter } from "shiki";
import type { Plugin } from "vite";
import {
  contentDirectory,
  generateTypes,
  loadTopics,
  schemaPath,
} from "./content.ts";

const moduleId = "virtual:flashcards";
const resolvedId = `\0${moduleId}`;

export function contentPlugin(): Plugin {
  return {
    name: "flashcards-content",
    async buildStart() {
      await generateTypes(true);
      await loadTopics();
    },
    configureServer(devServer) {
      // Watch the directory as well, so adding or deleting a topic reloads the catalog.
      devServer.watcher.add([contentDirectory, schemaPath]);
      devServer.watcher.on("all", (event, file) => {
        if (!["add", "change", "unlink"].includes(event)) return;
        if (
          file !== schemaPath &&
          !(path.dirname(file) === contentDirectory && file.endsWith(".json"))
        )
          return;
        const module = devServer.moduleGraph.getModuleById(resolvedId);
        if (module) devServer.moduleGraph.invalidateModule(module);
        devServer.ws.send({ type: "full-reload" });
      });
    },
    resolveId(id) {
      return id === moduleId ? resolvedId : undefined;
    },
    async load(id) {
      if (id !== resolvedId) return;
      this.addWatchFile(schemaPath);
      await generateTypes(true);
      const topics = await loadTopics();
      for (const topic of topics)
        this.addWatchFile(path.join(contentDirectory, `${topic.slug}.json`));
      const blocks = topics.flatMap((topic) =>
        topic.cards.flatMap((card) =>
          card.answer.filter((block) => block.type === "code"),
        ),
      );
      const highlighter = await createHighlighter({
        themes: ["github-light", "github-dark"],
        langs: [...new Set(blocks.map((block) => block.language))],
      });
      try {
        const highlightedCode = Object.fromEntries(
          blocks.map((block) => [
            JSON.stringify([block.language, block.value]),
            highlighter.codeToHtml(block.value, {
              lang: block.language,
              themes: { light: "github-light", dark: "github-dark" },
              defaultColor: "light-dark()",
            }),
          ]),
        );
        return `export const topics = ${JSON.stringify(topics)}; export const highlightedCode = ${JSON.stringify(highlightedCode)};`;
      } finally {
        highlighter.dispose();
      }
    },
  };
}
