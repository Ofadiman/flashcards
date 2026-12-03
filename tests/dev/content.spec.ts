import { writeFile, unlink } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const topicFile = new URL("../../content/e2e-content.json", import.meta.url);
const topic = {
  $schema: "../schemas/topic.schema.json",
  slug: "e2e-content",
  title: "Live Topic",
  cards: [
    {
      question: [{ type: "text", value: "New question?" }],
      answer: [
        {
          type: "paragraph",
          children: [{ type: "text", value: "New answer." }],
        },
      ],
    },
  ],
};

test("development validates content and reloads additions, corrections, and deletions", async ({
  page,
}) => {
  await page.goto("./");
  await expect(
    page.getByRole("heading", { name: "Flash Cards", exact: true }),
  ).toBeVisible();
  await writeFile(topicFile, JSON.stringify(topic), { flag: "wx" });
  try {
    await expect(
      page.getByRole("heading", { name: "Live Topic" }),
    ).toBeVisible();
    await page.goto("#/e2e-content/learn");
    await expect(page.getByText("New answer.")).toBeVisible();
    await writeFile(topicFile, JSON.stringify({ ...topic, cards: [] }));
    await expect(page.locator("vite-error-overlay")).toBeVisible();
    await expect(page.locator("vite-error-overlay")).toContainText(
      "e2e-content.json",
    );
    await writeFile(topicFile, JSON.stringify(topic));
    await expect(page.getByText("New answer.")).toBeVisible();
    await page.goto("./");
    await unlink(topicFile);
    await expect(page.getByRole("heading", { name: "Live Topic" })).toHaveCount(
      0,
    );
  } finally {
    await unlink(topicFile).catch(() => undefined);
  }
});
