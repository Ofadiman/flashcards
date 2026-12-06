import { expect, test as base, type Page } from "@playwright/test";
import css from "../content/css.json" with { type: "json" };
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

const CARD_COUNT = css.cards.length;
const FULL_PROGRESS = `${CARD_COUNT} of ${CARD_COUNT} cards left` as const;
const PARTIAL_PROGRESS =
  `${CARD_COUNT - 1} of ${CARD_COUNT} cards left` as const;

function cssTopicRow(page: Page) {
  return page.getByRole("listitem").filter({
    has: page.getByRole("heading", { name: css.title, exact: true }),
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

test("open a lesson and take a quiz offline after visiting the topic list once", async ({
  page,
  context,
}) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flash Cards",
  );
  await waitForOfflineAvailability(page);
  await context.setOffline(true);
  await page.reload();

  await cssTopicRow(page).getByRole("link", { name: "Learn" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(css.title);
  await expect(
    page.getByRole("article").getByRole("heading", { level: 2 }),
  ).toHaveCount(CARD_COUNT);

  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Quiz" })
    .click();
  const quiz = page.getByRole("main");
  await expect(quiz.getByText(FULL_PROGRESS)).toBeVisible();
  await quiz.getByRole("heading", { level: 2 }).click();
  await expect(
    quiz.locator("p, pre").filter({ hasNotText: FULL_PROGRESS }).first(),
  ).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(quiz.getByText(PARTIAL_PROGRESS)).toBeVisible();
});

test("choosing Later on an update keeps quiz progress", async ({
  page,
  updateServer,
}) => {
  await cssTopicRow(page).getByRole("link", { name: "Quiz" }).click();
  await expect(page.getByText(FULL_PROGRESS)).toBeVisible();
  await waitForOfflineAvailability(page);
  await page.keyboard.press("ArrowRight");
  const inProgress = page.getByText(PARTIAL_PROGRESS);
  await expect(inProgress).toBeVisible();

  await publishUpdate(page, updateServer);
  const prompt = page.getByRole("status", { name: "App update" });
  await expect(prompt).toBeVisible();
  await expect(inProgress).toBeVisible();
  await prompt.getByRole("button", { name: "Later", exact: true }).click();

  await expect(prompt).toBeHidden();
  await expect(inProgress).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByText(`${CARD_COUNT - 2} of ${CARD_COUNT} cards left`),
  ).toBeVisible();
  await expect(prompt).toBeHidden();
});

test("reloading an update offline restarts the quiz and leaves the other tab usable", async ({
  page,
  context,
  updateServer,
}) => {
  await waitForOfflineAvailability(page);
  const originalController = await page.evaluateHandle(
    () => navigator.serviceWorker.controller,
  );
  const quizLink = cssTopicRow(page).getByRole("link", {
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
  await accepting.goto(`${updateServer.url}#/${css.slug}/quiz`);
  await expect(accepting.getByText(FULL_PROGRESS)).toBeVisible();
  await accepting.keyboard.press("ArrowRight");
  const inProgress = accepting.getByText(PARTIAL_PROGRESS);
  await expect(inProgress).toBeVisible();

  await publishUpdate(accepting, updateServer);
  await page
    .getByRole("status", { name: "App update" })
    .getByRole("button", { name: "Later" })
    .click();
  const prompt = accepting.getByRole("status", { name: "App update" });
  await expect(prompt).toBeVisible();
  await expect(inProgress).toBeVisible();
  await context.setOffline(true);
  await prompt.getByRole("button", { name: "Reload" }).click();
  await expect(accepting.getByText(FULL_PROGRESS)).toBeVisible();
  await expect(prompt).toBeHidden();
  await accepting.keyboard.press("ArrowRight");
  await expect(inProgress).toBeVisible();

  // Wait for the new worker to control the deferred tab before opening its old link.
  await page.waitForFunction(
    (previous) =>
      navigator.serviceWorker.controller &&
      navigator.serviceWorker.controller !== previous,
    originalController,
  );
  await quizLink.click();
  await expect(
    page.getByRole("main").getByRole("heading", { level: 2 }),
  ).toBeVisible();
  await expect(page.getByText(FULL_PROGRESS)).toBeVisible();
});
