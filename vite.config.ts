import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";

const BASE_PATH = "/flashcards/" as const;
const CONTENT_DIRECTORY = fileURLToPath(new URL("./content/", import.meta.url));
const TOPIC_CHUNK_PATTERN = "assets/topic-[name]-[hash].js" as const;
const CHUNK_PATTERN = "assets/[name]-[hash].js" as const;

export default defineConfig({
  base: BASE_PATH,
  build: { sourcemap: "hidden" },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            chunkFileNames: ({ facadeModuleId }) =>
              facadeModuleId?.startsWith(CONTENT_DIRECTORY)
                ? TOPIC_CHUNK_PATTERN
                : CHUNK_PATTERN,
          },
        },
      },
    },
  },
  plugins: [
    tanstackStart({
      router: { basepath: BASE_PATH },
      prerender: { enabled: true },
      pages: [{ path: "/topics.json" }],
      spa: {
        enabled: true,
        maskPath: "/404",
        prerender: { outputPath: "/404" },
      },
    }),
    tailwindcss(),
    react(),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
