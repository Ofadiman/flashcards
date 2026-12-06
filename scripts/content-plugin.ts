import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHighlighter } from "shiki";
import { runnerImport, type Plugin } from "vite";

const MODULE_ID = "virtual:flashcards" as const;
const RESOLVED_ID = `\0${MODULE_ID}` as const;
const CONTENT_DIRECTORY = fileURLToPath(new URL("../content", import.meta.url));
const CONTENT_MODULE = fileURLToPath(new URL("./content.ts", import.meta.url));
const TOPIC_SCHEMA_PATH = fileURLToPath(
  new URL("../schemas/topic.schema.ts", import.meta.url),
);

export function contentPlugin(): Plugin {
  return {
    name: "flashcards-content",
    configureServer(devServer) {
      // Watch the directory as well, so adding or deleting a topic reloads the catalog.
      devServer.watcher.add([
        CONTENT_DIRECTORY,
        CONTENT_MODULE,
        TOPIC_SCHEMA_PATH,
      ]);
      devServer.watcher.on("all", (event, file) => {
        if (!["add", "change", "unlink"].includes(event)) return;
        if (
          file !== CONTENT_MODULE &&
          file !== TOPIC_SCHEMA_PATH &&
          !(path.dirname(file) === CONTENT_DIRECTORY && file.endsWith(".ts"))
        )
          return;
        const module = devServer.moduleGraph.getModuleById(RESOLVED_ID);
        if (module) devServer.moduleGraph.invalidateModule(module);
        devServer.ws.send({ type: "full-reload" });
      });
    },
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return;
      this.addWatchFile(CONTENT_MODULE);
      const { module, dependencies } =
        await runnerImport<typeof import("./content.ts")>(CONTENT_MODULE);
      for (const file of dependencies) this.addWatchFile(file);
      const topics = module.TOPICS;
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
