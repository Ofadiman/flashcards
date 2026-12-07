import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

const BASE_PATH = "/flashcards/" as const;
const CLIENT_OUTPUT = "dist/client" as const;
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
    VitePWA({
      outDir: CLIENT_OUTPUT,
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
          "**/*.{js,css,woff2,webmanifest}",
          "index.html",
          "404.html",
          "topics.json",
          "icons/*.{png,svg}",
          "favicon.ico",
        ],
        globIgnores: ["assets/topic-*.js"],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: new RegExp(`${BASE_PATH}assets/topic-[^/]+\\.js$`),
            handler: "CacheFirst",
            options: { cacheName: "flashcards-topics" },
          },
          {
            urlPattern: ({ request, sameOrigin }) =>
              sameOrigin && request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "flashcards-pages",
              precacheFallback: { fallbackURL: `${BASE_PATH}404.html` },
            },
          },
        ],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
      },
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
