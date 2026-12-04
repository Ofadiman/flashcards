import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { contentPlugin } from "./scripts/content-plugin.ts";

const base = "/flashcards/";

export default defineConfig({
  base,
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    contentPlugin(),
    tailwindcss(),
    react(),
    VitePWA({
      registerType: "prompt",
      scope: base,
      manifest: {
        id: base,
        name: "Flash Cards",
        short_name: "Flash Cards",
        description:
          "Learn topics with question and answer flashcards and randomized quizzes.",
        lang: "en",
        start_url: base,
        scope: base,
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
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
      },
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
