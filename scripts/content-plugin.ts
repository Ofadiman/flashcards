import path from "node:path";
import { fileURLToPath } from "node:url";
import Shiki from "@shikijs/markdown-it";
import MarkdownIt from "markdown-it";
import { runnerImport, type Plugin } from "vite";

const MODULE_ID = "virtual:flashcards" as const;
const RESOLVED_ID = `\0${MODULE_ID}` as const;
const CONTENT_DIRECTORY = fileURLToPath(new URL("../content", import.meta.url));
const CONTENT_MODULE = fileURLToPath(new URL("./content.ts", import.meta.url));
const TOPIC_SCHEMA_PATH = fileURLToPath(
  new URL("../schemas/topic.schema.ts", import.meta.url),
);
const CODE_LANGUAGES = ["html", "css", "js", "jsx", "tsx"] as const;

async function createMarkdown() {
  return new MarkdownIt({ html: false }).use(
    await Shiki({
      langs: [...CODE_LANGUAGES],
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: "light-dark()",
    }),
  );
}

export function contentPlugin(): Plugin {
  let markdown: ReturnType<typeof createMarkdown> | undefined;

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
      const renderer = await (markdown ??= createMarkdown());
      const topics = module.TOPICS.map((topic) => ({
        ...topic,
        cards: topic.cards.map(({ question, answer }) => ({
          question: renderer.renderInline(question),
          answer: renderer.render(answer),
        })),
      }));
      return `export const topics = ${JSON.stringify(topics)};`;
    },
  };
}
