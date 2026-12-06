import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:4318/flashcards/";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  retries: process.env["CI"] ? 1 : 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm build && pnpm start:prod --port 4318 --strictPort",
    url: baseURL,
    reuseExistingServer: !process.env["CI"],
  },
});
