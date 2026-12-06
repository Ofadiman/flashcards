import { expect, test as base, type Page } from "@playwright/test";
import css from "../content/css.json" with { type: "json" };
import { loadTopics } from "../scripts/content";
import { startPwaServer } from "./helpers/pwa-server";

type UpdateServer = Awaited<ReturnType<typeof startPwaServer>>;

const test = base.extend<{ updateServer: UpdateServer }>({
  updateServer: async ({ page }, provide) => {
    const server = await startPwaServer();
    try {
      await page.goto(server.url);
      await provide(server);
    } finally {
      await server.close();
    }
  },
});

const cardCount = css.cards.length;

function topicRow(page: Page, title: string) {
  return page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: title, exact: true }),
  });
}

async function waitForOfflineAvailability(page: Page) {
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
}

async function publishUpdate(page: Page, server: UpdateServer) {
  server.update();
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("Missing service worker registration.");
    await registration.update();
  });
}

test("learn and quiz on every topic offline after visiting the topic list once", async ({
  page,
  context,
}) => {
  const topics = await loadTopics();
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
  await waitForOfflineAvailability(page);
  await context.setOffline(true);
  await page.reload();

  for (const topic of topics) {
    await topicRow(page, topic.title)
      .getByRole("link", { name: "Learn" })
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      topic.title,
    );
    await expect(
      page.getByRole("article").getByRole("heading", { level: 2 }),
    ).toHaveCount(topic.cards.length);

    await page
      .getByRole("navigation")
      .getByRole("link", { name: "Quiz" })
      .click();
    const quiz = page.getByRole("main");
    await expect(
      quiz.getByText(
        `${topic.cards.length} of ${topic.cards.length} cards left`,
      ),
    ).toBeVisible();
    await quiz.getByRole("heading", { level: 2 }).click();
    await expect(
      quiz
        .locator("p, pre")
        .filter({ hasNotText: /^\d+ of \d+ cards left$/ })
        .first(),
    ).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(
      quiz.getByText(
        `${topic.cards.length - 1} of ${topic.cards.length} cards left`,
      ),
    ).toBeVisible();
    await page.getByRole("link", { name: "Flash Cards" }).click();
  }
});

for (const action of ["Later", "Reload"] as const) {
  test(`choosing ${action} on an update ${action === "Later" ? "keeps quiz progress" : "restarts the quiz offline"}`, async ({
    page,
    context,
    updateServer,
  }) => {
    await topicRow(page, css.title).getByRole("link", { name: "Quiz" }).click();
    const inProgress = page.getByText(
      `${cardCount - 1} of ${cardCount} cards left`,
    );
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }),
    ).toBeVisible();
    await waitForOfflineAvailability(page);
    await page.keyboard.press("ArrowRight");
    await expect(inProgress).toBeVisible();

    await publishUpdate(page, updateServer);
    const prompt = page.getByRole("status", { name: "App update" });
    await expect(prompt).toBeVisible();
    await expect(inProgress).toBeVisible();
    if (action === "Reload") await context.setOffline(true);
    await prompt.getByRole("button", { name: action, exact: true }).click();

    const remaining = action === "Reload" ? cardCount : cardCount - 1;
    await expect(
      page.getByText(`${remaining} of ${cardCount} cards left`),
    ).toBeVisible();
    await expect(prompt).toBeHidden();
    await page.keyboard.press("ArrowRight");
    await expect(
      page.getByText(`${remaining - 1} of ${cardCount} cards left`),
    ).toBeVisible();
    await expect(prompt).toBeHidden();
  });
}

test("a quiz link still opens offline in a tab that deferred the update", async ({
  page,
  context,
  updateServer,
}) => {
  await waitForOfflineAvailability(page);
  const quizLink = topicRow(page, css.title).getByRole("link", {
    name: "Quiz",
  });
  // Wait for the hovered link to preload its quiz before the other tab updates.
  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.ok() &&
        /\/quiz-[^/]+\.js$/.test(new URL(response.url()).pathname),
    ),
    quizLink.hover(),
  ]);

  const accepting = await context.newPage();
  await accepting.goto(`${updateServer.url}#/css/quiz`);
  await expect(
    accepting.getByRole("main").getByRole("heading", { level: 2 }),
  ).toBeVisible();
  await accepting.keyboard.press("ArrowRight");
  await expect(
    accepting.getByText(`${cardCount - 1} of ${cardCount} cards left`),
  ).toBeVisible();
  await publishUpdate(accepting, updateServer);
  await page
    .getByRole("status", { name: "App update" })
    .getByRole("button", { name: "Later" })
    .click();
  await accepting
    .getByRole("status", { name: "App update" })
    .getByRole("button", { name: "Reload" })
    .click();
  await expect(
    accepting.getByText(`${cardCount} of ${cardCount} cards left`),
  ).toBeVisible();

  await context.setOffline(true);
  await quizLink.click();
  await expect(
    page.getByRole("main").getByRole("heading", { level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByText(`${cardCount} of ${cardCount} cards left`),
  ).toBeVisible();
});
