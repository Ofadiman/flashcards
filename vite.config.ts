import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { contentPlugin } from "./scripts/content-plugin.ts";

const BASE_PATH = "/flashcards/" as const;

export default defineConfig({
  base: BASE_PATH,
  build: { sourcemap: "hidden" },
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    contentPlugin(),
    tailwindcss(),
    react(),
    VitePWA({
      registerType: "prompt",
      scope: BASE_PATH,
      manifest: {
        id: BASE_PATH,
        name: "Flash Cards",
        short_name: "Flash Cards",
        description:
          "Learn topics with question and answer flashcards and randomized quizzes.",
        lang: "en",
        start_url: BASE_PATH,
        scope: BASE_PATH,
        display: "standalone",
        theme_color: "#171717",
        background_color: "#ffffff",
        icons: [
          {
            src: "icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: [
          "**/*.{js,css,html,woff2,webmanifest}",
          "icons/*.{png,svg}",
          "favicon.ico",
        ],
        navigateFallback: `${BASE_PATH}index.html`,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
      },
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
