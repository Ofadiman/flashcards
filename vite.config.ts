import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "vite";
import { contentPlugin } from "./scripts/content-plugin.ts";

export default defineConfig({
  base: "/flashcards/",
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    contentPlugin(),
    tailwindcss(),
    react(),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
