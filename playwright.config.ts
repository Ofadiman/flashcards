import { defineConfig, devices } from "@playwright/test";
import type { MonocartReporterOptions } from "monocart-reporter";

const COVERAGE_OUTPUT_DIRECTORY = "coverage/e2e" as const;
const APP_ENTRY_POINT = "src/main.tsx" as const;
const PORT = 4318 as const;
const BASE_URL = `http://127.0.0.1:${PORT}/flashcards/` as const;
const WEB_SERVER_COMMAND =
  `pnpm run build && pnpm exec vite preview --host 127.0.0.1 --port ${PORT} --strictPort` as const;

export default defineConfig({
  testDir: "./playwright/tests",
  outputDir: COVERAGE_OUTPUT_DIRECTORY,
  reporter: [
    [
      "monocart-reporter",
      {
        outputFile: `${COVERAGE_OUTPUT_DIRECTORY}/playwright.html`,
        clean: false,
        coverage: {
          outputDir: COVERAGE_OUTPUT_DIRECTORY,
          assetsPath: "./assets",
          reports: ["v8", "lcovonly", "json", "console-summary"],
          clean: false,
          sourceFilter: (source) =>
            source.startsWith("src/") &&
            !source.startsWith("src/generated/") &&
            source !== "src/routeTree.gen.ts" &&
            source !== APP_ENTRY_POINT,
        },
      } satisfies MonocartReporterOptions,
    ],
  ],
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: WEB_SERVER_COMMAND,
    url: BASE_URL,
    reuseExistingServer: false,
  },
});
