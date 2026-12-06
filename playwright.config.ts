import { defineConfig, devices } from "@playwright/test";

const BASE_URL = "http://127.0.0.1:4318/flashcards/" as const;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 1 : 0,
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command:
      "pnpm run build:prod && pnpm exec vite preview --host 127.0.0.1 --port 4318 --strictPort",
    url: BASE_URL,
    reuseExistingServer: !process.env["CI"],
  },
});
