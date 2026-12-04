import { writeFile, unlink } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const routeFile = new URL("../../src/routes/e2e-route.tsx", import.meta.url);
const routeSource = `import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/e2e-route")({
  component: () => <h1>Generated route works</h1>,
});
`;

test("adding and removing a route file updates routing without a manual registry", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Flash Cards", exact: true }),
  ).toBeVisible();
  await writeFile(routeFile, routeSource, { flag: "wx" });
  try {
    await page.goto("#/e2e-route");
    await expect(
      page.getByRole("heading", { name: "Generated route works" }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Generated route works" }),
    ).toBeVisible();
    await unlink(routeFile);
    await expect(
      page.getByRole("heading", { name: "Page not found" }),
    ).toBeVisible();
    await expect(page).toHaveTitle("Page not found | Flash Cards");
  } finally {
    await unlink(routeFile).catch(() => undefined);
  }
});
